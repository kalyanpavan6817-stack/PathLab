import { ArrowRight, BookOpenCheck, Clock, Compass, Loader2, Sparkles } from 'lucide-react';

interface WelcomeViewProps {
  hasSavedProgress: boolean;
  isBusy: boolean;
  onStartOnboarding: () => void;
  onResumeJourney: () => void;
  onLoadAnanya: () => void;
}

export function WelcomeView({
  hasSavedProgress,
  isBusy,
  onStartOnboarding,
  onResumeJourney,
  onLoadAnanya,
}: WelcomeViewProps) {
  return (
    <section aria-labelledby="welcome-heading">
      <div className="welcome-hero">
        <div className="surface-card">
          <span className="badge badge-sage">
            <BookOpenCheck size={14} />
            Completed Class 10 · India
          </span>

          <h1 id="welcome-heading" className="welcome-title">
            Try out real career tasks before deciding your Class 11 path.
          </h1>

          <p className="welcome-lead">
            Finished Class 10 and unsure what fits you? Compare three checked paths, try a quick
            2-minute hands-on activity, record what felt good or tricky, and follow a calm 7-day
            plan that adjusts as you learn.
          </p>

          <div className="welcome-cta-row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={onStartOnboarding}
              disabled={isBusy}
              data-testid="welcome-start-btn"
            >
              Start 1-minute check-in
              <ArrowRight size={18} />
            </button>

            {hasSavedProgress && (
              <button
                type="button"
                className="btn btn-secondary btn-lg"
                onClick={onResumeJourney}
                disabled={isBusy}
              >
                Resume where I left off
              </button>
            )}
          </div>

          <div className="surface-sand" style={{ fontSize: '0.86rem', color: 'var(--ink-body)' }}>
            <strong>Honest guide promise:</strong> Every career fact links to official{' '}
            <a
              href="https://ncert.nic.in/CareerGuide.php?ln=en"
              target="_blank"
              rel="noopener noreferrer"
            >
              NCERT Career Pathways Career Cards
            </a>
            . PathLab never invents marks cutoffs, fees, salaries, or deadlines—and a 2-minute
            activity is a clue, not a score.
          </div>
        </div>

        <aside className="ananya-spotlight" aria-label="Ananya demo profile">
          <div>
            <span className="badge badge-marigold">
              <Sparkles size={13} />
              Live Demo Profile
            </span>
            <h2 style={{ fontSize: '1.42rem', marginTop: '10px', marginBottom: '8px' }}>
              Try PathLab as Ananya
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-body)' }}>
              Want to jump straight into a realistic student profile? Load Ananya to see matched
              cards, try activities, and watch her 7-day plan adapt.
            </p>

            <div className="ananya-facts">
              <div className="ananya-fact-row">
                <span className="ananya-fact-label">Stage</span>
                <span className="ananya-fact-value">Completed Class 10</span>
              </div>
              <div className="ananya-fact-row">
                <span className="ananya-fact-label">Likes</span>
                <span className="ananya-fact-value">Mathematics & Drawing</span>
              </div>
              <div className="ananya-fact-row">
                <span className="ananya-fact-label">Daily time</span>
                <span className="ananya-fact-value">30 minutes per day</span>
              </div>
              <div className="ananya-fact-row">
                <span className="ananya-fact-label">Clarity</span>
                <span className="ananya-fact-value">Undecided</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={onLoadAnanya}
            disabled={isBusy}
            data-testid="welcome-load-ananya"
          >
            {isBusy ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
            {isBusy ? 'Loading Ananya...' : 'Load Ananya demo profile'}
          </button>
        </aside>
      </div>

      <div className="welcome-pillars">
        <div className="pillar-card">
          <Compass size={22} color="var(--terracotta)" />
          <h3>1. Compare 3 checked paths</h3>
          <p>
            See what Web Development, Graphics Design, and Data Analysis actually involve day to
            day—with real NCERT source links.
          </p>
        </div>
        <div className="pillar-card">
          <Clock size={22} color="var(--sage-dark)" />
          <h3>2. Try a 2-minute activity</h3>
          <p>
            Test real mini-tasks—improving a screen, balancing a poster, or reading a table—and save
            what felt good in your timeline.
          </p>
        </div>
        <div className="pillar-card">
          <BookOpenCheck size={22} color="var(--marigold-dark)" />
          <h3>3. Follow an adaptable plan</h3>
          <p>
            Get 7 small daily tasks that fit your schedule. Completed days stay safe while future
            steps adjust to your feedback.
          </p>
        </div>
      </div>
    </section>
  );
}
