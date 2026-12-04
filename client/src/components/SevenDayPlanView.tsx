import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ExternalLink,
  GitCompareArrows,
  History,
  Lock,
  Play,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type {
  CareerCard,
  CareerId,
  EvidenceEntry,
  ReflectionEntry,
  SevenDayPlan,
} from '../../../shared/types';
import { EvidenceJournalPanel } from './EvidenceJournalPanel';

interface SevenDayPlanViewProps {
  plan: SevenDayPlan;
  planHistory: SevenDayPlan[];
  allCards: CareerCard[];
  card: CareerCard | undefined;
  reflection: ReflectionEntry | null;
  evidenceJournal: EvidenceEntry[];
  onToggleTask: (day: number) => void;
  onStartPreviewForPath: (id: CareerId) => void;
  onSwitchPath: () => void;
}

export function SevenDayPlanView({
  plan,
  planHistory,
  allCards,
  card,
  reflection,
  evidenceJournal,
  onToggleTask,
  onStartPreviewForPath,
  onSwitchPath,
}: SevenDayPlanViewProps) {
  const completedCount = plan.tasks.filter((t) => t.completed).length;
  const percent = Math.round((completedCount / plan.tasks.length) * 100);
  const nextTaskDay = plan.tasks.find((t) => !t.completed)?.day ?? null;
  const revision = plan.revisionSummary;

  return (
    <section aria-labelledby="plan-heading">
      <div className="section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="badge badge-marigold" data-testid="plan-version-badge">
            Step 7 · Seven-Day Plan (Version {plan.version})
          </span>
          {planHistory.length > 1 && (
            <span className="badge badge-sage">
              <History size={12} />
              {planHistory.length} versions saved
            </span>
          )}
          <span className="badge badge-charcoal" data-testid="plan-source-badge">
            <Sparkles size={12} />
            {plan.source === 'gemini'
              ? `Gemini (${plan.modelUsed}) · Matched to catalog`
              : 'Reviewed Catalog Baseline'}
          </span>
        </div>
        <h1 id="plan-heading" style={{ marginTop: '10px' }}>
          Your 7-Day {plan.careerTitle} Plan
        </h1>
        <p data-testid="plan-rationale">{plan.rationale}</p>
      </div>

      {/* Visible Plan-Change Panel */}
      {revision ? (
        <div className="revision-card" data-testid="plan-revision-summary">
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: '10px',
              flexWrap: 'wrap',
            }}
          >
            <span className="badge badge-terracotta">
              <GitCompareArrows size={13} />
              Plan updated: Version {revision.previousVersion} → Version {revision.newVersion}
            </span>
            <span className="badge badge-sage">
              <Lock size={12} />
              {revision.preservedCompletedDays.length > 0
                ? `Kept completed Day${revision.preservedCompletedDays.length > 1 ? 's' : ''} ${revision.preservedCompletedDays.join(', ')}`
                : 'Future uncompleted tasks updated'}
            </span>
          </div>

          <div className="surface-sand" style={{ padding: '14px 16px' }}>
            <div className="card-section-title">What changed and why</div>
            <p
              style={{ fontSize: '0.92rem', color: 'var(--ink-charcoal)', marginTop: '4px' }}
              data-testid="what-changed-and-why"
            >
              {revision.whatChangedAndWhy}
            </p>
          </div>

          {revision.stepDiffs.length > 0 && (
            <div>
              <div className="card-section-title" style={{ marginBottom: '8px' }}>
                Old vs New Next Steps (Future Tasks Only)
              </div>
              <div className="diff-list" data-testid="step-diffs-list">
                {revision.stepDiffs.map((diff) => (
                  <div key={diff.day} className="diff-row" data-testid={`diff-day-${diff.day}`}>
                    <div>
                      <span className="badge badge-charcoal">Day {diff.day}</span>
                    </div>
                    <div className="diff-col-old">
                      <div style={{ fontSize: '0.73rem', fontWeight: 700, textTransform: 'uppercase' }}>
                        Old next step (v{revision.previousVersion})
                      </div>
                      <div style={{ fontWeight: 700, marginTop: '2px' }}>{diff.oldTitle}</div>
                      <div style={{ fontSize: '0.8rem', marginTop: '2px' }}>{diff.oldFocus}</div>
                    </div>
                    <div className="diff-col-new">
                      <div
                        style={{
                          fontSize: '0.73rem',
                          fontWeight: 700,
                          textTransform: 'uppercase',
                          color: 'var(--sage-dark)',
                        }}
                      >
                        New next step (v{revision.newVersion})
                      </div>
                      <div style={{ fontWeight: 700, marginTop: '2px' }}>
                        <ArrowRight
                          size={13}
                          style={{ verticalAlign: 'middle', color: 'var(--terracotta)' }}
                        />{' '}
                        {diff.newTitle}
                      </div>
                      <div style={{ fontSize: '0.8rem', marginTop: '2px', color: 'var(--ink-body)' }}>
                        {diff.newFocus}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {revision.alternativePaths.length > 0 && (
            <div>
              <div className="card-section-title" style={{ marginBottom: '8px' }}>
                Alternative Paths Still Open
              </div>
              <div className="alt-paths-grid" data-testid="alternative-paths">
                {revision.alternativePaths.map((alt) => (
                  <div key={alt.careerId} className="alt-path-card">
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.94rem' }}>{alt.title}</div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--ink-body)', marginTop: '4px' }}>
                        {alt.note}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      onClick={() => onStartPreviewForPath(alt.careerId)}
                      data-testid={`alt-preview-btn-${alt.careerId}`}
                    >
                      <Play size={13} />
                      Revisit {alt.title} preview
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div
          className="plan-change-baseline"
          style={{ marginBottom: '20px' }}
          data-testid="plan-change-panel-empty"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span className="badge badge-marigold">
              <GitCompareArrows size={12} />
              Plan-Change Panel · Version 1
            </span>
            <span style={{ fontSize: '0.84rem', color: 'var(--ink-muted)' }}>
              Ready to adapt as you try more activities
            </span>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--ink-body)' }}>
            No plan changes yet. When you finish a day and try a 2-minute activity on another path,
            PathLab keeps your completed tasks safe and shows old vs. new next steps right here.
          </p>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {allCards
              .filter((c) => c.id !== plan.careerId)
              .map((other) => (
                <button
                  key={other.id}
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => onStartPreviewForPath(other.id)}
                  data-testid={`plan-explore-other-${other.id}`}
                >
                  <Play size={13} />
                  Test {other.title} (2 mins)
                </button>
              ))}
          </div>
        </div>
      )}

      <div className="dashboard-split-grid">
        {/* Left: Progress + 7-Day Tasks */}
        <div>
          <div className="plan-progress-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '12px',
                flexWrap: 'wrap',
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>
                  Progress: {completedCount} of {plan.tasks.length} days done ({percent}%)
                </div>
                <div style={{ fontSize: '0.82rem', color: 'var(--ink-muted)', marginTop: '2px' }}>
                  Everything saves automatically in your browser.
                </div>
              </div>

              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {card && (
                  <a
                    href={card.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline btn-sm"
                  >
                    NCERT Card <ExternalLink size={13} />
                  </a>
                )}
                <button type="button" className="btn btn-outline btn-sm" onClick={onSwitchPath}>
                  <RefreshCw size={14} />
                  All 3 cards
                </button>
              </div>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${percent}%` }} />
            </div>

            {revision && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
                {allCards
                  .filter((c) => c.id !== plan.careerId)
                  .map((other) => (
                    <button
                      key={other.id}
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onStartPreviewForPath(other.id)}
                      data-testid={`plan-explore-other-${other.id}`}
                    >
                      <Play size={13} />
                      Test {other.title} (2 mins)
                    </button>
                  ))}
              </div>
            )}
          </div>

          {reflection?.note && (
            <div className="banner-notice banner-sage">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <CheckCircle2 size={16} />
                <span>
                  <strong>Latest note:</strong> “{reflection.note}”
                </span>
              </div>
            </div>
          )}

          <div className="plan-days-list">
            {plan.tasks.map((task) => {
              const taskCardTitle =
                allCards.find((c) => c.id === task.careerId)?.title ?? plan.careerTitle;
              const isNextUp = !task.completed && task.day === nextTaskDay;

              return (
                <label
                  key={task.day}
                  className={`plan-day-item ${task.completed ? 'is-completed' : ''} ${
                    isNextUp ? 'is-next-up' : ''
                  }`}
                  data-testid={`plan-day-${task.day}`}
                >
                  <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', flex: 1 }}>
                    <input
                      type="checkbox"
                      className="plan-day-check"
                      checked={task.completed}
                      onChange={() => onToggleTask(task.day)}
                      data-testid={`plan-checkbox-${task.day}`}
                    />
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span className="badge badge-charcoal">Day {task.day}</span>
                        {isNextUp && <span className="badge badge-marigold">Next up</span>}
                        <span className="badge badge-sage">{task.focus}</span>
                        <span className="badge badge-terracotta">{taskCardTitle}</span>
                        <span
                          style={{
                            fontSize: '0.78rem',
                            color: 'var(--ink-muted)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                          }}
                        >
                          <Clock size={12} /> {task.durationMinutes} mins
                        </span>
                      </div>
                      <h3
                        style={{
                          fontSize: '1.04rem',
                          marginTop: '7px',
                          color: task.completed ? 'var(--sage-dark)' : 'var(--ink-charcoal)',
                        }}
                      >
                        {task.title}
                      </h3>
                      <p style={{ fontSize: '0.88rem', color: 'var(--ink-body)', marginTop: '4px' }}>
                        {task.action}
                      </p>
                      {task.resourceUrl && (
                        <div style={{ fontSize: '0.78rem', marginTop: '6px' }}>
                          <a
                            href={task.resourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                          >
                            Source: {task.resourceTitle}{' '}
                            <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  <span
                    className={`badge ${task.completed ? 'badge-sage' : 'badge-charcoal'}`}
                    style={{ alignSelf: 'center' }}
                  >
                    {task.completed ? 'Preserved · Done' : 'Mark done'}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Right: Visual Evidence Timeline */}
        <div>
          <EvidenceJournalPanel
            entries={evidenceJournal}
            onTryPreview={onStartPreviewForPath}
          />
        </div>
      </div>
    </section>
  );
}
