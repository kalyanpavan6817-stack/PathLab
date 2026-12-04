import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, Loader2, RefreshCw } from 'lucide-react';
import type {
  CareerCard,
  CareerId,
  EvidenceEntry,
  JourneyStep,
  PersistedJourneyState,
  PreviewResult,
  RecommendationMeta,
  ReflectionEntry,
  SevenDayPlan,
  StudentProfile,
} from '../../shared/types';
import { isFirebaseConfigured } from './firebase';
import {
  deleteAllGuestFirestoreData,
  ensureAnonymousGuest,
  formatFirebaseError,
  loadOrMigrateFirestoreState,
  saveEvidenceAndPlanVersionToFirestore,
  savePlanTasksToFirestore,
  saveWorkspaceToFirestore,
} from './firestorePersistence';
import { CatalogView } from './components/CatalogView';
import { CompareView } from './components/CompareView';
import { Header } from './components/Header';
import { NextStepPrompt } from './components/NextStepPrompt';
import { OnboardingView } from './components/OnboardingView';
import { PreviewActivityView } from './components/PreviewActivityView';
import { ReflectionView } from './components/ReflectionView';
import { SevenDayPlanView } from './components/SevenDayPlanView';
import { WelcomeView } from './components/WelcomeView';

const STORAGE_KEY = 'pathlab_journey_v1';

interface CatalogResponse {
  metadata: {
    label: string;
    reviewedNote: string;
    portalTitle: string;
    portalUrl: string;
    ncsTitle: string;
    ncsUrl: string;
  };
  cards: CareerCard[];
}

function createInitialState(sessionId?: string): PersistedJourneyState {
  const id =
    sessionId ??
    (typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `sess-${Date.now()}`);

  return {
    sessionId: id,
    currentStep: 'welcome',
    profile: null,
    recommendations: [],
    recommendationMeta: null,
    comparedIds: ['graphics-design', 'data-analysis'],
    activePreviewId: 'graphics-design',
    previewResults: {},
    evidenceJournal: [],
    reflection: null,
    plan: null,
    planHistory: [],
    updatedAt: new Date().toISOString(),
  };
}

function loadSavedState(): PersistedJourneyState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<PersistedJourneyState>;
    if (!parsed || !parsed.sessionId || !parsed.currentStep) {
      return createInitialState();
    }

    const migratedProfile: StudentProfile | null = parsed.profile
      ? {
          ...parsed.profile,
          subjects: parsed.profile.subjects ?? [],
          preferredActivities: parsed.profile.preferredActivities ?? [],
          constraints: parsed.profile.constraints ?? [],
        }
      : null;

    const hasValidRecommendations =
      Array.isArray(parsed.recommendations) &&
      parsed.recommendations.every(
        (rec) => typeof rec?.whyThisMayFit === 'string' && typeof rec?.sourceUrl === 'string'
      );

    const migratedPlan: SevenDayPlan | null = parsed.plan
      ? {
          ...parsed.plan,
          version: parsed.plan.version ?? 1,
          revisionSummary: parsed.plan.revisionSummary ?? null,
          tasks: parsed.plan.tasks.map((t) => ({
            ...t,
            careerId: t.careerId ?? parsed.plan!.careerId,
          })),
        }
      : null;

    return {
      ...createInitialState(),
      ...parsed,
      profile: migratedProfile,
      recommendations: hasValidRecommendations ? parsed.recommendations! : [],
      recommendationMeta: parsed.recommendationMeta ?? null,
      evidenceJournal: Array.isArray(parsed.evidenceJournal) ? parsed.evidenceJournal : [],
      plan: migratedPlan,
      planHistory: Array.isArray(parsed.planHistory)
        ? parsed.planHistory
        : migratedPlan
          ? [migratedPlan]
          : [],
    };
  } catch {
    return createInitialState();
  }
}

export function App() {
  const [state, setState] = useState<PersistedJourneyState>(loadSavedState);
  const stateRef = useRef(state);
  stateRef.current = state;

  const [catalog, setCatalog] = useState<CatalogResponse | null>(null);
  const [loadingCatalog, setLoadingCatalog] = useState(true);
  const [errorState, setErrorState] = useState<{
    message: string;
    retry?: () => void;
  } | null>(null);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(null);

  const [guestUid, setGuestUid] = useState<string | null>(null);
  const guestUidRef = useRef<string | null>(null);
  guestUidRef.current = guestUid;

  const [firestoreStatus, setFirestoreStatus] = useState<
    'connecting' | 'connected' | 'local-fallback'
  >(isFirebaseConfigured ? 'connecting' : 'local-fallback');
  const [firebaseNotice, setFirebaseNotice] = useState<string | null>(null);

  const syncFirebaseSession = useCallback(async () => {
    if (!isFirebaseConfigured) {
      setFirestoreStatus('local-fallback');
      setFirebaseNotice(
        'Firebase config is not set. Progress is saved in browser local storage.'
      );
      return;
    }

    setFirestoreStatus('connecting');
    setFirebaseNotice(null);

    try {
      const user = await ensureAnonymousGuest();
      setGuestUid(user.uid);
      guestUidRef.current = user.uid;

      const { state: syncedState } = await loadOrMigrateFirestoreState(
        user.uid,
        stateRef.current
      );
      setState(syncedState);
      setFirestoreStatus('connected');
      setFirebaseNotice(null);
    } catch (err) {
      setFirestoreStatus('local-fallback');
      setFirebaseNotice(formatFirebaseError(err));
    }
  }, []);

  useEffect(() => {
    syncFirebaseSession();
  }, [syncFirebaseSession]);

  const fetchCatalog = useCallback(() => {
    setLoadingCatalog(true);
    setErrorState(null);
    fetch('/api/catalog')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load career catalog');
        return res.json() as Promise<CatalogResponse>;
      })
      .then((data) => {
        setCatalog(data);
        setLoadingCatalog(false);
      })
      .catch(() => {
        setLoadingCatalog(false);
        setErrorState({
          message:
            'Could not load the checked career catalog right now. Make sure the PathLab server is running and try again.',
          retry: fetchCatalog,
        });
      });
  }, []);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Keep browser localStorage synchronized as offline/fast cache
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }

    if (state.profile || state.plan || state.evidenceJournal.length > 0) {
      fetch(`/api/state/${encodeURIComponent(state.sessionId)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(state),
      }).catch(() => {
        // Non-fatal
      });
    }
  }, [state]);

  const persistWorkspace = useCallback((nextState: PersistedJourneyState) => {
    const uid = guestUidRef.current;
    if (!uid) return;
    saveWorkspaceToFirestore(uid, nextState)
      .then(() => {
        setFirestoreStatus('connected');
      })
      .catch((err) => {
        setFirestoreStatus('local-fallback');
        setFirebaseNotice(formatFirebaseError(err));
      });
  }, []);

  const highestUnlockedIndex = useMemo(() => {
    if (state.plan) return 6;
    if (Object.keys(state.previewResults).length > 0) return 5;
    if (state.profile && state.recommendations.length > 0) return 4;
    return 1;
  }, [state.plan, state.previewResults, state.profile, state.recommendations.length]);

  const handleNavigate = (step: JourneyStep) => {
    const nextState: PersistedJourneyState = {
      ...stateRef.current,
      currentStep: step,
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);
    persistWorkspace(nextState);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadAnanya = async () => {
    setLoadingMessage('Loading Ananya’s interests and matching checked career cards...');
    setErrorState(null);
    try {
      const res = await fetch('/api/demo/ananya');
      if (!res.ok) throw new Error('Failed to load Ananya demo profile');
      const data = (await res.json()) as {
        profile: StudentProfile;
        recommendations: PersistedJourneyState['recommendations'];
        meta: RecommendationMeta;
        suggestedCompareIds: [CareerId, CareerId];
      };

      const nextState: PersistedJourneyState = {
        ...stateRef.current,
        currentStep: 'catalog',
        profile: data.profile,
        recommendations: data.recommendations,
        recommendationMeta: data.meta,
        comparedIds: data.suggestedCompareIds,
        activePreviewId: data.suggestedCompareIds[0],
        updatedAt: new Date().toISOString(),
      };
      setState(nextState);
      persistWorkspace(nextState);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorState({
        message: 'Could not load Ananya’s demo profile right now.',
        retry: handleLoadAnanya,
      });
    } finally {
      setLoadingMessage(null);
    }
  };

  const handleResetDemo = async () => {
    const oldSessionId = stateRef.current.sessionId;
    const uid = guestUidRef.current;

    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    fetch(`/api/state/${encodeURIComponent(oldSessionId)}`, { method: 'DELETE' }).catch(() => {});

    if (uid) {
      try {
        await deleteAllGuestFirestoreData(uid);
      } catch (err) {
        setFirebaseNotice(formatFirebaseError(err));
      }
    }

    setErrorState(null);
    setLoadingMessage(null);
    setState(createInitialState(uid ?? undefined));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitProfile = async (profile: StudentProfile) => {
    setLoadingMessage(
      `Matching ${profile.name || 'your'} interests, subjects, and schedule against our checked catalog...`
    );
    setErrorState(null);
    try {
      const res = await fetch('/api/recommendations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      if (!res.ok) throw new Error('Failed to calculate recommendations');
      const data = (await res.json()) as {
        profile: StudentProfile;
        recommendations: PersistedJourneyState['recommendations'];
        meta: RecommendationMeta;
        suggestedCompareIds: [CareerId, CareerId];
      };

      const nextState: PersistedJourneyState = {
        ...stateRef.current,
        currentStep: 'catalog',
        profile: data.profile,
        recommendations: data.recommendations,
        recommendationMeta: data.meta,
        comparedIds: data.suggestedCompareIds,
        activePreviewId: data.suggestedCompareIds[0],
        updatedAt: new Date().toISOString(),
      };
      setState(nextState);
      persistWorkspace(nextState);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorState({
        message: 'We could not match career cards right now. Please try again.',
        retry: () => handleSubmitProfile(profile),
      });
    } finally {
      setLoadingMessage(null);
    }
  };

  const handleToggleCompare = (id: CareerId) => {
    const prev = stateRef.current;
    if (prev.comparedIds.includes(id)) return;
    const nextState: PersistedJourneyState = {
      ...prev,
      comparedIds: [prev.comparedIds[0], id],
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);
    persistWorkspace(nextState);
  };

  const handleStartPreview = (id: CareerId) => {
    const nextState: PersistedJourneyState = {
      ...stateRef.current,
      activePreviewId: id,
      currentStep: 'preview',
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);
    persistWorkspace(nextState);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompletePreview = (result: PreviewResult) => {
    const prev = stateRef.current;
    const nextState: PersistedJourneyState = {
      ...prev,
      activePreviewId: result.careerId,
      previewResults: {
        ...prev.previewResults,
        [result.careerId]: result,
      },
      currentStep: 'reflection',
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);
    persistWorkspace(nextState);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitReflection = async (entry: ReflectionEntry) => {
    const prev = stateRef.current;
    const cardsList = catalog?.cards ?? [];
    const careerCard = cardsList.find((c) => c.id === entry.careerId);
    const preview = prev.previewResults[entry.careerId];

    const newEvidenceEntry: EvidenceEntry = {
      id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      careerId: entry.careerId,
      careerTitle: careerCard?.title ?? entry.careerId,
      activityId: preview?.activityId ?? careerCard?.previewActivity.activityId ?? 'preview-unknown',
      activityTitle: preview?.activityTitle ?? careerCard?.previewActivity.title ?? '2-minute preview',
      activitySummary: preview?.summary ?? 'Completed 2-minute preview activity.',
      durationSecondsSpent: preview?.durationSecondsSpent ?? 60,
      enjoyed: entry.enjoyed,
      difficult: entry.difficult,
      continueExploring: entry.continueExploring,
      note: entry.note,
      recordedAt: entry.submittedAt,
    };

    const nextJournal = [...prev.evidenceJournal, newEvidenceEntry];

    setLoadingMessage(
      prev.plan
        ? `Saving to your Evidence Timeline and building Plan v${prev.plan.version + 1}...`
        : 'Saving to your Evidence Timeline and building your 7-day plan...'
    );
    setErrorState(null);

    try {
      const res = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerId: entry.careerId,
          profile: prev.profile,
          reflection: entry,
          previousPlan: prev.plan,
          evidenceJournal: nextJournal,
        }),
      });
      if (!res.ok) throw new Error('Failed to generate 7-day plan');
      const data = (await res.json()) as { plan: SevenDayPlan };

      const nextState: PersistedJourneyState = {
        ...prev,
        evidenceJournal: nextJournal,
        reflection: entry,
        plan: data.plan,
        planHistory: [...prev.planHistory, data.plan],
        currentStep: 'plan',
        updatedAt: new Date().toISOString(),
      };
      setState(nextState);

      const uid = guestUidRef.current;
      if (uid) {
        saveEvidenceAndPlanVersionToFirestore(uid, newEvidenceEntry, data.plan, nextState)
          .then(() => setFirestoreStatus('connected'))
          .catch((err) => {
            setFirestoreStatus('local-fallback');
            setFirebaseNotice(formatFirebaseError(err));
          });
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorState({
        message: 'Could not save your reflection or update your 7-day plan right now.',
        retry: () => handleSubmitReflection(entry),
      });
    } finally {
      setLoadingMessage(null);
    }
  };

  const handleTogglePlanTask = (day: number) => {
    if (day === -1) {
      handleNavigate('plan');
      return;
    }
    const prev = stateRef.current;
    if (!prev.plan) return;
    const updatedPlan: SevenDayPlan = {
      ...prev.plan,
      tasks: prev.plan.tasks.map((t) =>
        t.day === day ? { ...t, completed: !t.completed } : t
      ),
    };
    const updatedHistory = prev.planHistory.map((p) =>
      p.version === updatedPlan.version ? updatedPlan : p
    );

    const nextState: PersistedJourneyState = {
      ...prev,
      plan: updatedPlan,
      planHistory: updatedHistory,
      updatedAt: new Date().toISOString(),
    };
    setState(nextState);

    const uid = guestUidRef.current;
    if (uid) {
      savePlanTasksToFirestore(uid, updatedPlan)
        .then(() => saveWorkspaceToFirestore(uid, nextState))
        .then(() => setFirestoreStatus('connected'))
        .catch((err) => {
          setFirestoreStatus('local-fallback');
          setFirebaseNotice(formatFirebaseError(err));
        });
    }
  };

  const cards = catalog?.cards ?? [];
  const activePreviewCard = cards.find((c) => c.id === state.activePreviewId) ?? cards[0];
  const isBusy = Boolean(loadingMessage);

  return (
    <div className="app-shell">
      <Header
        state={state}
        highestUnlockedIndex={highestUnlockedIndex}
        isBusy={isBusy}
        guestUid={guestUid}
        firestoreStatus={firestoreStatus}
        onNavigate={handleNavigate}
        onLoadAnanya={handleLoadAnanya}
        onResetDemo={handleResetDemo}
      />

      <main className="main-content">
        <div className="container">
          {firebaseNotice && (
            <div className="banner-notice banner-error" role="status" data-testid="firebase-notice">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={17} color="var(--terracotta)" />
                <span>{firebaseNotice}</span>
              </div>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={syncFirebaseSession}
                disabled={isBusy || firestoreStatus === 'connecting'}
              >
                <RefreshCw size={13} />
                Retry Firebase
              </button>
            </div>
          )}

          {errorState && (
            <div className="banner-notice banner-error" role="alert" data-testid="error-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <AlertCircle size={18} color="var(--terracotta)" />
                <span>{errorState.message}</span>
              </div>
              {errorState.retry && (
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={errorState.retry}
                  disabled={isBusy}
                >
                  <RefreshCw size={14} />
                  Try again
                </button>
              )}
            </div>
          )}

          {loadingMessage && (
            <div className="loading-panel" role="status" aria-live="polite" data-testid="loading-panel">
              <Loader2 size={24} color="var(--terracotta)" className="spin" />
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem', color: 'var(--ink-charcoal)' }}>
                  Working on your exploration plan...
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  {loadingMessage}
                </div>
              </div>
            </div>
          )}

          {loadingCatalog ? (
            <div className="loading-panel" role="status" aria-live="polite">
              <Loader2 size={24} color="var(--terracotta)" className="spin" />
              <span>Loading checked Career Pathways cards...</span>
            </div>
          ) : (
            <>
              <NextStepPrompt
                state={state}
                cards={cards}
                isBusy={isBusy}
                onStartOnboarding={() => handleNavigate('onboarding')}
                onLoadAnanya={handleLoadAnanya}
                onGoToCompare={() => handleNavigate('compare')}
                onStartPreview={handleStartPreview}
                onMarkNextTaskComplete={handleTogglePlanTask}
              />

              {state.currentStep === 'welcome' && (
                <WelcomeView
                  hasSavedProgress={Boolean(state.profile && state.recommendations.length > 0)}
                  isBusy={isBusy}
                  onStartOnboarding={() => handleNavigate('onboarding')}
                  onResumeJourney={() => handleNavigate(state.plan ? 'plan' : 'catalog')}
                  onLoadAnanya={handleLoadAnanya}
                />
              )}

              {state.currentStep === 'onboarding' && (
                <OnboardingView
                  initialProfile={state.profile}
                  isSubmitting={isBusy}
                  onSubmitProfile={handleSubmitProfile}
                />
              )}

              {state.currentStep === 'catalog' && catalog && (
                <CatalogView
                  cards={cards}
                  catalogLabel={catalog.metadata.label}
                  reviewedNote={catalog.metadata.reviewedNote}
                  profile={state.profile}
                  recommendations={state.recommendations}
                  recommendationMeta={state.recommendationMeta}
                  comparedIds={state.comparedIds}
                  onToggleCompare={handleToggleCompare}
                  onGoToCompare={() => handleNavigate('compare')}
                  onStartPreview={handleStartPreview}
                  onEditProfile={() => handleNavigate('onboarding')}
                  onRetryCatalog={fetchCatalog}
                />
              )}

              {state.currentStep === 'compare' && (
                <CompareView
                  cards={cards}
                  recommendations={state.recommendations}
                  comparedIds={state.comparedIds}
                  onChangeComparedIds={(next) => {
                    const nextState: PersistedJourneyState = {
                      ...stateRef.current,
                      comparedIds: next,
                      updatedAt: new Date().toISOString(),
                    };
                    setState(nextState);
                    persistWorkspace(nextState);
                  }}
                  onStartPreview={handleStartPreview}
                  onBackToCatalog={() => handleNavigate('catalog')}
                />
              )}

              {state.currentStep === 'preview' && activePreviewCard && (
                <PreviewActivityView
                  card={activePreviewCard}
                  allCards={cards}
                  existingResult={state.previewResults[activePreviewCard.id]}
                  onSelectPreviewCareer={(id) => {
                    const nextState: PersistedJourneyState = {
                      ...stateRef.current,
                      activePreviewId: id,
                      updatedAt: new Date().toISOString(),
                    };
                    setState(nextState);
                    persistWorkspace(nextState);
                  }}
                  onCompletePreview={handleCompletePreview}
                  onBackToCompare={() => handleNavigate('compare')}
                />
              )}

              {state.currentStep === 'reflection' && activePreviewCard && (
                <ReflectionView
                  card={activePreviewCard}
                  allCards={cards}
                  previewResult={state.previewResults[activePreviewCard.id]}
                  initialReflection={state.reflection}
                  existingPlan={state.plan}
                  evidenceJournal={state.evidenceJournal}
                  isGeneratingPlan={isBusy}
                  onSubmitReflection={handleSubmitReflection}
                />
              )}

              {state.currentStep === 'plan' && state.plan && (
                <SevenDayPlanView
                  plan={state.plan}
                  planHistory={state.planHistory}
                  allCards={cards}
                  card={cards.find((c) => c.id === state.plan?.careerId)}
                  reflection={state.reflection}
                  evidenceJournal={state.evidenceJournal}
                  onToggleTask={handleTogglePlanTask}
                  onStartPreviewForPath={handleStartPreview}
                  onSwitchPath={() => handleNavigate('catalog')}
                />
              )}
            </>
          )}
        </div>
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span>
            PathLab · Class 10 Career Tryouts ·{' '}
            {firestoreStatus === 'connected'
              ? 'Synced to Cloud Firestore'
              : 'Saved locally in browser'}
          </span>
          {catalog && (
            <span>
              Official sources:{' '}
              <a href={catalog.metadata.portalUrl} target="_blank" rel="noopener noreferrer">
                {catalog.metadata.portalTitle}
              </a>{' '}
              ·{' '}
              <a href={catalog.metadata.ncsUrl} target="_blank" rel="noopener noreferrer">
                {catalog.metadata.ncsTitle}
              </a>
            </span>
          )}
        </div>
      </footer>
    </div>
  );
}

export default App;
