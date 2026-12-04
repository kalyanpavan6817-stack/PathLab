import { onAuthStateChanged, signInAnonymously, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type {
  CareerId,
  CareerRecommendation,
  EvidenceEntry,
  JourneyStep,
  PersistedJourneyState,
  PreviewResult,
  RecommendationMeta,
  ReflectionEntry,
  SevenDayPlan,
  StudentProfile,
} from '../../shared/types';
import { auth, db, isFirebaseConfigured } from './firebase';

const MIGRATION_KEY_PREFIX = 'pathlab_migrated_uid_';

interface FirestoreStudentDoc {
  uid: string;
  currentStep: JourneyStep;
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  recommendationMeta: RecommendationMeta | null;
  comparedIds: [CareerId, CareerId];
  activePreviewId: CareerId;
  previewResults: Partial<Record<CareerId, PreviewResult>>;
  reflection: ReflectionEntry | null;
  activePlanVersion: number | null;
  migratedFromLocalAt: string | null;
  updatedAt: string;
}

export function formatFirebaseError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code)
      : '';
  const msg = err instanceof Error ? err.message : String(err);

  if (code === 'auth/operation-not-allowed' || code === 'auth/admin-restricted-operation') {
    return 'Anonymous sign-in is disabled in Firebase Console (Authentication → Sign-in method → Anonymous). Using local browser storage for now.';
  }
  if (code === 'auth/configuration-not-found') {
    return 'Firebase Authentication is not initialized yet in Firebase Console. Using local browser storage for now.';
  }
  if (code === 'permission-denied' || msg.includes('Missing or insufficient permissions')) {
    return 'Firestore blocked access (check that Firestore Database exists and the security rules are published). Using local browser storage for now.';
  }
  if (code === 'unavailable' || msg.includes('offline') || msg.includes('Failed to get document')) {
    return 'Could not reach Cloud Firestore right now. Progress remains safely saved in your browser.';
  }
  return `Firebase sync notice (${code || 'error'}): ${msg}`;
}

let pendingGuestPromise: Promise<User> | null = null;

export async function ensureAnonymousGuest(): Promise<User> {
  if (!isFirebaseConfigured || !auth) {
    throw new Error('Firebase web configuration is missing.');
  }

  if (auth.currentUser) {
    return auth.currentUser;
  }

  if (pendingGuestPromise) {
    return pendingGuestPromise;
  }

  pendingGuestPromise = new Promise<User>((resolve, reject) => {
    const unsubscribe = onAuthStateChanged(
      auth!,
      async (user) => {
        unsubscribe();
        if (user) {
          resolve(user);
          return;
        }
        try {
          const cred = await signInAnonymously(auth!);
          resolve(cred.user);
        } catch (err) {
          reject(err);
        }
      },
      (err) => {
        unsubscribe();
        reject(err);
      }
    );
  }).finally(() => {
    pendingGuestPromise = null;
  });

  return pendingGuestPromise;
}

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function hasMeaningfulProgress(state: PersistedJourneyState): boolean {
  return Boolean(
    state.profile ||
      state.plan ||
      state.evidenceJournal.length > 0 ||
      state.planHistory.length > 0
  );
}

function mergePlansPreservingCompleted(
  remotePlans: SevenDayPlan[],
  localPlans: SevenDayPlan[]
): SevenDayPlan[] {
  const byVersion = new Map<number, SevenDayPlan>();
  for (const p of remotePlans) {
    byVersion.set(p.version, p);
  }
  for (const lp of localPlans) {
    const existing = byVersion.get(lp.version);
    if (!existing) {
      byVersion.set(lp.version, lp);
    } else {
      byVersion.set(lp.version, {
        ...existing,
        tasks: existing.tasks.map((task) => {
          const localMatch = lp.tasks.find((lt) => lt.day === task.day);
          return {
            ...task,
            completed: Boolean(task.completed || localMatch?.completed),
          };
        }),
      });
    }
  }
  return Array.from(byVersion.values()).sort((a, b) => a.version - b.version);
}

function mergeEvidenceWithoutDuplicates(
  remoteEntries: EvidenceEntry[],
  localEntries: EvidenceEntry[]
): EvidenceEntry[] {
  const byId = new Map<string, EvidenceEntry>();
  for (const entry of remoteEntries) {
    byId.set(entry.id, entry);
  }
  for (const entry of localEntries) {
    if (!byId.has(entry.id)) {
      byId.set(entry.id, entry);
    }
  }
  return Array.from(byId.values()).sort((a, b) =>
    a.recordedAt.localeCompare(b.recordedAt)
  );
}

/**
 * Loads the guest's durable state from Firestore under students/{uid}.
 * On first sign-in for this UID, migrates any existing browser localStorage
 * progress once without duplicating evidence or resetting completed tasks.
 */
export async function loadOrMigrateFirestoreState(
  uid: string,
  localState: PersistedJourneyState
): Promise<{
  state: PersistedJourneyState;
  migratedCount: number;
}> {
  if (!db) {
    throw new Error('Firestore is not initialized.');
  }

  const studentRef = doc(db, 'students', uid);
  const evidenceCol = collection(db, 'students', uid, 'evidence');
  const plansCol = collection(db, 'students', uid, 'plans');

  const [studentSnap, evidenceSnap, plansSnap] = await Promise.all([
    getDoc(studentRef),
    getDocs(evidenceCol),
    getDocs(plansCol),
  ]);

  const remoteDoc = studentSnap.exists() ? (studentSnap.data() as FirestoreStudentDoc) : null;
  const remoteEvidence = evidenceSnap.docs.map((d) => d.data() as EvidenceEntry);
  const remotePlans = plansSnap.docs.map((d) => d.data() as SevenDayPlan);

  const alreadyMigratedLocally = Boolean(
    window.localStorage.getItem(`${MIGRATION_KEY_PREFIX}${uid}`)
  );
  const shouldMigrateLocal =
    !alreadyMigratedLocally &&
    !remoteDoc?.migratedFromLocalAt &&
    hasMeaningfulProgress(localState);

  if (shouldMigrateLocal) {
    const mergedEvidence = mergeEvidenceWithoutDuplicates(
      remoteEvidence,
      localState.evidenceJournal
    );
    const localPlanList =
      localState.planHistory.length > 0
        ? localState.planHistory
        : localState.plan
          ? [localState.plan]
          : [];
    const mergedPlans = mergePlansPreservingCompleted(remotePlans, localPlanList);

    const activeVersion =
      remoteDoc?.activePlanVersion ??
      localState.plan?.version ??
      (mergedPlans.length > 0 ? mergedPlans[mergedPlans.length - 1].version : null);
    const activePlan =
      mergedPlans.find((p) => p.version === activeVersion) ??
      mergedPlans[mergedPlans.length - 1] ??
      null;

    const now = new Date().toISOString();
    const mergedDoc: FirestoreStudentDoc = {
      uid,
      currentStep: remoteDoc?.currentStep ?? localState.currentStep,
      profile: remoteDoc?.profile ?? localState.profile,
      recommendations:
        remoteDoc && remoteDoc.recommendations.length > 0
          ? remoteDoc.recommendations
          : localState.recommendations,
      recommendationMeta: remoteDoc?.recommendationMeta ?? localState.recommendationMeta,
      comparedIds: remoteDoc?.comparedIds ?? localState.comparedIds,
      activePreviewId: remoteDoc?.activePreviewId ?? localState.activePreviewId,
      previewResults: {
        ...localState.previewResults,
        ...(remoteDoc?.previewResults ?? {}),
      },
      reflection: remoteDoc?.reflection ?? localState.reflection,
      activePlanVersion: activePlan?.version ?? null,
      migratedFromLocalAt: now,
      updatedAt: now,
    };

    const batch = writeBatch(db);
    batch.set(studentRef, stripUndefined(mergedDoc), { merge: true });
    for (const entry of mergedEvidence) {
      batch.set(
        doc(db, 'students', uid, 'evidence', entry.id),
        stripUndefined(entry),
        { merge: true }
      );
    }
    for (const plan of mergedPlans) {
      batch.set(
        doc(db, 'students', uid, 'plans', `v${plan.version}`),
        stripUndefined(plan),
        { merge: true }
      );
    }
    await batch.commit();

    window.localStorage.setItem(`${MIGRATION_KEY_PREFIX}${uid}`, now);

    return {
      migratedCount: mergedEvidence.length + mergedPlans.length,
      state: {
        ...localState,
        sessionId: uid,
        currentStep: mergedDoc.currentStep,
        profile: mergedDoc.profile,
        recommendations: mergedDoc.recommendations,
        recommendationMeta: mergedDoc.recommendationMeta,
        comparedIds: mergedDoc.comparedIds,
        activePreviewId: mergedDoc.activePreviewId,
        previewResults: mergedDoc.previewResults,
        evidenceJournal: mergedEvidence,
        reflection: mergedDoc.reflection,
        plan: activePlan,
        planHistory: mergedPlans,
        updatedAt: now,
      },
    };
  }

  // Mark UID as checked so subsequent reloads load authoritatively from Firestore
  if (!alreadyMigratedLocally) {
    window.localStorage.setItem(`${MIGRATION_KEY_PREFIX}${uid}`, new Date().toISOString());
  }

  if (!remoteDoc) {
    return {
      migratedCount: 0,
      state: {
        ...localState,
        sessionId: uid,
      },
    };
  }

  const sortedEvidence = [...remoteEvidence].sort((a, b) =>
    a.recordedAt.localeCompare(b.recordedAt)
  );
  const sortedPlans = [...remotePlans].sort((a, b) => a.version - b.version);
  const activePlan =
    sortedPlans.find((p) => p.version === remoteDoc.activePlanVersion) ??
    sortedPlans[sortedPlans.length - 1] ??
    null;

  return {
    migratedCount: 0,
    state: {
      sessionId: uid,
      currentStep: remoteDoc.currentStep,
      profile: remoteDoc.profile,
      recommendations: remoteDoc.recommendations ?? [],
      recommendationMeta: remoteDoc.recommendationMeta ?? null,
      comparedIds: remoteDoc.comparedIds ?? ['graphics-design', 'data-analysis'],
      activePreviewId: remoteDoc.activePreviewId ?? 'graphics-design',
      previewResults: remoteDoc.previewResults ?? {},
      evidenceJournal: sortedEvidence,
      reflection: remoteDoc.reflection ?? null,
      plan: activePlan,
      planHistory: sortedPlans,
      updatedAt: remoteDoc.updatedAt,
    },
  };
}

export async function saveWorkspaceToFirestore(
  uid: string,
  state: PersistedJourneyState
): Promise<void> {
  if (!db) return;
  const studentRef = doc(db, 'students', uid);
  const payload: Omit<FirestoreStudentDoc, 'migratedFromLocalAt'> = {
    uid,
    currentStep: state.currentStep,
    profile: state.profile,
    recommendations: state.recommendations,
    recommendationMeta: state.recommendationMeta,
    comparedIds: state.comparedIds,
    activePreviewId: state.activePreviewId,
    previewResults: state.previewResults,
    reflection: state.reflection,
    activePlanVersion: state.plan?.version ?? null,
    updatedAt: state.updatedAt,
  };
  await setDoc(studentRef, stripUndefined(payload), { merge: true });
}

export async function saveEvidenceAndPlanVersionToFirestore(
  uid: string,
  evidenceEntry: EvidenceEntry,
  plan: SevenDayPlan,
  state: PersistedJourneyState
): Promise<void> {
  if (!db) return;
  const batch = writeBatch(db);
  batch.set(
    doc(db, 'students', uid, 'evidence', evidenceEntry.id),
    stripUndefined(evidenceEntry)
  );
  batch.set(doc(db, 'students', uid, 'plans', `v${plan.version}`), stripUndefined(plan));
  batch.set(
    doc(db, 'students', uid),
    stripUndefined({
      uid,
      currentStep: state.currentStep,
      profile: state.profile,
      recommendations: state.recommendations,
      recommendationMeta: state.recommendationMeta,
      comparedIds: state.comparedIds,
      activePreviewId: state.activePreviewId,
      previewResults: state.previewResults,
      reflection: state.reflection,
      activePlanVersion: plan.version,
      updatedAt: state.updatedAt,
    }),
    { merge: true }
  );
  await batch.commit();
}

export async function savePlanTasksToFirestore(
  uid: string,
  plan: SevenDayPlan
): Promise<void> {
  if (!db) return;
  const planRef = doc(db, 'students', uid, 'plans', `v${plan.version}`);
  await setDoc(planRef, stripUndefined(plan), { merge: true });
}

export async function deleteAllGuestFirestoreData(uid: string): Promise<void> {
  window.localStorage.removeItem(`${MIGRATION_KEY_PREFIX}${uid}`);
  if (!db) return;

  const studentRef = doc(db, 'students', uid);
  const [evidenceSnap, plansSnap] = await Promise.all([
    getDocs(collection(db, 'students', uid, 'evidence')),
    getDocs(collection(db, 'students', uid, 'plans')),
  ]);

  const batch = writeBatch(db);
  for (const d of evidenceSnap.docs) {
    batch.delete(d.ref);
  }
  for (const d of plansSnap.docs) {
    batch.delete(d.ref);
  }
  batch.delete(studentRef);
  await batch.commit();
}
