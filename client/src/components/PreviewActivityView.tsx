import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Pause, Play, RotateCcw } from 'lucide-react';
import type { CareerCard, CareerId, PreviewResult } from '../../../shared/types';

interface PreviewActivityViewProps {
  card: CareerCard;
  allCards: CareerCard[];
  existingResult: PreviewResult | undefined;
  onSelectPreviewCareer: (id: CareerId) => void;
  onCompletePreview: (result: PreviewResult) => void;
  onBackToCompare: () => void;
}

const READING_LOG = [
  { day: 'Mon', students: 12, minutes: 240, pages: 180 },
  { day: 'Tue', students: 14, minutes: 280, pages: 215 },
  { day: 'Wed', students: 14, minutes: 350, pages: 190 },
  { day: 'Thu', students: 18, minutes: 410, pages: 340 },
  { day: 'Fri', students: 15, minutes: 300, pages: 235 },
];

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PreviewActivityView({
  card,
  allCards,
  existingResult,
  onSelectPreviewCareer,
  onCompletePreview,
  onBackToCompare,
}: PreviewActivityViewProps) {
  const [secondsLeft, setSecondsLeft] = useState(120);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(true);

  // Web Development state
  const [webHeadingClear, setWebHeadingClear] = useState(
    existingResult?.artifacts?.webHeadingClear === 'true'
  );
  const [webSpacingBalanced, setWebSpacingBalanced] = useState(
    existingResult?.artifacts?.webSpacingBalanced === 'true'
  );
  const [webButtonLabel, setWebButtonLabel] = useState(
    existingResult?.artifacts?.webButtonLabel || 'Click'
  );
  const [webTagAnswer, setWebTagAnswer] = useState(
    existingResult?.artifacts?.webTagAnswer || ''
  );

  // Graphics Design state
  const [designGrid, setDesignGrid] = useState<'scatter' | 'grid'>(
    (existingResult?.artifacts?.designGrid as 'scatter' | 'grid') || 'scatter'
  );
  const [designScale, setDesignScale] = useState<'flat' | 'hierarchy'>(
    (existingResult?.artifacts?.designScale as 'flat' | 'hierarchy') || 'flat'
  );
  const [designContrast, setDesignContrast] = useState<'low' | 'warm'>(
    (existingResult?.artifacts?.designContrast as 'low' | 'warm') || 'low'
  );
  const [designScanAnswer, setDesignScanAnswer] = useState(
    existingResult?.artifacts?.designScanAnswer || ''
  );

  // Data Analysis state
  const [dataMetric, setDataMetric] = useState<'minutes' | 'pages'>('pages');
  const [dataPeakAnswer, setDataPeakAnswer] = useState(
    existingResult?.artifacts?.dataPeakAnswer || ''
  );
  const [dataWhyAnswer, setDataWhyAnswer] = useState(
    existingResult?.artifacts?.dataWhyAnswer || ''
  );

  useEffect(() => {
    setSecondsLeft(120);
    setElapsedSeconds(0);
    setTimerRunning(true);
  }, [card.id]);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const isWebReady =
    webHeadingClear && webSpacingBalanced && webButtonLabel === 'Reserve a spot' && webTagAnswer === 'h2';
  const isDesignReady =
    designGrid === 'grid' &&
    designScale === 'hierarchy' &&
    designContrast === 'warm' &&
    designScanAnswer === 'title-time';
  const isDataReady = dataPeakAnswer === 'Thu' && dataWhyAnswer === 'denser';

  const handleFinish = () => {
    const activityId = card.previewActivity.activityId;
    const activityTitle = card.previewActivity.title;
    const durationSecondsSpent = Math.max(10, elapsedSeconds);

    if (card.id === 'web-development') {
      onCompletePreview({
        careerId: card.id,
        activityId,
        activityTitle,
        durationSecondsSpent,
        completedAt: new Date().toISOString(),
        summary: isWebReady
          ? 'Fixed heading clarity, card padding, action wording, and semantic heading tag.'
          : 'Tested live web card layout, spacing, and button clarity edits.',
        artifacts: {
          webHeadingClear: String(webHeadingClear),
          webSpacingBalanced: String(webSpacingBalanced),
          webButtonLabel,
          webTagAnswer,
        },
      });
      return;
    }

    if (card.id === 'graphics-design') {
      onCompletePreview({
        careerId: card.id,
        activityId,
        activityTitle,
        durationSecondsSpent,
        completedAt: new Date().toISOString(),
        summary: isDesignReady
          ? 'Balanced the Science Exhibition poster with a 2-column grid, clear title hierarchy, and high-contrast warm palette.'
          : 'Experimented with poster grid alignment, type scale, and warm contrast.',
        artifacts: {
          designGrid,
          designScale,
          designContrast,
          designScanAnswer,
        },
      });
      return;
    }

    onCompletePreview({
      careerId: card.id,
      activityId,
      activityTitle,
      durationSecondsSpent,
      completedAt: new Date().toISOString(),
      summary: isDataReady
        ? 'Compared reading minutes vs pages completed and identified Thursday’s peak and Wednesday’s slower pace.'
        : 'Explored the 5-day Class 10 reading table and chart metrics.',
      artifacts: {
        dataPeakAnswer,
        dataWhyAnswer,
      },
    });
  };

  return (
    <section aria-labelledby="preview-heading">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
          flexWrap: 'wrap',
          marginBottom: '14px',
        }}
      >
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onBackToCompare}
          style={{ paddingLeft: 0 }}
        >
          <ArrowLeft size={15} />
          Back to comparison
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <span className="timer-pill" aria-live="polite">
            <Clock size={15} color="var(--terracotta)" />
            {secondsLeft === 0 ? '2:00 done — take your time!' : `${formatTimer(secondsLeft)} left`}
          </span>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => setTimerRunning((r) => !r)}
            aria-label={timerRunning ? 'Pause timer' : 'Resume timer'}
          >
            {timerRunning ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() => {
              setSecondsLeft(120);
              setTimerRunning(true);
            }}
            aria-label="Restart timer"
          >
            <RotateCcw size={14} />
          </button>
        </div>
      </div>

      <div className="section-head">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '10px' }}>
          <span className="badge badge-terracotta">Step 5 · 2-Minute Preview Activity</span>
          {allCards.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`choice-chip ${c.id === card.id ? 'is-selected' : ''}`}
              style={{ padding: '5px 12px', fontSize: '0.8rem' }}
              onClick={() => onSelectPreviewCareer(c.id)}
            >
              {c.title}
            </button>
          ))}
        </div>
        <h1 id="preview-heading">{card.previewActivity.title}</h1>
        <p>{card.previewActivity.instructions}</p>
        <p style={{ fontSize: '0.84rem', color: 'var(--sage-dark)', marginTop: '6px', fontWeight: 600 }}>
          A two-minute task is a low-pressure curiosity signal—never proof of aptitude or a final decision.
        </p>
      </div>

      {card.id === 'web-development' && (
        <div className="preview-shell">
          <div className="surface-card form-grid">
            <h2 style={{ fontSize: '1.2rem' }}>1. Adjust the live notice card</h2>

            <div className="field-group">
              <div className="field-label">Heading clarity</div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${!webHeadingClear ? 'is-selected' : ''}`}
                  onClick={() => setWebHeadingClear(false)}
                >
                  Vague (“Notice”)
                </button>
                <button
                  type="button"
                  className={`choice-chip ${webHeadingClear ? 'is-selected' : ''}`}
                  onClick={() => setWebHeadingClear(true)}
                  data-testid="web-clear-heading-btn"
                >
                  Specific (“Eco Club Tree Walk — Sat 8 AM”)
                </button>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Card padding & spacing</div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${!webSpacingBalanced ? 'is-selected' : ''}`}
                  onClick={() => setWebSpacingBalanced(false)}
                >
                  Cramped (6px)
                </button>
                <button
                  type="button"
                  className={`choice-chip ${webSpacingBalanced ? 'is-selected' : ''}`}
                  onClick={() => setWebSpacingBalanced(true)}
                  data-testid="web-spacing-btn"
                >
                  Balanced (22px + breathing room)
                </button>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Action button label</div>
              <div className="chip-grid">
                {['Click', 'Submit', 'Reserve a spot'].map((lbl) => (
                  <button
                    key={lbl}
                    type="button"
                    className={`choice-chip ${webButtonLabel === lbl ? 'is-selected' : ''}`}
                    onClick={() => setWebButtonLabel(lbl)}
                    data-testid={`web-btn-${lbl === 'Reserve a spot' ? 'good' : lbl.toLowerCase()}`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">
                2. Quick HTML check: which tag tells browsers and screen readers this is a section heading?
              </div>
              <div className="chip-grid">
                {[
                  { id: 'div', label: '<div>' },
                  { id: 'h2', label: '<h2>' },
                  { id: 'span', label: '<span>' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className={`choice-chip ${webTagAnswer === opt.id ? 'is-selected' : ''}`}
                    onClick={() => setWebTagAnswer(opt.id)}
                    data-testid={`web-tag-${opt.id}`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="live-canvas">
            <div className="card-section-title" style={{ marginBottom: '12px' }}>
              Live Browser Preview
            </div>
            <div
              style={{
                backgroundColor: 'var(--bg-paper)',
                border: '1px solid var(--border-strong)',
                borderRadius: '12px',
                padding: webSpacingBalanced ? '22px' : '6px',
                transition: 'padding 0.2s ease',
              }}
            >
              <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--sage-dark)' }}>
                CLASS 10 CLUBS
              </div>
              <h3 style={{ fontSize: '1.2rem', marginTop: webSpacingBalanced ? '8px' : '2px' }}>
                {webHeadingClear ? 'Eco Club Tree Walk — Sat 8 AM' : 'Notice'}
              </h3>
              <p
                style={{
                  fontSize: '0.88rem',
                  color: 'var(--ink-body)',
                  marginTop: webSpacingBalanced ? '10px' : '2px',
                  marginBottom: webSpacingBalanced ? '16px' : '4px',
                }}
              >
                Meet near the school library gate with a water bottle and notebook to sketch native
                leaves.
              </p>
              <button type="button" className="btn btn-primary btn-sm">
                {webButtonLabel}
              </button>
            </div>

            <div className="surface-card" style={{ marginTop: '16px', padding: '14px 16px' }}>
              {isWebReady ? (
                <div style={{ color: 'var(--sage-dark)', fontWeight: 600, fontSize: '0.88rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <CheckCircle2 size={18} />
                  Nice! All four usability improvements are active.
                </div>
              ) : (
                <div style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
                  Try making the heading specific, balancing the spacing, picking a clear action
                  label, and choosing <code>&lt;h2&gt;</code>.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {card.id === 'graphics-design' && (
        <div className="preview-shell">
          <div className="surface-card form-grid">
            <h2 style={{ fontSize: '1.2rem' }}>1. Refine the Science Exhibition poster</h2>

            <div className="field-group">
              <div className="field-label">Layout structure</div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${designGrid === 'scatter' ? 'is-selected' : ''}`}
                  onClick={() => setDesignGrid('scatter')}
                >
                  Unaligned scatter
                </button>
                <button
                  type="button"
                  className={`choice-chip ${designGrid === 'grid' ? 'is-selected' : ''}`}
                  onClick={() => setDesignGrid('grid')}
                  data-testid="design-grid-btn"
                >
                  2-Column Balanced Grid
                </button>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Typography hierarchy</div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${designScale === 'flat' ? 'is-selected' : ''}`}
                  onClick={() => setDesignScale('flat')}
                >
                  Uniform small text
                </button>
                <button
                  type="button"
                  className={`choice-chip ${designScale === 'hierarchy' ? 'is-selected' : ''}`}
                  onClick={() => setDesignScale('hierarchy')}
                  data-testid="design-scale-btn"
                >
                  Strong headline scale (2.2×)
                </button>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">Colour & contrast</div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${designContrast === 'low' ? 'is-selected' : ''}`}
                  onClick={() => setDesignContrast('low')}
                >
                  Faint pale grey
                </button>
                <button
                  type="button"
                  className={`choice-chip ${designContrast === 'warm' ? 'is-selected' : ''}`}
                  onClick={() => setDesignContrast('warm')}
                  data-testid="design-contrast-btn"
                >
                  Charcoal, Terracotta & Sage
                </button>
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">
                2. Quick 5-second scan check: what should a student see first on the poster?
              </div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${designScanAnswer === 'title-time' ? 'is-selected' : ''}`}
                  onClick={() => setDesignScanAnswer('title-time')}
                  data-testid="design-scan-good"
                >
                  Event title & when/where
                </button>
                <button
                  type="button"
                  className={`choice-chip ${designScanAnswer === 'decor' ? 'is-selected' : ''}`}
                  onClick={() => setDesignScanAnswer('decor')}
                >
                  Tiny corner border details
                </button>
              </div>
            </div>
          </div>

          <div className="live-canvas">
            <div className="card-section-title" style={{ marginBottom: '12px' }}>
              Live Poster Canvas
            </div>
            <div
              style={{
                backgroundColor: designContrast === 'warm' ? '#FAF6F0' : '#F4F1EC',
                border: `2px solid ${designContrast === 'warm' ? '#242423' : '#DCD7CF'}`,
                borderRadius: '14px',
                padding: '22px',
                minHeight: '240px',
                display: designGrid === 'grid' ? 'grid' : 'block',
                gridTemplateColumns: designGrid === 'grid' ? '1.3fr 0.7fr' : undefined,
                gap: '16px',
                alignItems: 'center',
                color: designContrast === 'warm' ? '#242423' : '#9B968D',
              }}
            >
              <div style={{ textAlign: designGrid === 'scatter' ? 'right' : 'left' }}>
                <div
                  style={{
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: designContrast === 'warm' ? '#55725E' : '#A9A49B',
                    letterSpacing: '0.06em',
                  }}
                >
                  CLASS 10 ANNUAL SHOWCASE
                </div>
                <div
                  className="font-display"
                  style={{
                    fontSize: designScale === 'hierarchy' ? '1.65rem' : '0.98rem',
                    fontWeight: 700,
                    marginTop: '6px',
                    lineHeight: 1.15,
                    color: designContrast === 'warm' ? '#242423' : '#9B968D',
                  }}
                >
                  Science & Sketch Exhibition
                </div>
                <p
                  style={{
                    fontSize: '0.86rem',
                    marginTop: '8px',
                    color: designContrast === 'warm' ? '#3E3C38' : '#A9A49B',
                  }}
                >
                  Friday · 10:30 AM · Main Hall
                </p>
              </div>

              <div
                style={{
                  marginTop: designGrid === 'scatter' ? '14px' : 0,
                  display: 'flex',
                  justifyContent: 'center',
                }}
              >
                <svg width="96" height="96" viewBox="0 0 96 96" aria-hidden="true">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    fill={designContrast === 'warm' ? '#F5E3DC' : '#EAE6DF'}
                    stroke={designContrast === 'warm' ? '#C85A32' : '#B7B2A9'}
                    strokeWidth="2.5"
                  />
                  <polygon
                    points="48,18 68,62 28,62"
                    fill={designContrast === 'warm' ? '#55725E' : '#C6C1B8'}
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="8"
                    fill={designContrast === 'warm' ? '#C85A32' : '#A9A49B'}
                  />
                </svg>
              </div>
            </div>

            <div className="surface-card" style={{ marginTop: '16px', padding: '14px 16px' }}>
              {isDesignReady ? (
                <div style={{ color: 'var(--sage-dark)', fontWeight: 600, fontSize: '0.88rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <CheckCircle2 size={18} />
                  Great visual balance! Grid, hierarchy, and contrast work together cleanly.
                </div>
              ) : (
                <div style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
                  Try the 2-column grid, 2.2× headline scale, and warm charcoal/terracotta contrast
                  to see readability jump.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {card.id === 'data-analysis' && (
        <div className="preview-shell">
          <div className="surface-card form-grid">
            <h2 style={{ fontSize: '1.2rem' }}>1. Inspect the 5-day Class 10 reading log</h2>

            <div style={{ overflowX: 'auto' }}>
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: '0.88rem',
                }}
              >
                <thead>
                  <tr style={{ borderBottom: '2px solid var(--border-strong)', textAlign: 'left' }}>
                    <th style={{ padding: '8px' }}>Day</th>
                    <th style={{ padding: '8px' }}>Students</th>
                    <th style={{ padding: '8px' }}>Minutes Read</th>
                    <th style={{ padding: '8px' }}>Pages Completed</th>
                  </tr>
                </thead>
                <tbody>
                  {READING_LOG.map((row) => (
                    <tr key={row.day} style={{ borderBottom: '1px solid var(--border-warm)' }}>
                      <td style={{ padding: '8px', fontWeight: 700 }}>{row.day}</td>
                      <td style={{ padding: '8px' }}>{row.students}</td>
                      <td style={{ padding: '8px' }}>{row.minutes}</td>
                      <td style={{ padding: '8px' }}>{row.pages}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="field-group">
              <div className="field-label">2. Which day had the highest Pages Completed?</div>
              <div className="chip-grid">
                {['Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
                  <button
                    key={d}
                    type="button"
                    className={`choice-chip ${dataPeakAnswer === d ? 'is-selected' : ''}`}
                    onClick={() => setDataPeakAnswer(d)}
                    data-testid={`data-peak-${d}`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-group">
              <div className="field-label">
                3. Notice Wednesday: Minutes rose to 350, yet Pages dropped to 190. What is a
                reasonable hypothesis?
              </div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${dataWhyAnswer === 'denser' ? 'is-selected' : ''}`}
                  onClick={() => setDataWhyAnswer('denser')}
                  data-testid="data-why-denser"
                >
                  Students read denser chapters that took more time per page
                </button>
                <button
                  type="button"
                  className={`choice-chip ${dataWhyAnswer === 'impossible' ? 'is-selected' : ''}`}
                  onClick={() => setDataWhyAnswer('impossible')}
                >
                  Pages must always rise whenever minutes rise
                </button>
              </div>
            </div>
          </div>

          <div className="live-canvas">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '8px',
                marginBottom: '14px',
                flexWrap: 'wrap',
              }}
            >
              <div className="card-section-title" style={{ marginBottom: 0 }}>
                Interactive Chart
              </div>
              <div className="chip-grid">
                <button
                  type="button"
                  className={`choice-chip ${dataMetric === 'pages' ? 'is-selected' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                  onClick={() => setDataMetric('pages')}
                >
                  Pages Completed
                </button>
                <button
                  type="button"
                  className={`choice-chip ${dataMetric === 'minutes' ? 'is-selected' : ''}`}
                  style={{ padding: '4px 10px', fontSize: '0.78rem' }}
                  onClick={() => setDataMetric('minutes')}
                >
                  Minutes Read
                </button>
              </div>
            </div>

            <div
              style={{
                backgroundColor: 'var(--bg-paper)',
                border: '1px solid var(--border-warm)',
                borderRadius: '12px',
                padding: '18px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-around',
                height: '210px',
                gap: '10px',
              }}
            >
              {READING_LOG.map((row) => {
                const value = dataMetric === 'pages' ? row.pages : row.minutes;
                const maxVal = dataMetric === 'pages' ? 360 : 430;
                const heightPct = Math.round((value / maxVal) * 140);
                return (
                  <div
                    key={row.day}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: '6px',
                      flex: 1,
                    }}
                  >
                    <span style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      {value}
                    </span>
                    <div
                      style={{
                        width: '100%',
                        maxWidth: '44px',
                        height: `${heightPct}px`,
                        borderRadius: '6px 6px 2px 2px',
                        backgroundColor:
                          row.day === 'Thu' ? 'var(--terracotta)' : 'var(--sage)',
                        transition: 'height 0.2s ease',
                      }}
                    />
                    <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--ink-muted)' }}>
                      {row.day}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="surface-card" style={{ marginTop: '16px', padding: '14px 16px' }}>
              {isDataReady ? (
                <div style={{ color: 'var(--sage-dark)', fontWeight: 600, fontSize: '0.88rem', display: 'flex', gap: '8px', alignItems: 'center' }}>
                  <CheckCircle2 size={18} />
                  Spot-on pattern check! You compared both metrics rather than guessing from one column.
                </div>
              ) : (
                <div style={{ color: 'var(--ink-muted)', fontSize: '0.86rem' }}>
                  Switch between Minutes and Pages above, then answer the two quick pattern checks.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div
        style={{
          marginTop: '24px',
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          type="button"
          className="btn btn-primary btn-lg"
          onClick={handleFinish}
          data-testid="complete-preview-btn"
        >
          Complete 2-minute preview & reflect
          <ArrowRight size={18} />
        </button>
      </div>
    </section>
  );
}
