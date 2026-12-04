import { BookMarked, Clock, Play, ShieldCheck } from 'lucide-react';
import type { CareerId, ContinueDecision, EvidenceEntry } from '../../../shared/types';

interface EvidenceJournalPanelProps {
  entries: EvidenceEntry[];
  onTryPreview?: (id: CareerId) => void;
}

function formatDuration(seconds: number): string {
  const safe = Math.max(1, Math.round(seconds));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  if (mins === 0) return `${rem}s`;
  return rem === 0 ? `${mins}m` : `${mins}m ${rem}s`;
}

function formatDecision(decision: ContinueDecision): string {
  if (decision === 'continue') return 'Keep exploring this path';
  if (decision === 'keep-as-alternative') return 'Keep as backup & shift next steps';
  return 'Pause for now & explore another path';
}

export function EvidenceJournalPanel({ entries, onTryPreview }: EvidenceJournalPanelProps) {
  const ordered = [...entries].reverse();

  return (
    <section
      className="journal-section"
      aria-labelledby="evidence-journal-heading"
      data-testid="evidence-journal"
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <span className="badge badge-sage">
            <BookMarked size={13} />
            Evidence Journal ({entries.length})
          </span>
          <h2 id="evidence-journal-heading" style={{ fontSize: '1.25rem', marginTop: '8px' }}>
            Evidence Timeline
          </h2>
        </div>
        <span className="badge badge-marigold">
          <ShieldCheck size={12} />
          Clues only — not a test score
        </span>
      </div>

      <p style={{ fontSize: '0.86rem', color: 'var(--ink-muted)', marginTop: '6px' }}>
        Every 2-minute tryout, your notes, and time spent appear here in order so your plan reflects
        what actually felt good to you.
      </p>

      {ordered.length === 0 ? (
        <div className="empty-state-card" style={{ marginTop: '14px' }} data-testid="empty-timeline">
          <strong>No entries in your timeline yet</strong>
          <span>
            Complete any 2-minute activity and share one line about what you enjoyed or found tricky
            to start your timeline.
          </span>
          {onTryPreview && (
            <button
              type="button"
              className="btn btn-marigold btn-sm"
              onClick={() => onTryPreview('graphics-design')}
            >
              <Play size={13} />
              Try a 2-minute activity
            </button>
          )}
        </div>
      ) : (
        <div className="timeline-list">
          {ordered.map((entry, idx) => (
            <article
              key={entry.id}
              className="timeline-entry"
              data-testid={`journal-entry-${ordered.length - idx}`}
            >
              <span
                className={`timeline-node ${idx === 0 ? 'is-latest' : ''}`}
                aria-hidden="true"
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span className="badge badge-terracotta">{entry.careerTitle}</span>
                  <strong style={{ fontSize: '0.94rem' }}>{entry.activityTitle}</strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    fontSize: '0.78rem',
                    color: 'var(--ink-muted)',
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Clock size={12} /> {formatDuration(entry.durationSecondsSpent)}
                  </span>
                  <span>{new Date(entry.recordedAt).toLocaleString()}</span>
                </div>
              </div>

              <div style={{ fontSize: '0.83rem', color: 'var(--ink-body)' }}>
                <strong>Tried:</strong> {entry.activitySummary}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))',
                  gap: '8px',
                  fontSize: '0.83rem',
                }}
              >
                <div className="surface-card" style={{ padding: '9px 11px' }}>
                  <div className="card-section-title">What you enjoyed</div>
                  <p style={{ marginTop: '3px' }}>{entry.enjoyed}</p>
                </div>
                <div className="surface-card" style={{ padding: '9px 11px' }}>
                  <div className="card-section-title">What was difficult</div>
                  <p style={{ marginTop: '3px' }}>{entry.difficult}</p>
                </div>
                <div className="surface-card" style={{ padding: '9px 11px' }}>
                  <div className="card-section-title">Next step choice</div>
                  <p style={{ marginTop: '3px' }}>{formatDecision(entry.continueExploring)}</p>
                </div>
              </div>

              {entry.note && (
                <div style={{ fontSize: '0.83rem', color: 'var(--sage-dark)', fontWeight: 600 }}>
                  Note: “{entry.note}”
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
