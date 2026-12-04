import {
  ArrowRight,
  CheckSquare,
  ExternalLink,
  Play,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Square,
} from 'lucide-react';
import type {
  CareerCard,
  CareerId,
  CareerRecommendation,
  RecommendationMeta,
  StudentProfile,
} from '../../../shared/types';

interface CatalogViewProps {
  cards: CareerCard[];
  catalogLabel: string;
  reviewedNote: string;
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  recommendationMeta: RecommendationMeta | null;
  comparedIds: [CareerId, CareerId];
  onToggleCompare: (id: CareerId) => void;
  onGoToCompare: () => void;
  onStartPreview: (id: CareerId) => void;
  onEditProfile: () => void;
  onRetryCatalog?: () => void;
}

export function CatalogView({
  cards,
  catalogLabel,
  reviewedNote,
  profile,
  recommendations,
  recommendationMeta,
  comparedIds,
  onToggleCompare,
  onGoToCompare,
  onStartPreview,
  onEditProfile,
  onRetryCatalog,
}: CatalogViewProps) {
  const orderedCards =
    recommendations.length > 0
      ? recommendations
          .map((rec) => cards.find((c) => c.id === rec.careerId))
          .filter((c): c is CareerCard => Boolean(c))
      : cards;

  const comparedTitles = comparedIds
    .map((id) => cards.find((c) => c.id === id)?.title ?? id)
    .join(' vs ');

  return (
    <section aria-labelledby="catalog-heading">
      <div className="banner-notice banner-sage">
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <ShieldCheck size={18} />
          <span>
            <strong>{catalogLabel}</strong> — {reviewedNote}
          </span>
        </div>
        {recommendationMeta && (
          <span className="badge badge-marigold" data-testid="recommendation-source-badge">
            <Sparkles size={12} />
            {recommendationMeta.source === 'gemini'
              ? `Gemini (${recommendationMeta.modelUsed}) · Matched to catalog`
              : 'Reviewed Catalog Baseline'}
          </span>
        )}
      </div>

      {profile && (
        <div className="banner-notice banner-terracotta">
          <div>
            <strong>{profile.isDemoAnanya ? 'Ananya demo profile:' : 'Matched for:'}</strong>{' '}
            {profile.name} · Likes {profile.interests.join(', ') || 'General'} · Subjects:{' '}
            {profile.subjects.join(', ') || 'Flexible'} · {profile.dailyMinutes} mins/day
          </div>
          <button type="button" className="btn btn-outline btn-sm" onClick={onEditProfile}>
            Edit check-in
          </button>
        </div>
      )}

      <div className="section-head">
        <h1 id="catalog-heading">Three Career Path Cards to Explore</h1>
        <p>
          Every fact links back to checked government Career Pathways cards—no fake salaries, cutoffs,
          or scores. Pick two paths to compare, or jump straight into a 2-minute tryout.
        </p>
      </div>

      {orderedCards.length === 0 ? (
        <div className="empty-state-card" data-testid="empty-catalog">
          <strong>No career cards are loaded right now</strong>
          <span>Check that the PathLab server is running and try loading the catalog again.</span>
          {onRetryCatalog && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onRetryCatalog}>
              <RefreshCw size={14} />
              Reload career cards
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="compare-bar">
            <div>
              <div style={{ fontSize: '0.78rem', opacity: 0.85 }}>Ready to compare side by side</div>
              <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{comparedTitles}</div>
            </div>
            <button
              type="button"
              className="btn btn-marigold"
              onClick={onGoToCompare}
              data-testid="go-to-compare-btn"
            >
              Compare two paths
              <ArrowRight size={17} />
            </button>
          </div>

          <div className="catalog-grid">
            {orderedCards.map((card) => {
              const rec = recommendations.find((r) => r.careerId === card.id);
              const isCompared = comparedIds.includes(card.id);
              const sourceTitle = rec?.sourceTitle ?? card.sourceTitle;
              const sourceUrl = rec?.sourceUrl ?? card.sourceUrl;
              const portalTitle = rec?.portalTitle ?? card.portalTitle;
              const portalUrl = rec?.portalUrl ?? card.portalUrl;

              return (
                <article
                  key={card.id}
                  className={`career-card ${isCompared ? 'is-compare-selected' : ''}`}
                  data-testid={`career-card-${card.id}`}
                >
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
                    <h2 className="career-card-title">{card.title}</h2>
                  </div>

                  <p className="career-card-tagline">{card.tagline}</p>

                  {rec && (
                    <div className="rec-block">
                      <div>
                        <div className="rec-item-title">Why this may fit you</div>
                        <p data-testid={`rec-why-${card.id}`}>{rec.whyThisMayFit}</p>
                      </div>
                      <div>
                        <div className="rec-item-title">What you should test</div>
                        <p style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: '2px' }}>
                          {rec.whatYouShouldTestTitle}
                        </p>
                        <p data-testid={`rec-test-${card.id}`}>{rec.whatYouShouldTest}</p>
                      </div>
                      <div>
                        <div className="rec-item-title">What may be challenging</div>
                        <p data-testid={`rec-challenge-${card.id}`}>{rec.whatMayBeChallenging}</p>
                      </div>
                    </div>
                  )}

                  <div>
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
                      {card.whatWorkInvolves.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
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
                      {card.possibleExplorationRoutes.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className="fact-header-row">
                      <span className="card-section-title">What can feel tough</span>
                      <a
                        href={sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-source-link"
                      >
                        Source <ExternalLink size={10} style={{ verticalAlign: 'middle' }} />
                      </a>
                    </div>
                    <ul className="card-section-list">
                      {card.challenges.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="source-link-box">
                    <span style={{ fontWeight: 700, color: 'var(--ink-charcoal)' }}>
                      Source link (Government-supported Career Pathways):
                    </span>
                    <a href={sourceUrl} target="_blank" rel="noopener noreferrer">
                      {sourceTitle} <ExternalLink size={12} style={{ verticalAlign: 'middle' }} />
                    </a>
                    <a
                      href={portalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ fontSize: '0.78rem', color: 'var(--sage-dark)' }}
                    >
                      Open {portalTitle} <ExternalLink size={11} style={{ verticalAlign: 'middle' }} />
                    </a>
                  </div>

                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() => onStartPreview(card.id)}
                      data-testid={`preview-btn-${card.id}`}
                    >
                      <Play size={15} />
                      Try 2-minute preview
                    </button>
                    <button
                      type="button"
                      className={`btn ${isCompared ? 'btn-secondary' : 'btn-outline'} btn-sm`}
                      onClick={() => onToggleCompare(card.id)}
                      aria-pressed={isCompared}
                      data-testid={`compare-toggle-${card.id}`}
                    >
                      {isCompared ? <CheckSquare size={15} /> : <Square size={15} />}
                      {isCompared ? 'Selected for comparison' : 'Select to compare'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
