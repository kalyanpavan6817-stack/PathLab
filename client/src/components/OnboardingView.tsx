import { useEffect, useState } from 'react';
import { ArrowRight, Check, Loader2 } from 'lucide-react';
import type { ClarityLevel, DailyTimeOption, StudentProfile } from '../../../shared/types';

interface OnboardingViewProps {
  initialProfile: StudentProfile | null;
  isSubmitting: boolean;
  onSubmitProfile: (profile: StudentProfile) => void;
}

const INTEREST_OPTIONS = [
  'Mathematics',
  'Drawing',
  'Computers & Tech',
  'Puzzles & Logic',
  'Writing & Storytelling',
  'Observing Patterns',
  'Building Things',
  'Helping People',
];

const SUBJECT_OPTIONS = [
  'Mathematics',
  'Art & Drawing',
  'Computer Applications',
  'Science',
  'English',
  'Economics & Commerce',
];

const PREFERRED_ACTIVITY_OPTIONS = [
  'Sketching & visual layouts',
  'Solving step-by-step puzzles',
  'Working with tables & charts',
  'Building interactive pages',
  'Explaining ideas clearly',
];

const CONSTRAINT_OPTIONS = [
  'Zero paid tools',
  'Total beginner friendly',
  'Works offline / paper-first',
  'Phone-friendly / small screen',
];

const DAILY_TIME_OPTIONS: { value: DailyTimeOption; title: string; desc: string }[] = [
  { value: '15', title: '15 minutes / day', desc: 'Light daily curiosity alongside school or rest.' },
  { value: '30', title: '30 minutes / day', desc: 'Balanced window for one focused mini-task.' },
  { value: '45', title: '45 minutes / day', desc: 'Extra room to experiment and sketch notes.' },
];

const CLARITY_OPTIONS: { value: ClarityLevel; title: string; desc: string }[] = [
  { value: 'undecided', title: 'Undecided', desc: 'Open to comparing options without pressure.' },
  { value: 'curious', title: 'Curious about a few', desc: 'Have 1–2 hunches and want to test them.' },
  { value: 'narrowing', title: 'Narrowing down', desc: 'Ready to try a preview and plan my week.' },
];

export function OnboardingView({
  initialProfile,
  isSubmitting,
  onSubmitProfile,
}: OnboardingViewProps) {
  const [name, setName] = useState(initialProfile?.name ?? '');
  const [interests, setInterests] = useState<string[]>(
    initialProfile?.interests ?? ['Mathematics', 'Drawing']
  );
  const [subjects, setSubjects] = useState<string[]>(
    initialProfile?.subjects ?? ['Mathematics', 'Art & Drawing']
  );
  const [preferredActivities, setPreferredActivities] = useState<string[]>(
    initialProfile?.preferredActivities ?? ['Sketching & visual layouts', 'Solving step-by-step puzzles']
  );
  const [constraints, setConstraints] = useState<string[]>(
    initialProfile?.constraints ?? ['Zero paid tools', 'Total beginner friendly']
  );
  const [dailyMinutes, setDailyMinutes] = useState<DailyTimeOption>(
    initialProfile?.dailyMinutes ?? '30'
  );
  const [clarity, setClarity] = useState<ClarityLevel>(
    initialProfile?.clarity ?? 'undecided'
  );
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialProfile) {
      setName(initialProfile.name);
      setInterests(initialProfile.interests);
      setSubjects(initialProfile.subjects ?? []);
      setPreferredActivities(initialProfile.preferredActivities ?? []);
      setConstraints(initialProfile.constraints ?? []);
      setDailyMinutes(initialProfile.dailyMinutes);
      setClarity(initialProfile.clarity);
    }
  }, [initialProfile]);

  const toggleItem = (
    item: string,
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    setError('');
    setter((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (interests.length === 0 && subjects.length === 0) {
      setError('Pick at least one interest or subject so PathLab can select candidate paths for you.');
      return;
    }

    onSubmitProfile({
      name: name.trim() || 'Student',
      stage: 'Completed Class 10 (India)',
      interests,
      subjects,
      preferredActivities,
      constraints,
      dailyMinutes,
      clarity,
      isDemoAnanya:
        initialProfile?.isDemoAnanya === true &&
        name.trim().toLowerCase() === 'ananya' &&
        interests.includes('Mathematics') &&
        interests.includes('Drawing'),
    });
  };

  return (
    <section aria-labelledby="onboarding-heading">
      <div className="section-head">
        <span className="badge badge-charcoal">Step 2 · Quick Check-In</span>
        <h1 id="onboarding-heading" style={{ marginTop: '10px' }}>
          Tell PathLab how you like to explore
        </h1>
        <p>
          Completed Class 10 in India. Share your interests, comfortable subjects, preferred
          activities, and constraints—PathLab first narrows candidates from the reviewed catalog,
          then prepares tailored explanations without scoring you into a single box.
        </p>
      </div>

      <form className="surface-card form-grid" onSubmit={handleSubmit}>
        <div className="field-group">
          <label htmlFor="student-name" className="field-label">
            First name (optional)
          </label>
          <input
            id="student-name"
            type="text"
            className="text-input"
            placeholder="e.g. Ananya, Rohan, Meera"
            value={name}
            onChange={(e) => setName(e.target.value)}
            style={{ maxWidth: '360px' }}
          />
        </div>

        <div className="field-group">
          <div className="field-label">1. Interests — what topics draw your curiosity?</div>
          <div className="chip-grid" role="group" aria-label="Interests">
            {INTEREST_OPTIONS.map((item) => {
              const selected = interests.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, setInterests)}
                  className={`choice-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`interest-chip-${item}`}
                >
                  {selected && <Check size={14} />}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <div className="field-label">2. Subjects — which school subjects felt comfortable in Class 10?</div>
          <div className="chip-grid" role="group" aria-label="Subjects">
            {SUBJECT_OPTIONS.map((item) => {
              const selected = subjects.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, setSubjects)}
                  className={`choice-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`subject-chip-${item}`}
                >
                  {selected && <Check size={14} />}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <div className="field-label">3. Preferred activities — what kind of tasks do you enjoy doing?</div>
          <div className="chip-grid" role="group" aria-label="Preferred activities">
            {PREFERRED_ACTIVITY_OPTIONS.map((item) => {
              const selected = preferredActivities.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, setPreferredActivities)}
                  className={`choice-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`activity-chip-${item}`}
                >
                  {selected && <Check size={14} />}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <div className="field-label">4. Time & constraints</div>
          <div className="field-hint">How much time can you spare per day this week?</div>
          <div className="option-cards-3">
            {DAILY_TIME_OPTIONS.map((opt) => {
              const selected = dailyMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setDailyMinutes(opt.value)}
                  className={`option-card ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`time-opt-${opt.value}`}
                >
                  <div className="option-card-title">{opt.title}</div>
                  <div className="option-card-desc">{opt.desc}</div>
                </button>
              );
            })}
          </div>

          <div className="field-hint" style={{ marginTop: '8px' }}>
            Any practical constraints to respect?
          </div>
          <div className="chip-grid" role="group" aria-label="Practical constraints">
            {CONSTRAINT_OPTIONS.map((item) => {
              const selected = constraints.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => toggleItem(item, setConstraints)}
                  className={`choice-chip ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`constraint-chip-${item}`}
                >
                  {selected && <Check size={14} />}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div className="field-group">
          <div className="field-label">5. How sure do you feel right now?</div>
          <div className="option-cards-3">
            {CLARITY_OPTIONS.map((opt) => {
              const selected = clarity === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setClarity(opt.value)}
                  className={`option-card ${selected ? 'is-selected' : ''}`}
                  aria-pressed={selected}
                  data-testid={`clarity-opt-${opt.value}`}
                >
                  <div className="option-card-title">{opt.title}</div>
                  <div className="option-card-desc">{opt.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {error && (
          <p role="alert" style={{ color: 'var(--terracotta-hover)', fontSize: '0.88rem', fontWeight: 600 }}>
            {error}
          </p>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', flexWrap: 'wrap' }}>
          <button
            type="submit"
            className="btn btn-primary btn-lg"
            disabled={isSubmitting}
            data-testid="onboarding-submit-btn"
          >
            {isSubmitting ? (
              <>
                <Loader2 size={18} className="spin" />
                Selecting paths & building explanations...
              </>
            ) : (
              <>
                See 3 career path cards
                <ArrowRight size={18} />
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
