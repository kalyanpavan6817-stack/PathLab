import type {
  CareerId,
  CareerRecommendation,
  DailyTimeOption,
  EvidenceEntry,
  PlanAlternativePath,
  PlanRevisionSummary,
  PlanStepDiff,
  PlanTask,
  ReflectionEntry,
  SevenDayPlan,
  StudentProfile,
} from '../../shared/types.js';
import {
  CATALOG_ACTIVITIES,
  REVIEWED_CAREER_CATALOG,
  getCareerCardById,
  getCatalogActivityById,
  getCatalogResourceById,
} from './catalog.js';

export const ANANYA_DEMO_PROFILE: StudentProfile = {
  name: 'Ananya',
  stage: 'Completed Class 10 (India)',
  interests: ['Mathematics', 'Drawing'],
  subjects: ['Mathematics', 'Art & Drawing'],
  preferredActivities: ['Sketching & visual layouts', 'Solving step-by-step puzzles'],
  constraints: ['Zero paid tools', 'Total beginner friendly'],
  dailyMinutes: '30',
  clarity: 'undecided',
  isDemoAnanya: true,
};

export interface CandidateSelection {
  candidateIds: CareerId[];
  matchedSignals: Record<CareerId, string[]>;
}

const PRIMARY_SIGNAL_WEIGHTS: Record<
  CareerId,
  { interests: Record<string, number>; subjects: Record<string, number>; activities: Record<string, number> }
> = {
  'graphics-design': {
    interests: {
      Drawing: 6,
      'Writing & Storytelling': 3,
      Mathematics: 2,
      'Building Things': 2,
    },
    subjects: {
      'Art & Drawing': 6,
      Mathematics: 2,
      English: 2,
    },
    activities: {
      'Sketching & visual layouts': 6,
      'Explaining ideas clearly': 3,
    },
  },
  'data-analysis': {
    interests: {
      Mathematics: 5,
      'Observing Patterns': 5,
      'Puzzles & Logic': 4,
      'Computers & Tech': 2,
      'Helping People': 2,
    },
    subjects: {
      Mathematics: 5,
      'Economics & Commerce': 5,
      Science: 3,
      'Computer Applications': 2,
    },
    activities: {
      'Working with tables & charts': 6,
      'Solving step-by-step puzzles': 4,
      'Explaining ideas clearly': 2,
    },
  },
  'web-development': {
    interests: {
      'Computers & Tech': 6,
      'Building Things': 5,
      'Puzzles & Logic': 4,
      Mathematics: 2,
      Drawing: 2,
    },
    subjects: {
      'Computer Applications': 6,
      Mathematics: 3,
      Science: 2,
      'Art & Drawing': 1,
    },
    activities: {
      'Building interactive pages': 6,
      'Solving step-by-step puzzles': 4,
      'Sketching & visual layouts': 2,
    },
  },
};

export function selectCandidatePaths(profile: StudentProfile): CandidateSelection {
  const scored = REVIEWED_CAREER_CATALOG.map((card) => {
    const weights = PRIMARY_SIGNAL_WEIGHTS[card.id];
    let score = 0;
    const signals: string[] = [];

    for (const interest of profile.interests) {
      const w = weights.interests[interest];
      if (w) {
        score += w;
        signals.push(`interest: ${interest}`);
      }
    }

    for (const subject of profile.subjects) {
      const w = weights.subjects[subject];
      if (w) {
        score += w;
        signals.push(`subject: ${subject}`);
      }
    }

    for (const activity of profile.preferredActivities) {
      const w = weights.activities[activity];
      if (w) {
        score += w;
        signals.push(`activity: ${activity}`);
      }
    }

    if (profile.constraints.includes('Works offline / paper-first')) {
      const offlineCount = CATALOG_ACTIVITIES.filter(
        (a) => a.careerId === card.id && a.offlineFriendly
      ).length;
      if (offlineCount >= 7 && card.id !== 'web-development') {
        score += 3;
        signals.push('constraint: paper-first offline exercises available');
      }
    }

    if (profile.constraints.includes('Phone-friendly / small screen')) {
      if (card.id === 'web-development' || card.id === 'data-analysis') {
        score += 1;
      }
      signals.push('constraint: works cleanly on a phone screen');
    }

    if (profile.constraints.includes('Total beginner friendly')) {
      signals.push('constraint: starts with plain beginner-friendly steps');
    }

    if (profile.constraints.includes('Zero paid tools')) {
      signals.push('constraint: uses paper, built-in browser, or free local tools');
    }

    return {
      careerId: card.id,
      score,
      signals,
    };
  });

  scored.sort((a, b) => b.score - a.score);

  const matchedSignals: Record<CareerId, string[]> = {
    'web-development': [],
    'graphics-design': [],
    'data-analysis': [],
  };

  for (const item of scored) {
    matchedSignals[item.careerId] = item.signals;
  }

  return {
    candidateIds: scored.map((item) => item.careerId),
    matchedSignals,
  };
}

function formatSignalsSummary(profile: StudentProfile, signals: string[]): string {
  const cleanSignals = signals
    .filter((s) => !s.startsWith('constraint:'))
    .map((s) => s.replace(/^(interest|subject|activity):\s*/i, ''));
  if (cleanSignals.length === 0) {
    return `a calm ${profile.dailyMinutes}-minute daily exploration window`;
  }
  return Array.from(new Set(cleanSignals)).slice(0, 4).join(', ');
}

export function buildFallbackRecommendations(
  profile: StudentProfile,
  selection: CandidateSelection
): CareerRecommendation[] {
  return selection.candidateIds.map((careerId, index) => {
    const card = getCareerCardById(careerId)!;
    const resource = getCatalogResourceById(card.sourceResourceId)!;
    const previewAct = getCatalogActivityById(card.previewActivity.activityId)!;
    const signals = selection.matchedSignals[careerId] ?? [];
    const overlapSummary = formatSignalsSummary(profile, signals);

    const constraintNote =
      profile.constraints.length > 0
        ? ` Respects your constraints (${profile.constraints.join(', ')}).`
        : '';

    const clarityNote =
      profile.clarity === 'narrowing'
        ? ' Good to test early while narrowing down.'
        : ' Worth testing calmly without rushing a stream choice.';

    const whyThisMayFit =
      signals.some((s) => !s.startsWith('constraint:'))
        ? `For ${profile.name || 'you'}: connects with ${overlapSummary} in ${profile.dailyMinutes}-minute daily sessions.${constraintNote}${clarityNote}`
        : `For ${profile.name || 'you'}: offers a grounded taste of ${card.title.toLowerCase()} in ${profile.dailyMinutes} minutes per day.${constraintNote}${clarityNote}`;

    const testConstraintHint = profile.constraints.includes('Phone-friendly / small screen')
      ? ' Pay attention to how readable it stays on a smaller screen.'
      : profile.constraints.includes('Works offline / paper-first')
        ? ' Notice ideas you could also sketch on paper afterwards.'
        : ' Notice whether this type of problem feels energizing for 2 minutes.';

    return {
      careerId,
      selectionLabel: index === 0 ? 'Suggested starting path' : 'Also worth testing',
      whyThisMayFit,
      whatYouShouldTestId: previewAct.id,
      whatYouShouldTestTitle: previewAct.title,
      whatYouShouldTest: `${previewAct.description}${testConstraintHint}`,
      whatMayBeChallenging: card.challenges[0],
      sourceResourceId: resource.id,
      sourceTitle: resource.title,
      sourceUrl: resource.url,
      portalTitle: resource.portalTitle,
      portalUrl: resource.portalUrl,
    };
  });
}

function clampMinutes(dailyMinutes: DailyTimeOption, dayIndex: number): number {
  const base = Number(dailyMinutes);
  if (dayIndex === 2 || dayIndex === 6) {
    return Math.max(15, base - 5);
  }
  return base;
}

function feedbackMentionsVisualOrScreen(reflection: ReflectionEntry | null): boolean {
  if (!reflection) return false;
  const text = `${reflection.enjoyed} ${reflection.note}`.toLowerCase();
  return /(screen|visual|layout|design|poster|notice|sketch|colou?r|ui)/.test(text);
}

function feedbackDislikesNumbers(reflection: ReflectionEntry | null): boolean {
  if (!reflection) return false;
  const text = `${reflection.difficult} ${reflection.note}`.toLowerCase();
  return /(number|math|table|calculat|analy[sz]|stat|data|ratio|metric)/.test(text);
}

/**
 * Resolves which reviewed career path future plan days should focus on based on
 * the student's reflection decision and explicit feedback.
 */
export function resolveTargetCareerForPlan(
  requestedCareerId: CareerId,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan | null,
  evidenceJournal: EvidenceEntry[]
): CareerId {
  if (!reflection) return requestedCareerId;

  if (reflection.continueExploring === 'continue') {
    return reflection.careerId;
  }

  if (reflection.preferredAlternativeId) {
    return reflection.preferredAlternativeId;
  }

  // If student says they enjoyed improving a screen / visual layout and disliked numbers,
  // pivot future steps to visual design (Graphics Design) while keeping Data Analysis as an alternative.
  if (feedbackMentionsVisualOrScreen(reflection) || feedbackDislikesNumbers(reflection)) {
    return 'graphics-design';
  }

  // Otherwise pick either previous plan's focus (if different) or another non-paused path
  if (previousPlan && previousPlan.careerId !== reflection.careerId) {
    return previousPlan.careerId;
  }

  const previouslyEnjoyedEntry = [...evidenceJournal]
    .reverse()
    .find((entry) => entry.careerId !== reflection.careerId && entry.continueExploring === 'continue');
  if (previouslyEnjoyedEntry) {
    return previouslyEnjoyedEntry.careerId;
  }

  return reflection.careerId === 'graphics-design' ? 'web-development' : 'graphics-design';
}

function selectOrderedActivitiesForTarget(
  targetCareerId: CareerId,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan | null,
  preservedActivityIds: Set<string>
) {
  const allExploration = CATALOG_ACTIVITIES.filter(
    (act) => act.careerId === targetCareerId && act.kind === 'exploration'
  );

  // Exclude activities already completed in preserved tasks so revised future days advance cleanly
  const remaining = allExploration.filter((act) => !preservedActivityIds.has(act.id));
  const pool = remaining.length > 0 ? remaining : allExploration;

  // When revising after visual/screen feedback or disliking numbers, move hands-on
  // screen/notice visual redesign & colour contrast activities earlier to the front of future steps!
  const prioritizeVisual =
    targetCareerId === 'graphics-design' &&
    previousPlan !== null &&
    (feedbackMentionsVisualOrScreen(reflection) || feedbackDislikesNumbers(reflection));

  if (!prioritizeVisual) {
    return pool;
  }

  const priorityOrder = [
    'act-design-notice-redesign',
    'act-design-warm-palette',
    'act-design-thumbnail-grids',
    'act-design-scan-test',
    'act-design-read-ncert',
    'act-design-poster-hunt',
    'act-design-elective-notes',
  ];

  return [...pool].sort((a, b) => {
    const idxA = priorityOrder.indexOf(a.id);
    const idxB = priorityOrder.indexOf(b.id);
    return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
  });
}

function buildAlternativePaths(
  targetCareerId: CareerId,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan | null,
  evidenceJournal: EvidenceEntry[]
): PlanAlternativePath[] {
  const seen = new Set<CareerId>([targetCareerId]);
  const alternatives: PlanAlternativePath[] = [];

  const addAlt = (id: CareerId, note: string) => {
    if (seen.has(id)) return;
    const card = getCareerCardById(id);
    if (!card) return;
    seen.add(id);
    alternatives.push({
      careerId: id,
      title: card.title,
      note,
    });
  };

  if (reflection && reflection.careerId !== targetCareerId) {
    addAlt(
      reflection.careerId,
      'Kept available as an alternative—you can revisit or re-test a short activity here anytime.'
    );
  }

  if (previousPlan && previousPlan.careerId !== targetCareerId) {
    addAlt(
      previousPlan.careerId,
      'From your earlier plan version—remains open whenever you want another look.'
    );
  }

  for (const entry of evidenceJournal) {
    if (!seen.has(entry.careerId)) {
      addAlt(
        entry.careerId,
        'Previously explored in your evidence journal—available as an alternative path.'
      );
    }
  }

  // Ensure Data Analysis or other remaining reviewed catalog paths remain accessible
  for (const card of REVIEWED_CAREER_CATALOG) {
    addAlt(
      card.id,
      card.id === 'data-analysis'
        ? 'Remains available as an alternative whenever you want to revisit visual charts without heavy number crunching.'
        : 'Available in the reviewed catalog to explore alongside your main week.'
    );
  }

  return alternatives;
}

export function buildWhatChangedSummary(
  targetCareerId: CareerId,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan,
  newFutureTasks: PlanTask[]
): string {
  const targetCard = getCareerCardById(targetCareerId)!;
  const preservedDays = previousPlan.tasks.filter((t) => t.completed).map((t) => t.day);
  const preservedText =
    preservedDays.length > 0
      ? `Kept completed Day${preservedDays.length > 1 ? 's' : ''} ${preservedDays.join(', ')} intact.`
      : 'No tasks were marked complete yet, so all upcoming days were refreshed.';

  const enjoyedQuote = reflection?.enjoyed?.trim();
  const difficultQuote = reflection?.difficult?.trim();
  const feedbackParts: string[] = [];
  if (enjoyedQuote) feedbackParts.push(`enjoyed "${enjoyedQuote}"`);
  if (difficultQuote) feedbackParts.push(`found "${difficultQuote}" difficult`);
  const feedbackText =
    feedbackParts.length > 0
      ? `Because you shared that you ${feedbackParts.join(' and ')}, `
      : 'Based on your latest reflection, ';

  const earliestNew = newFutureTasks[0];
  const movedActivityText = earliestNew
    ? `future steps move "${earliestNew.title}" earlier to Day ${earliestNew.day} inside ${targetCard.title}`
    : `future steps focus on ${targetCard.title}`;

  const altSource =
    reflection && reflection.careerId !== targetCareerId
      ? getCareerCardById(reflection.careerId)?.title
      : previousPlan.careerId !== targetCareerId
        ? getCareerCardById(previousPlan.careerId)?.title
        : 'Data Analysis';

  return `${feedbackText}${movedActivityText}, while leaving ${altSource} available as an alternative. ${preservedText} (A two-minute preview is a curiosity clue, not proof of aptitude.)`;
}

/**
 * Shared merge helper used by both Gemini-validated outputs and catalog fallback:
 * preserves every completed task from previousPlan verbatim, updates only uncompleted
 * future tasks, computes old-vs-new diffs, and attaches alternative paths.
 */
export function finalizePlanVersion(params: {
  targetCareerId: CareerId;
  profile: StudentProfile;
  reflection: ReflectionEntry | null;
  previousPlan: SevenDayPlan | null;
  evidenceJournal: EvidenceEntry[];
  futureTasks: PlanTask[];
  rationale: string;
  source: 'gemini' | 'catalog-fallback';
  modelUsed: string;
  fallbackReason?: string;
  aiWhatChangedAndWhy?: string;
}): SevenDayPlan {
  const {
    targetCareerId,
    profile,
    reflection,
    previousPlan,
    evidenceJournal,
    futureTasks,
    rationale,
    source,
    modelUsed,
    fallbackReason,
    aiWhatChangedAndWhy,
  } = params;

  const targetCard = getCareerCardById(targetCareerId) ?? REVIEWED_CAREER_CATALOG[0];

  if (!previousPlan) {
    const tasks = [...futureTasks].sort((a, b) => a.day - b.day);
    return {
      version: 1,
      careerId: targetCard.id,
      careerTitle: targetCard.title,
      dailyMinutes: profile.dailyMinutes,
      generatedAt: new Date().toISOString(),
      source,
      modelUsed,
      fallbackReason,
      rationale,
      tasks,
      revisionSummary: null,
    };
  }

  const preservedTasks = previousPlan.tasks.filter((t) => t.completed);
  const futureMap = new Map<number, PlanTask>(futureTasks.map((t) => [t.day, t]));
  const mergedTasks: PlanTask[] = [];
  const stepDiffs: PlanStepDiff[] = [];

  for (const oldTask of previousPlan.tasks) {
    if (oldTask.completed) {
      mergedTasks.push({ ...oldTask });
      continue;
    }

    const replacement = futureMap.get(oldTask.day);
    if (!replacement) {
      mergedTasks.push({ ...oldTask });
      continue;
    }

    mergedTasks.push(replacement);
    if (oldTask.activityId !== replacement.activityId || oldTask.action !== replacement.action) {
      stepDiffs.push({
        day: oldTask.day,
        oldTitle: oldTask.title,
        oldFocus: oldTask.focus,
        oldAction: oldTask.action,
        newTitle: replacement.title,
        newFocus: replacement.focus,
        newAction: replacement.action,
      });
    }
  }

  mergedTasks.sort((a, b) => a.day - b.day);

  const newVersion = previousPlan.version + 1;
  const alternativePaths = buildAlternativePaths(
    targetCard.id,
    reflection,
    previousPlan,
    evidenceJournal
  );

  const whatChangedAndWhy =
    aiWhatChangedAndWhy && aiWhatChangedAndWhy.trim().length > 0
      ? aiWhatChangedAndWhy.trim()
      : buildWhatChangedSummary(targetCard.id, reflection, previousPlan, futureTasks);

  const revisionSummary: PlanRevisionSummary = {
    previousVersion: previousPlan.version,
    newVersion,
    preservedCompletedDays: preservedTasks.map((t) => t.day),
    whatChangedAndWhy,
    stepDiffs,
    alternativePaths,
    updatedAt: new Date().toISOString(),
  };

  return {
    version: newVersion,
    careerId: targetCard.id,
    careerTitle: targetCard.title,
    dailyMinutes: profile.dailyMinutes,
    generatedAt: new Date().toISOString(),
    source,
    modelUsed,
    fallbackReason,
    rationale,
    tasks: mergedTasks,
    revisionSummary,
  };
}

/**
 * Catalog-based deterministic fallback plan (v1 or revised version) referencing only
 * existing catalog IDs and preserving any completed tasks.
 */
export function buildFallbackPlan(
  targetCareerId: CareerId,
  profile: StudentProfile,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan | null = null,
  evidenceJournal: EvidenceEntry[] = [],
  fallbackReason?: string
): SevenDayPlan {
  const card = getCareerCardById(targetCareerId) ?? REVIEWED_CAREER_CATALOG[0];
  const primaryResource = getCatalogResourceById(card.sourceResourceId)!;
  const portalResource = getCatalogResourceById('res-ncert-portal')!;

  const preservedTasks = previousPlan ? previousPlan.tasks.filter((t) => t.completed) : [];
  const preservedIds = new Set(preservedTasks.map((t) => t.activityId));
  const daysToPlan = previousPlan
    ? previousPlan.tasks.filter((t) => !t.completed).map((t) => t.day)
    : [1, 2, 3, 4, 5, 6, 7];

  const orderedActivities = selectOrderedActivitiesForTarget(
    card.id,
    reflection,
    previousPlan,
    preservedIds
  );

  const futureTasks: PlanTask[] = daysToPlan.map((day, idx) => {
    const act = orderedActivities[idx % orderedActivities.length];
    const resource = day === 3 ? primaryResource : portalResource;
    const feedbackTieIn =
      idx === 0 && reflection?.enjoyed
        ? ` Connects with what you enjoyed ("${reflection.enjoyed}").`
        : idx === 1 && profile.constraints.length > 0
          ? ` Keep within your constraint (${profile.constraints[0]}).`
          : '';

    return {
      day,
      careerId: card.id,
      activityId: act.id,
      resourceId: resource.id,
      resourceTitle: resource.title,
      resourceUrl: resource.url,
      title: act.title,
      durationMinutes: clampMinutes(profile.dailyMinutes, day - 1),
      focus: act.focus,
      action: `${act.description}${feedbackTieIn}`,
      completed: false,
    };
  });

  const constraintNote =
    profile.constraints.length > 0
      ? ` Adapted for: ${profile.constraints.join(', ')}.`
      : '';

  const reflectionSummary = reflection?.enjoyed
    ? ` Updated around what you enjoyed ("${reflection.enjoyed}") and what felt hard ("${reflection.difficult}").`
    : '';

  const rationale = `Built from reviewed catalog activities for ${profile.name || 'you'} at ${profile.dailyMinutes} mins/day.${reflectionSummary}${constraintNote}`;

  return finalizePlanVersion({
    targetCareerId: card.id,
    profile,
    reflection,
    previousPlan,
    evidenceJournal,
    futureTasks,
    rationale,
    source: 'catalog-fallback',
    modelUsed: 'reviewed-catalog-baseline',
    fallbackReason,
  });
}
