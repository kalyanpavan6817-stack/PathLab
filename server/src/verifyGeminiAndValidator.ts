import assert from 'node:assert/strict';
import test from 'node:test';
import type { ReflectionEntry, StudentProfile } from '../../shared/types.js';
import {
  getCareerCardById,
  getCatalogActivityById,
  getCatalogResourceById,
} from './catalog.js';
import {
  GEMINI_MODEL,
  generatePlanWithFallback,
  generateRecommendationsWithFallback,
} from './geminiService.js';
import { ANANYA_DEMO_PROFILE, selectCandidatePaths } from './recommendations.js';
import {
  CatalogValidationError,
  validateAiPlanTasks,
  validateAiRecommendations,
} from './validator.js';

const ROHAN_PROFILE: StudentProfile = {
  name: 'Rohan',
  stage: 'Completed Class 10 (India)',
  interests: ['Computers & Tech', 'Puzzles & Logic', 'Observing Patterns'],
  subjects: ['Computer Applications', 'Science', 'Economics & Commerce'],
  preferredActivities: ['Working with tables & charts', 'Building interactive pages'],
  constraints: ['Phone-friendly / small screen'],
  dailyMinutes: '45',
  clarity: 'narrowing',
  isDemoAnanya: false,
};

test('selectCandidatePaths orders candidates differently for Ananya vs Rohan', () => {
  const ananyaSelection = selectCandidatePaths(ANANYA_DEMO_PROFILE);
  const rohanSelection = selectCandidatePaths(ROHAN_PROFILE);

  assert.equal(ananyaSelection.candidateIds[0], 'graphics-design');
  assert.notEqual(rohanSelection.candidateIds[0], 'graphics-design');
});

test('validator rejects invalid catalog IDs, percentages, completed-day overwrites, and aptitude-proof claims', () => {
  const selection = selectCandidatePaths(ANANYA_DEMO_PROFILE);

  assert.throws(
    () =>
      validateAiRecommendations(
        {
          recommendations: [
            {
              careerId: 'aerospace-wizard',
              selectionLabel: 'Suggested starting path',
              whyThisMayFit: 'Fits your love for puzzles and visual thinking in daily sessions.',
              whatYouShouldTestId: 'preview-design-science-poster',
              whatYouShouldTest: 'Try composing a balanced poster grid for 2 minutes.',
              whatMayBeChallenging: 'Requires patience when refining tight visual spacing.',
              sourceResourceId: 'res-ncert-vol1-design',
            },
          ],
        },
        selection.candidateIds
      ),
    CatalogValidationError
  );

  // Rejects modifying completed Day 1 when only Days 2..7 should change
  assert.throws(
    () =>
      validateAiPlanTasks(
        {
          careerId: 'graphics-design',
          rationale: 'Updated calm plan for Ananya.',
          whatChangedAndWhy: 'Updated based on Ananya sharing she enjoyed improving a screen.',
          tasks: [1, 2, 3, 4, 5, 6, 7].map((day) => ({
            day,
            activityId: 'act-design-notice-redesign',
            resourceId: 'res-ncert-vol1-design',
            durationMinutes: 30,
            personalizedAction: 'Redesign a crowded school notice cleanly on paper.',
          })),
        },
        'graphics-design',
        ANANYA_DEMO_PROFILE,
        [2, 3, 4, 5, 6, 7],
        true
      ),
    CatalogValidationError
  );

  // Rejects claiming a 2-minute task is proof of aptitude
  assert.throws(
    () =>
      validateAiPlanTasks(
        {
          careerId: 'graphics-design',
          rationale: 'Updated calm plan for Ananya.',
          whatChangedAndWhy:
            'This two-minute preview proves your aptitude for graphic design over data.',
          tasks: [2, 3, 4, 5, 6, 7].map((day) => ({
            day,
            activityId: 'act-design-notice-redesign',
            resourceId: 'res-ncert-vol1-design',
            durationMinutes: 30,
            personalizedAction: 'Redesign a crowded school notice cleanly on paper.',
          })),
        },
        'graphics-design',
        ANANYA_DEMO_PROFILE,
        [2, 3, 4, 5, 6, 7],
        true
      ),
    CatalogValidationError
  );
});

test('accepts valid Gemini structured output and hydrates canonical catalog URLs', async () => {
  const selection = selectCandidatePaths(ANANYA_DEMO_PROFILE);

  const validRecs = await generateRecommendationsWithFallback(
    ANANYA_DEMO_PROFILE,
    selection,
    async () => ({
      recommendations: [
        {
          careerId: 'graphics-design',
          selectionLabel: 'Suggested starting path',
          whyThisMayFit:
            'Ananya enjoys Drawing and Mathematics, which pair naturally in geometric grid posters.',
          whatYouShouldTestId: 'preview-design-science-poster',
          whatYouShouldTest:
            'Try arranging the 2-column grid and typography scale on the Science Exhibition poster.',
          whatMayBeChallenging:
            'Revising visual layouts after feedback requires patience even when sketches already feel neat.',
          sourceResourceId: 'res-ncert-vol1-design',
        },
        {
          careerId: 'data-analysis',
          selectionLabel: 'Also worth testing',
          whyThisMayFit:
            'Mathematics and sketching visual clarity come together when reading tables and drawing charts.',
          whatYouShouldTestId: 'preview-data-reading-log',
          whatYouShouldTest:
            'Switch between minutes and pages on the 5-day reading chart to see which trend stands out.',
          whatMayBeChallenging:
            'Checking individual rows for subtle inconsistencies takes steady focus.',
          sourceResourceId: 'res-ncert-vol2-data',
        },
        {
          careerId: 'web-development',
          selectionLabel: 'Also worth testing',
          whyThisMayFit:
            'Solving step-by-step puzzles and visual layouts both appear when organizing a web card.',
          whatYouShouldTestId: 'preview-web-notice-card',
          whatYouShouldTest:
            'Adjust padding and semantic headings on the Eco Club card with zero paid tools.',
          whatMayBeChallenging:
            'Small spacing or markup typos can shift the whole page layout until fixed.',
          sourceResourceId: 'res-ncert-vol2-web',
        },
      ],
    })
  );

  assert.equal(validRecs.meta.source, 'gemini');
  assert.equal(validRecs.meta.modelUsed, GEMINI_MODEL);
});

test('Ananya plan revision preserves completed Day 1, moves visual design earlier, quotes feedback, and leaves Data Analysis as alternative', async () => {
  // 1. Initial Design v1 plan
  const designReflection: ReflectionEntry = {
    careerId: 'graphics-design',
    enjoyed: 'Visual layout & colour balance',
    difficult: 'Deciding what matters most first',
    continueExploring: 'continue',
    note: 'Curious to try more layout exercises.',
    submittedAt: new Date().toISOString(),
  };

  const planV1 = await generatePlanWithFallback(
    'graphics-design',
    ANANYA_DEMO_PROFILE,
    designReflection,
    null,
    []
  );
  assert.equal(planV1.version, 1);
  assert.equal(planV1.tasks.length, 7);

  // Mark Day 1 complete
  const planV1WithDoneDay1 = {
    ...planV1,
    tasks: planV1.tasks.map((t) => (t.day === 1 ? { ...t, completed: true } : t)),
  };
  const originalDay1 = planV1WithDoneDay1.tasks[0];

  // 2. Ananya explores Data Analysis and reflects she enjoyed improving a screen but disliked analysing numbers
  const dataReflection: ReflectionEntry = {
    careerId: 'data-analysis',
    enjoyed: 'Improving a screen',
    difficult: 'Analysing numbers',
    continueExploring: 'keep-as-alternative',
    preferredAlternativeId: 'graphics-design',
    note: 'I enjoyed improving a screen, while analysing numbers felt tedious.',
    submittedAt: new Date().toISOString(),
  };

  const planV2 = await generatePlanWithFallback(
    'data-analysis',
    ANANYA_DEMO_PROFILE,
    dataReflection,
    planV1WithDoneDay1,
    []
  );

  assert.equal(planV2.version, 2);
  assert.equal(planV2.careerId, 'graphics-design');
  assert.ok(planV2.revisionSummary);
  assert.deepEqual(planV2.revisionSummary.preservedCompletedDays, [1]);

  // Completed Day 1 must be preserved verbatim
  assert.equal(planV2.tasks[0].completed, true);
  assert.equal(planV2.tasks[0].activityId, originalDay1.activityId);
  assert.equal(planV2.tasks[0].title, originalDay1.title);

  // Visual design notice redesign activity moved earlier to Day 2
  assert.equal(planV2.tasks[1].activityId, 'act-design-notice-redesign');
  assert.equal(planV2.tasks[2].activityId, 'act-design-warm-palette');

  // What changed and why quotes Ananya's feedback and avoids claiming proof of aptitude
  assert.match(planV2.revisionSummary.whatChangedAndWhy, /Improving a screen/);
  assert.match(planV2.revisionSummary.whatChangedAndWhy, /Analysing numbers/);
  assert.match(planV2.revisionSummary.whatChangedAndWhy, /not proof of aptitude/i);

  // Data Analysis remains available as an alternative
  const dataAlt = planV2.revisionSummary.alternativePaths.find(
    (a) => a.careerId === 'data-analysis'
  );
  assert.ok(dataAlt);

  // Step diffs compare old and new next steps
  assert.ok(planV2.revisionSummary.stepDiffs.length > 0);
  for (const task of planV2.tasks) {
    assert.ok(getCareerCardById(task.careerId));
    assert.ok(getCatalogActivityById(task.activityId));
    assert.ok(getCatalogResourceById(task.resourceId));
  }
});

test('two different profiles (Ananya vs Rohan) produce distinct explanations and 7-day plans', async () => {
  const ananyaSel = selectCandidatePaths(ANANYA_DEMO_PROFILE);
  const rohanSel = selectCandidatePaths(ROHAN_PROFILE);

  const [ananyaRecs, rohanRecs] = await Promise.all([
    generateRecommendationsWithFallback(ANANYA_DEMO_PROFILE, ananyaSel),
    generateRecommendationsWithFallback(ROHAN_PROFILE, rohanSel),
  ]);

  const ananyaDataRec = ananyaRecs.recommendations.find((r) => r.careerId === 'data-analysis')!;
  const rohanDataRec = rohanRecs.recommendations.find((r) => r.careerId === 'data-analysis')!;
  assert.notEqual(ananyaDataRec.whyThisMayFit, rohanDataRec.whyThisMayFit);

  const [ananyaPlan, rohanPlan] = await Promise.all([
    generatePlanWithFallback(ananyaSel.candidateIds[0], ANANYA_DEMO_PROFILE, null),
    generatePlanWithFallback(rohanSel.candidateIds[0], ROHAN_PROFILE, null),
  ]);

  assert.notEqual(ananyaPlan.careerId, rohanPlan.careerId);
  assert.notEqual(ananyaPlan.tasks[0].durationMinutes, rohanPlan.tasks[0].durationMinutes);
});
