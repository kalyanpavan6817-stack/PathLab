import { useEffect, useState } from 'react';
import { ArrowRight, BookMarked, Loader2, MessageSquareHeart } from 'lucide-react';
import type {
  CareerCard,
  CareerId,
  ContinueDecision,
  EvidenceEntry,
  PreviewResult,
  ReflectionEntry,
  SevenDayPlan,
} from '../../../shared/types';
import { EvidenceJournalPanel } from './EvidenceJournalPanel';

interface ReflectionViewProps {
  card: CareerCard;
  allCards: CareerCard[];
  previewResult: PreviewResult | undefined;
  initialReflection: ReflectionEntry | null;
  existingPlan: SevenDayPlan | null;
  evidenceJournal: EvidenceEntry[];
  isGeneratingPlan: boolean;
  onSubmitReflection: (entry: ReflectionEntry) => void;
}

const ENJOYED_CHIPS = [
  'Improving a screen',
  'Visual layout & colour balance',
  'Spotting patterns in charts',
  'Fixing mistakes step by step',
  'Seeing immediate visual feedback',
];

const DIFFICULT_CHIPS = [
  'Analysing numbers',
  'Deciding what matters most first',
  'Checking tiny layout details',
  'Nothing felt too difficult yet',
];

export function ReflectionView({
  card,
  allCards,
  previewResult,
  initialReflection,
  existingPlan,
  evidenceJournal,
  isGeneratingPlan,
  onSubmitReflection,
}: ReflectionViewProps) {
  const [enjoyed, setEnjoyed] = useState<string>(
    initialReflection?.careerId === card.id ? initialReflection.enjoyed : ''
  );
  const [difficult, setDifficult] = useState<string>(
    initialReflection?.careerId === card.id ? initialReflection.difficult : ''
  );
  const [continueExploring, setContinueExploring] = useState<ContinueDecision>(
    initialReflection?.careerId === card.id ? initialReflection.continueExploring : 'continue'
  );
  const [preferredAlternativeId, setPreferredAlternativeId] = useState<CareerId>(
    card.id === 'graphics-design' ? 'web-development' : 'graphics-design'
  );
  const [note, setNote] = useState<string>(
    initialReflection?.careerId === card.id ? initialReflection.note : ''
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialReflection?.careerId === card.id) {
      setEnjoyed(initialReflection.enjoyed);
      setDifficult(initialReflection.difficult);
      setContinueExploring(initialReflection.continueExploring);
      setNote(initialReflection.note);
    } else {
      setEnjoyed('');
      setDifficult('');
      setContinueExploring('continue');
      setPreferredAlternativeId(card.id === 'graphics-design' ? 'web-development' : 'graphics-design');
      setNote('');
    }
    setError('');
  }, [card.id, initialReflection]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!enjoyed.trim() || !difficult.trim()) {
      setError('Please share both what you enjoyed and what felt difficult (or tap a quick option).');
      return;
    }

    onSubmitReflection({
      careerId: card.id,
      enjoyed: enjoyed.trim(),
      difficult: difficult.trim(),
      continueExploring,
      preferredAlternativeId:
        continueExploring === 'continue' ? undefined : preferredAlternativeId,
      note: note.trim(),
      submittedAt: new Date().toISOString(),
    });
  };

  const completedDaysCount = existingPlan
    ? existingPlan.tasks.filter((t) => t.completed).length
    : 0;

  return (
    <section aria-labelledby="reflection-heading">
      <div className="section-head">
        <span className="badge badge-sage">Step 6 · Evidence Journal & Reflection</span>
        <h1 id="reflection-heading" style={{ marginTop: '10px' }}>
          Record what you noticed in {card.title}
        </h1>
        <p>
          Save what felt energizing, what was difficult, and whether you want to continue exploring{' '}
          {card.title}. Remember: a two-minute activity is a helpful observation—never proof of
          aptitude.
        </p>
      </div>

      {previewResult && (
        <div className="banner-notice banner-sage">
          <div>
            <strong>Preview saved ({previewResult.durationSecondsSpent}s):</strong>{' '}
            {previewResult.activityTitle} — {previewResult.summary}
          </div>
        </div>
      )}

      {existingPlan && (
        <div className="banner-notice banner-terracotta">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BookMarked size={16} />
            <span>
              Submitting this reflection creates{' '}
              <strong>Version {existingPlan.version + 1}</strong> of your 7-day plan.{' '}
              {completedDaysCount > 0
                ? `Your ${completedDaysCount} completed task${completedDaysCount > 1 ? 's' : ''} will stay preserved; only future uncompleted steps will update.`
                : 'Only upcoming uncompleted steps will update based on your feedback.'}
            </span>
          </div>
        </div>
      )}

      <form className="surface-card form-grid" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="enjoyed-input" className="field-label">
            1. What did you enjoy?
          </label>
          <div className="chip-grid" style={{ marginBottom: '6px' }}>
            {ENJOYED_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`choice-chip ${enjoyed === chip ? 'is-selected' : ''}`}
                onClick={() => {
                  setEnjoyed(chip);
                  setError('');
                }}
                data-testid={`enjoyed-chip-${chip}`}
              >
                {chip}
              </button>
            ))}
          </div>
          <input
            id="enjoyed-input"
            type="text"
            className="text-input"
            placeholder="Type in your own words, e.g. I enjoyed improving a screen"
            value={enjoyed}
            onChange={(e) => {
              setEnjoyed(e.target.value);
              setError('');
            }}
            data-testid="enjoyed-input"
          />
        </div>

        <div className="field-group">
          <label htmlFor="difficult-input" className="field-label">
            2. What was difficult or felt draining?
          </label>
          <div className="chip-grid" style={{ marginBottom: '6px' }}>
            {DIFFICULT_CHIPS.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`choice-chip ${difficult === chip ? 'is-selected' : ''}`}
                onClick={() => {
                  setDifficult(chip);
                  setError('');
                }}
                data-testid={`difficult-chip-${chip}`}
              >
                {chip}
              </button>
            ))}
          </div>
          <input
            id="difficult-input"
            type="text"
            className="text-input"
            placeholder="Type in your own words, e.g. I disliked analysing numbers"
            value={difficult}
            onChange={(e) => {
              setDifficult(e.target.value);
              setError('');
            }}
            data-testid="difficult-input"
          />
        </div>

        <div className="field-group">
          <div className="field-label">
            3. Do you want to continue exploring {card.title}?
          </div>
          <div className="option-cards-3">
            {[
              {
                value: 'continue' as const,
                title: `Yes — continue ${card.title}`,
                desc: 'Keep upcoming plan steps focused on this path.',
              },
              {
                value: 'keep-as-alternative' as const,
                title: 'Keep as an alternative & shift focus',
                desc: 'Move future steps to another path while leaving this one available anytime.',
              },
              {
                value: 'switch-focus' as const,
                title: 'Switch away for now',
                desc: 'Update future tasks toward another path that felt more engaging.',
              },
            ].map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`option-card ${continueExploring === opt.value ? 'is-selected' : ''}`}
                onClick={() => setContinueExploring(opt.value)}
                aria-pressed={continueExploring === opt.value}
                data-testid={`continue-opt-${opt.value}`}
              >
                <div className="option-card-title">{opt.title}</div>
                <div className="option-card-desc">{opt.desc}</div>
              </button>
            ))}
          </div>

          {continueExploring !== 'continue' && (
            <div style={{ marginTop: '10px', maxWidth: '380px' }}>
              <label htmlFor="preferred-alt-select" className="field-hint" style={{ display: 'block', marginBottom: '4px' }}>
                Which path should future steps focus on?
              </label>
              <select
                id="preferred-alt-select"
                className="text-input"
                value={preferredAlternativeId}
                onChange={(e) => setPreferredAlternativeId(e.target.value as CareerId)}
                data-testid="preferred-alt-select"
              >
                {allCards
                  .filter((c) => c.id !== card.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
              </select>
            </div>
          )}
        </div>

        <div className="field-group">
          <label htmlFor="reflection-note" className="field-label">
            4. Short note for your Evidence Journal (optional)
          </label>
          <textarea
            id="reflection-note"
            rows={2}
            className="textarea-input"
            placeholder={`Example: "I liked adjusting the visual screen layout, while analysing numbers felt slow."`}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            data-testid="reflection-note-input"
          />
        </div>

        {error && (
          <p role="alert" style={{ color: 'var(--terracotta-hover)', fontSize: '0.88rem', fontWeight: 600 }}>
            {error}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isGeneratingPlan}
            data-testid="reflection-submit-btn"
          >
            {isGeneratingPlan ? (
              <>
                <Loader2 size={18} className="spin" />
                Saving to journal & creating plan...
              </>
            ) : (
              <>
                <MessageSquareHeart size={18} />
                {existingPlan
                  ? `Save evidence & create Plan v${existingPlan.version + 1}`
                  : 'Save evidence & build 7-day plan'}
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      {evidenceJournal.length > 0 && <EvidenceJournalPanel entries={evidenceJournal} />}
    </section>
  );
}
