import { ArrowRight, CheckCircle2, Compass } from 'lucide-react';
import type { CareerCard, JourneyStep, PersistedJourneyState } from '../../../shared/types';

interface NextStepPromptProps {
  state: PersistedJourneyState;
  cards: CareerCard[];
  isBusy: boolean;
  onStartOnboarding: () => void;
  onLoadAnanya: () => void;
  onGoToCompare: () => void;
  onStartPreview: (id: CareerCard['id']) => void;
  onMarkNextTaskComplete: (day: number) => void;
}

export function NextStepPrompt({
  state,
  cards,
  isBusy,
  onStartOnboarding,
  onLoadAnanya,
  onGoToCompare,
  onStartPreview,
  onMarkNextTaskComplete,
}: NextStepPromptProps) {
  const step: JourneyStep = state.currentStep;

  let headline = '';
  let guidance = '';
  let ctaLabel = '';
  let onCta: (() => void) | null = null;
  let secondaryLabel = '';
  let onSecondary: (() => void) | null = null;

  if (step === 'welcome') {
    if (state.plan) {
      const nextTask = state.plan.tasks.find((t) => !t.completed);
      headline = nextTask
        ? `Continue Day ${nextTask.day}: ${nextTask.title}`
        : 'All 7 days finished — explore another career card';
      guidance = nextTask
        ? `You already have Version ${state.plan.version} of your ${state.plan.careerTitle} plan saved. Jump straight back in for ${nextTask.durationMinutes} minutes.`
        : 'You marked all 7 tasks complete! Revisit another path or try a new 2-minute activity.';
      ctaLabel = 'Open my 7-day plan';
      onCta = () => onMarkNextTaskComplete(-1); // signal resume handled via App? Let's pass clean handler!
    } else {
      headline = 'Start with a 1-minute check-in (or load Ananya’s demo)';
      guidance =
        'Tell PathLab which Class 10 subjects and activities feel natural to you—no exams, marks, or long forms.';
      ctaLabel = 'Start 1-minute check-in';
      onCta = onStartOnboarding;
      secondaryLabel = 'Load Ananya demo profile';
      onSecondary = onLoadAnanya;
    }
  } else if (step === 'onboarding') {
    headline = 'Pick what you enjoy, then view your 3 career cards';
    guidance =
      'Tap a few interests, school subjects, and how many minutes a day feels realistic. We will match 3 reviewed paths for you.';
  } else if (step === 'catalog') {
    const comparedTitles = state.comparedIds
      .map((id) => cards.find((c) => c.id === id)?.title ?? id)
      .join(' and ');
    headline = `Compare ${comparedTitles} side by side`;
    guidance =
      'Read the 3 checked career cards below, pick any 2 you are curious about, and compare them—or jump straight into a 2-minute tryout.';
    ctaLabel = 'Compare 2 paths';
    onCta = onGoToCompare;
    if (cards[0]) {
      secondaryLabel = `Try ${cards.find((c) => c.id === state.comparedIds[0])?.title ?? cards[0].title} (2 mins)`;
      onSecondary = () => onStartPreview(state.comparedIds[0] ?? cards[0].id);
    }
  } else if (step === 'compare') {
    const firstCard = cards.find((c) => c.id === state.comparedIds[0]) ?? cards[0];
    headline = 'Pick 1 path below for a quick 2-minute tryout';
    guidance =
      'Reading only takes you so far. Trying a real 2-minute activity shows how the work feels in practice.';
    if (firstCard) {
      ctaLabel = `Start ${firstCard.title} 2-min tryout`;
      onCta = () => onStartPreview(firstCard.id);
    }
  } else if (step === 'preview') {
    const activeCard = cards.find((c) => c.id === state.activePreviewId) ?? cards[0];
    headline = `Finish this 2-minute ${activeCard?.title ?? ''} tryout and jot down how it felt`;
    guidance =
      'Play with the controls on screen, then click "Complete 2-minute preview & reflect" below. It is a quick clue, never a test.';
  } else if (step === 'reflection') {
    headline = 'Save what felt fun or hard to update your 7-day plan';
    guidance =
      'Share one thing you liked, one thing that felt tricky, and whether you want to keep exploring this path.';
  } else if (step === 'plan' && state.plan) {
    const nextTask = state.plan.tasks.find((t) => !t.completed);
    const otherCard = cards.find((c) => c.id !== state.plan?.careerId);
    if (nextTask) {
      headline = `Do Day ${nextTask.day}: ${nextTask.title} (${nextTask.durationMinutes} mins)`;
      guidance = `${nextTask.action} When you finish, tick it off—or try a 2-minute activity on another path to adapt upcoming days.`;
      ctaLabel = `Mark Day ${nextTask.day} complete`;
      onCta = () => onMarkNextTaskComplete(nextTask.day);
      if (otherCard) {
        secondaryLabel = `Try ${otherCard.title} (2 mins)`;
        onSecondary = () => onStartPreview(otherCard.id);
      }
    } else {
      headline = `You finished all 7 days of ${state.plan.careerTitle}!`;
      guidance =
        'Want to compare how another field feels? Try a 2-minute activity on another career card—your completed days stay saved.';
      if (otherCard) {
        ctaLabel = `Try ${otherCard.title} (2 mins)`;
        onCta = () => onStartPreview(otherCard.id);
      }
    }
  }

  return (
    <section className="next-action-hero" aria-label="What should I do next" data-testid="next-step-prompt">
      <div style={{ flex: 1, minWidth: '240px' }}>
        <span className="next-action-label">
          <Compass size={13} />
          What should I do next?
        </span>
        <div className="next-action-title">{headline}</div>
        <p className="next-action-desc">{guidance}</p>
      </div>

      {(onCta || onSecondary) && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          {onSecondary && secondaryLabel && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onSecondary}
              disabled={isBusy}
            >
              {secondaryLabel}
            </button>
          )}
          {onCta && ctaLabel && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={onCta}
              disabled={isBusy}
              data-testid="next-step-cta"
            >
              {step === 'plan' && state.plan?.tasks.some((t) => !t.completed) ? (
                <CheckCircle2 size={16} />
              ) : null}
              {ctaLabel}
              <ArrowRight size={16} />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
