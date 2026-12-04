import { Fragment, useEffect, useRef } from 'react';
import { Check, Loader2, RotateCcw, Sparkles } from 'lucide-react';
import type { JourneyStep, PersistedJourneyState } from '../../../shared/types';

interface HeaderProps {
  state: PersistedJourneyState;
  highestUnlockedIndex: number;
  isBusy: boolean;
  guestUid: string | null;
  firestoreStatus: 'connecting' | 'connected' | 'local-fallback';
  onNavigate: (step: JourneyStep) => void;
  onLoadAnanya: () => void;
  onResetDemo: () => void;
}

const STEPS: { id: JourneyStep; label: string }[] = [
  { id: 'welcome', label: 'Welcome' },
  { id: 'onboarding', label: 'Check-In' },
  { id: 'catalog', label: '3 Career Cards' },
  { id: 'compare', label: 'Compare 2' },
  { id: 'preview', label: '2-Min Preview' },
  { id: 'reflection', label: 'Reflection' },
  { id: 'plan', label: '7-Day Plan' },
];

export function Header({
  state,
  highestUnlockedIndex,
  isBusy,
  guestUid,
  firestoreStatus,
  onNavigate,
  onLoadAnanya,
  onResetDemo,
}: HeaderProps) {
  const activeIndex = STEPS.findIndex((s) => s.id === state.currentStep);
  const activeBtnRef = useRef<HTMLButtonElement | null>(null);
  const wrapRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const alignActiveStep = () => {
      const wrap = wrapRef.current;
      const btn = activeBtnRef.current;
      if (!wrap || !btn) return;
      if (activeIndex === 0) {
        wrap.scrollLeft = 0;
      } else if (activeIndex === STEPS.length - 1) {
        wrap.scrollLeft = wrap.scrollWidth;
      } else {
        btn.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'auto' });
      }
    };

    alignActiveStep();
    document.fonts?.ready?.then(alignActiveStep).catch(() => {});
  }, [state.currentStep, activeIndex]);

  return (
    <header className="site-header">
      <div className="container">
        <div className="header-top">
          <div className="brand-group">
            <span className="brand-mark" aria-hidden="true">
              P
            </span>
            <div>
              <div className="brand-title">PathLab</div>
              <div className="brand-subtitle">
                After Class 10 · Try careers before choosing
              </div>
            </div>
          </div>

          <div className="header-actions">
            {guestUid && (
              <span
                className={`badge ${firestoreStatus === 'connected' ? 'badge-sage' : 'badge-charcoal'}`}
                title={`Authenticated anonymous UID: ${guestUid}`}
                data-testid="guest-status-badge"
              >
                {firestoreStatus === 'connected'
                  ? `Guest ${guestUid.slice(0, 6)} · Firestore`
                  : `Guest ${guestUid.slice(0, 6)} · Local`}
              </span>
            )}
            {state.profile && (
              <span className="badge badge-marigold" title="Active student profile">
                {state.profile.name} · {state.profile.dailyMinutes} min/day
              </span>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onLoadAnanya}
              disabled={isBusy}
              data-testid="header-load-ananya"
            >
              {isBusy ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
              {isBusy ? 'Loading...' : 'Load Ananya demo profile'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={onResetDemo}
              disabled={isBusy}
              data-testid="header-reset-demo"
            >
              <RotateCcw size={15} />
              Reset demo
            </button>
          </div>
        </div>
      </div>

      <nav ref={wrapRef} className="journey-map-wrap" aria-label="Compact journey map">
        <div className="container">
          <ol className="journey-map-list" data-testid="compact-journey-map">
            {STEPS.map((step, index) => {
              const isActive = step.id === state.currentStep;
              const isDone =
                index < activeIndex ||
                (step.id === 'plan' && Boolean(state.plan?.tasks.some((t) => t.completed)));
              const isAccessible = index <= highestUnlockedIndex;

              return (
                <Fragment key={step.id}>
                  <li>
                    <button
                      ref={isActive ? activeBtnRef : undefined}
                      type="button"
                      disabled={!isAccessible}
                      onClick={() => onNavigate(step.id)}
                      className={`step-btn ${isActive ? 'is-active' : ''} ${
                        isDone ? 'is-done' : ''
                      } ${isAccessible ? 'is-accessible' : ''}`}
                      aria-current={isActive ? 'step' : undefined}
                    >
                      <span className="step-num">
                        {isDone && !isActive ? <Check size={11} /> : index + 1}
                      </span>
                      <span>{step.label}</span>
                    </button>
                  </li>
                  {index < STEPS.length - 1 && (
                    <li
                      aria-hidden="true"
                      className={`journey-map-connector ${index < activeIndex ? 'is-done' : ''}`}
                    />
                  )}
                </Fragment>
              );
            })}
          </ol>
        </div>
      </nav>
    </header>
  );
}
