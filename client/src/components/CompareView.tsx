import { ArrowLeft, ExternalLink, Play } from 'lucide-react';
import type { CareerCard, CareerId, CareerRecommendation } from '../../../shared/types';

interface CompareViewProps {
  cards: CareerCard[];
  recommendations: CareerRecommendation[];
  comparedIds: [CareerId, CareerId];
  onChangeComparedIds: (next: [CareerId, CareerId]) => void;
  onStartPreview: (id: CareerId) => void;
  onBackToCatalog: () => void;
}

export function CompareView({
  cards,
  recommendations,
  comparedIds,
  onChangeComparedIds,
  onStartPreview,
  onBackToCatalog,
}: CompareViewProps) {
  if (cards.length < 2) {
    return (
      <div className="empty-state-card">
        <strong>Not enough career cards loaded to compare</strong>
        <button type="button" className="btn btn-outline btn-sm" onClick={onBackToCatalog}>
          Back to career cards
        </button>
      </div>
    );
  }

  const leftCard = cards.find((c) => c.id === comparedIds[0]) ?? cards[0];
  const rightCard = cards.find((c) => c.id === comparedIds[1]) ?? cards[1];

  const handleSelect = (slot: 0 | 1, newId: CareerId) => {
    if (slot === 0) {
      const other = newId === comparedIds[1] ? comparedIds[0] : comparedIds[1];
      onChangeComparedIds([newId, other]);
    } else {
      const other = newId === comparedIds[0] ? comparedIds[1] : comparedIds[0];
      onChangeComparedIds([other, newId]);
    }
  };

  return (
    <section aria-labelledby="compare-heading">
      <div className="section-head">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={onBackToCatalog}
          style={{ marginBottom: '10px', paddingLeft: 0 }}
        >
          <ArrowLeft size={15} />
          Back to all 3 career cards
        </button>
        <h1 id="compare-heading">Compare Two Paths Side by Side</h1>
        <p>
          Look at what the daily work feels like, what can feel tough, and where each fact comes
          from—then pick one for a quick 2-minute tryout.
        </p>
      </div>

      <div className="compare-selector-row">
        <div className="field-group">
          <label htmlFor="compare-left" className="field-label">
            Path A
          </label>
          <select
            id="compare-left"
            className="text-input"
            value={leftCard.id}
            onChange={(e) => handleSelect(0, e.target.value as CareerId)}
          >
            {cards.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="field-group">
          <label htmlFor="compare-right" className="field-label">
            Path B
          </label>
          <select
            id="compare-right"
            className="text-input"
            value={rightCard.id}
            onChange={(e) => handleSelect(1, e.target.value as CareerId)}
          >
            {cards.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="compare-grid">
        {[leftCard, rightCard].map((card) => {
          const rec = recommendations.find((r) => r.careerId === card.id);
          const sourceTitle = rec?.sourceTitle ?? card.sourceTitle;
          const sourceUrl = rec?.sourceUrl ?? card.sourceUrl;
          const portalUrl = rec?.portalUrl ?? card.portalUrl;

          return (
            <article key={card.id} className="compare-column" data-testid={`compare-col-${card.id}`}>
              <div>
                <div className="career-card-top">
                  <span className="badge badge-charcoal">{card.catalogLabel}</span>
                  {rec && (
                    <span
                      className={`badge ${
                        rec.selectionLabel === 'Suggested starting path'
                          ? 'badge-marigold'
                          : 'badge-terracotta'
                      }`}
                    >
                      {rec.selectionLabel}
                    </span>
                  )}
                </div>
                <h2 style={{ fontSize: '1.42rem', marginTop: '10px' }}>{card.title}</h2>
                <p style={{ fontSize: '0.92rem', color: 'var(--ink-body)', marginTop: '6px' }}>
                  {card.tagline}
                </p>
              </div>

              {rec && (
                <div className="rec-block">
                  <div>
                    <div className="rec-item-title">Why this may fit you</div>
                    <p>{rec.whyThisMayFit}</p>
                  </div>
                  <div>
                    <div className="rec-item-title">What you should test</div>
                    <p>{rec.whatYouShouldTest}</p>
                  </div>
                  <div>
                    <div className="rec-item-title">What may be challenging</div>
                    <p>{rec.whatMayBeChallenging}</p>
                  </div>
                </div>
              )}

              <div className="compare-block">
                <div className="fact-header-row">
                  <span className="card-section-title">What the work involves</span>
                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-source-link"
                  >
                    NCERT Card <ExternalLink size={10} style={{ verticalAlign: 'middle' }} />
                  </a>
                </div>
                <ul className="card-section-list">
                  {card.whatWorkInvolves.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="compare-block">
                <div className="fact-header-row">
                  <span className="card-section-title">Ways to explore</span>
                  <a
                    href={portalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-source-link"
                  >
                    Career Guide <ExternalLink size={10} style={{ verticalAlign: 'middle' }} />
                  </a>
                </div>
                <ul className="card-section-list">
                  {card.possibleExplorationRoutes.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>

              <div className="compare-block">
                <div className="card-section-title">Source link (Career Pathways)</div>
                <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                  {sourceTitle} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                </a>
              </div>

              <div style={{ marginTop: 'auto', paddingTop: '8px' }}>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => onStartPreview(card.id)}
                  data-testid={`compare-preview-${card.id}`}
                >
                  <Play size={15} />
                  Try 2-min preview: {card.title}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
