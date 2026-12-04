export type CareerId = 'web-development' | 'graphics-design' | 'data-analysis';

export type DailyTimeOption = '15' | '30' | '45';

export type ClarityLevel = 'undecided' | 'narrowing' | 'curious';

export type ContinueDecision = 'continue' | 'keep-as-alternative' | 'switch-focus';

export type JourneyStep =
  | 'welcome'
  | 'onboarding'
  | 'catalog'
  | 'compare'
  | 'preview'
  | 'reflection'
  | 'plan';

export interface CatalogResource {
  id: string;
  careerId: CareerId | 'general';
  title: string;
  url: string;
  portalTitle: string;
  portalUrl: string;
  description: string;
}

export interface CatalogActivity {
  id: string;
  careerId: CareerId;
  kind: 'preview' | 'exploration';
  title: string;
  focus: string;
  description: string;
  recommendedMinutes: number;
  offlineFriendly: boolean;
}

export interface PreviewActivitySpec {
  activityId: string;
  title: string;
  durationLabel: string;
  goal: string;
  instructions: string;
}

export interface CareerCard {
  id: CareerId;
  title: string;
  tagline: string;
  catalogLabel: string;
  sourceResourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  portalTitle: string;
  portalUrl: string;
  whatWorkInvolves: string[];
  possibleExplorationRoutes: string[];
  challenges: string[];
  matchingInterests: string[];
  matchingSubjects: string[];
  matchingActivities: string[];
  previewActivity: PreviewActivitySpec;
}

export interface StudentProfile {
  name: string;
  stage: string;
  interests: string[];
  subjects: string[];
  preferredActivities: string[];
  constraints: string[];
  dailyMinutes: DailyTimeOption;
  clarity: ClarityLevel;
  isDemoAnanya: boolean;
}

export interface CareerRecommendation {
  careerId: CareerId;
  selectionLabel: 'Suggested starting path' | 'Also worth testing';
  whyThisMayFit: string;
  whatYouShouldTestId: string;
  whatYouShouldTestTitle: string;
  whatYouShouldTest: string;
  whatMayBeChallenging: string;
  sourceResourceId: string;
  sourceTitle: string;
  sourceUrl: string;
  portalTitle: string;
  portalUrl: string;
}

export interface RecommendationMeta {
  source: 'gemini' | 'catalog-fallback';
  modelUsed: string;
  fallbackReason?: string;
}

export interface PreviewResult {
  careerId: CareerId;
  activityId: string;
  activityTitle: string;
  durationSecondsSpent: number;
  completedAt: string;
  summary: string;
  artifacts: Record<string, string>;
}

export interface ReflectionEntry {
  careerId: CareerId;
  enjoyed: string;
  difficult: string;
  continueExploring: ContinueDecision;
  preferredAlternativeId?: CareerId;
  note: string;
  submittedAt: string;
}

export interface EvidenceEntry {
  id: string;
  careerId: CareerId;
  careerTitle: string;
  activityId: string;
  activityTitle: string;
  activitySummary: string;
  durationSecondsSpent: number;
  enjoyed: string;
  difficult: string;
  continueExploring: ContinueDecision;
  note: string;
  recordedAt: string;
}

export interface PlanTask {
  day: number;
  careerId: CareerId;
  activityId: string;
  resourceId: string;
  resourceTitle: string;
  resourceUrl: string;
  title: string;
  durationMinutes: number;
  focus: string;
  action: string;
  completed: boolean;
}

export interface PlanStepDiff {
  day: number;
  oldTitle: string;
  oldFocus: string;
  oldAction: string;
  newTitle: string;
  newFocus: string;
  newAction: string;
}

export interface PlanAlternativePath {
  careerId: CareerId;
  title: string;
  note: string;
}

export interface PlanRevisionSummary {
  previousVersion: number;
  newVersion: number;
  preservedCompletedDays: number[];
  whatChangedAndWhy: string;
  stepDiffs: PlanStepDiff[];
  alternativePaths: PlanAlternativePath[];
  updatedAt: string;
}

export interface SevenDayPlan {
  version: number;
  careerId: CareerId;
  careerTitle: string;
  dailyMinutes: DailyTimeOption;
  generatedAt: string;
  source: 'gemini' | 'catalog-fallback';
  modelUsed: string;
  fallbackReason?: string;
  rationale: string;
  tasks: PlanTask[];
  revisionSummary: PlanRevisionSummary | null;
}

export interface PersistedJourneyState {
  sessionId: string;
  currentStep: JourneyStep;
  profile: StudentProfile | null;
  recommendations: CareerRecommendation[];
  recommendationMeta: RecommendationMeta | null;
  comparedIds: [CareerId, CareerId];
  activePreviewId: CareerId;
  previewResults: Partial<Record<CareerId, PreviewResult>>;
  evidenceJournal: EvidenceEntry[];
  reflection: ReflectionEntry | null;
  plan: SevenDayPlan | null;
  planHistory: SevenDayPlan[];
  updatedAt: string;
}
