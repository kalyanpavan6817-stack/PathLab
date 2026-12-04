import { GoogleGenAI, ThinkingLevel } from '@google/genai';
import { z } from 'zod';
import type {
  CareerId,
  CareerRecommendation,
  EvidenceEntry,
  RecommendationMeta,
  ReflectionEntry,
  SevenDayPlan,
  StudentProfile,
} from '../../shared/types.js';
import {
  CATALOG_ACTIVITIES,
  CATALOG_RESOURCES,
  REVIEWED_CAREER_CATALOG,
} from './catalog.js';
import {
  buildFallbackPlan,
  buildFallbackRecommendations,
  finalizePlanVersion,
  resolveTargetCareerForPlan,
  type CandidateSelection,
} from './recommendations.js';
import {
  AiPlanPayloadSchema,
  AiRecommendationsPayloadSchema,
  validateAiPlanTasks,
  validateAiRecommendations,
} from './validator.js';

export const GEMINI_MODEL = 'gemini-4-hydrogen';
const GEMINI_TIMEOUT_MS = 18000;

export type StructuredJsonGenerator = (
  prompt: string,
  systemInstruction: string,
  jsonSchema: Record<string, unknown>
) => Promise<unknown>;

async function defaultGeminiGenerator(
  prompt: string,
  systemInstruction: string,
  jsonSchema: Record<string, unknown>
): Promise<unknown> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }

  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents: prompt,
    config: {
      systemInstruction,
      responseMimeType: 'application/json',
      responseJsonSchema: jsonSchema,
      thinkingConfig: {
        thinkingLevel: ThinkingLevel.LOW,
      },
      httpOptions: {
        timeout: GEMINI_TIMEOUT_MS,
      },
    },
  });

  const text = response.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  return JSON.parse(text);
}

const SYSTEM_INSTRUCTION = [
  'You are PathLab, a calm, practical career exploration advisor for a student in India who has completed Class 10.',
  'STRICT RULES:',
  '1. Only reference careerIds, activityIds, and resourceIds explicitly provided in the reviewed catalog context.',
  '2. NEVER invent admission eligibility rules, fees, rupee amounts, salaries, commercial courses, or exam deadlines.',
  '3. NEVER output numerical aptitude percentages (like 85%), claim the student has one perfect career, or present a two-minute preview task as proof of aptitude.',
  '4. When revising a seven-day plan, ONLY generate tasks for the listed uncompleted future days; never alter completed days.',
  '5. In whatChangedAndWhy, directly quote or paraphrase the student’s actual reflection feedback.',
].join('\n');

function buildCatalogPromptContext(candidateIds: CareerId[]) {
  const candidateCatalog = REVIEWED_CAREER_CATALOG.filter((c) =>
    candidateIds.includes(c.id)
  ).map((c) => ({
    careerId: c.id,
    title: c.title,
    tagline: c.tagline,
    whatWorkInvolves: c.whatWorkInvolves,
    challenges: c.challenges,
    defaultResourceId: c.sourceResourceId,
    previewActivityId: c.previewActivity.activityId,
    activities: CATALOG_ACTIVITIES.filter((a) => a.careerId === c.id).map((a) => ({
      activityId: a.id,
      kind: a.kind,
      title: a.title,
      focus: a.focus,
      description: a.description,
      offlineFriendly: a.offlineFriendly,
    })),
  }));

  const resources = CATALOG_RESOURCES.map((r) => ({
    resourceId: r.id,
    careerId: r.careerId,
    title: r.title,
  }));

  return { candidateCatalog, resources };
}

function summarizeGeminiFailure(err: unknown): string {
  const raw = err instanceof Error ? err.message : 'Unknown error';
  if (raw.includes('GEMINI_API_KEY is not configured')) {
    return 'Server GEMINI_API_KEY is not configured.';
  }
  if (raw.includes('401') || raw.includes('API key not valid') || raw.includes('UNAUTHENTICATED')) {
    return 'Server GEMINI_API_KEY was rejected by Google API (401). Using reviewed catalog baseline.';
  }
  if (
    raw.includes('CatalogValidationError') ||
    raw.includes('rejected') ||
    raw.includes('unknown') ||
    raw.includes('mismatch') ||
    raw.includes('modified day')
  ) {
    return 'AI output failed reviewed-catalog validation. Using reviewed catalog baseline.';
  }
  return 'Gemini request unavailable; using reviewed catalog baseline.';
}

export async function generateRecommendationsWithFallback(
  profile: StudentProfile,
  selection: CandidateSelection,
  generator: StructuredJsonGenerator = defaultGeminiGenerator
): Promise<{
  recommendations: CareerRecommendation[];
  meta: RecommendationMeta;
}> {
  const { candidateCatalog, resources } = buildCatalogPromptContext(
    selection.candidateIds
  );

  const prompt = JSON.stringify(
    {
      task: 'Explain each pre-selected candidate career path for this student using only existing catalog IDs.',
      studentProfile: {
        name: profile.name,
        stage: profile.stage,
        interests: profile.interests,
        subjects: profile.subjects,
        preferredActivities: profile.preferredActivities,
        constraints: profile.constraints,
        dailyMinutes: profile.dailyMinutes,
        clarity: profile.clarity,
      },
      orderedCandidateCareerIds: selection.candidateIds,
      matchedSignalsByCareer: selection.matchedSignals,
      reviewedCatalog: candidateCatalog,
      allowedResources: resources,
      instructions: [
        'Produce one entry per careerId in orderedCandidateCareerIds.',
        'Set selectionLabel to "Suggested starting path" for the first candidate and "Also worth testing" for the others.',
        'whyThisMayFit must directly mention the student’s specific interests, subjects, preferred activities, or constraints.',
        'whatYouShouldTestId MUST be an existing activityId belonging to that careerId (prefer the preview activityId).',
        'sourceResourceId MUST be an existing resourceId from allowedResources matching that career.',
      ],
    },
    null,
    2
  );

  try {
    const schema = z.toJSONSchema(AiRecommendationsPayloadSchema) as Record<
      string,
      unknown
    >;
    const raw = await generator(prompt, SYSTEM_INSTRUCTION, schema);
    const recommendations = validateAiRecommendations(raw, selection.candidateIds);
    return {
      recommendations,
      meta: {
        source: 'gemini',
        modelUsed: GEMINI_MODEL,
      },
    };
  } catch (err) {
    const safeReason = summarizeGeminiFailure(err);
    console.warn(`[PathLab] Falling back to reviewed catalog recommendations: ${safeReason}`);
    return {
      recommendations: buildFallbackRecommendations(profile, selection),
      meta: {
        source: 'catalog-fallback',
        modelUsed: 'reviewed-catalog-baseline',
        fallbackReason: safeReason,
      },
    };
  }
}

export async function generatePlanWithFallback(
  requestedCareerId: CareerId,
  profile: StudentProfile,
  reflection: ReflectionEntry | null,
  previousPlan: SevenDayPlan | null = null,
  evidenceJournal: EvidenceEntry[] = [],
  generator: StructuredJsonGenerator = defaultGeminiGenerator
): Promise<SevenDayPlan> {
  const targetCareerId = resolveTargetCareerForPlan(
    requestedCareerId,
    reflection,
    previousPlan,
    evidenceJournal
  );

  const preservedTasks = previousPlan ? previousPlan.tasks.filter((t) => t.completed) : [];
  const daysToPlan = previousPlan
    ? previousPlan.tasks.filter((t) => !t.completed).map((t) => t.day)
    : [1, 2, 3, 4, 5, 6, 7];

  // If all 7 tasks are already completed, preserve all 7 tasks cleanly
  if (previousPlan && daysToPlan.length === 0) {
    return finalizePlanVersion({
      targetCareerId,
      profile,
      reflection,
      previousPlan,
      evidenceJournal,
      futureTasks: [],
      rationale: previousPlan.rationale,
      source: previousPlan.source,
      modelUsed: previousPlan.modelUsed,
      aiWhatChangedAndWhy:
        'All 7 days in your current plan are already marked complete, so every task was preserved.',
    });
  }

  const { candidateCatalog, resources } = buildCatalogPromptContext([targetCareerId]);

  const prompt = JSON.stringify(
    {
      task: previousPlan
        ? 'Create a revised version of the seven-day plan by updating ONLY the uncompleted future days while respecting preserved completed days.'
        : 'Build a personalized 7-day exploration plan (days 1 to 7) using only existing catalog activityIds and resourceIds for this career path.',
      targetCareerId,
      daysToGenerate: daysToPlan,
      preservedCompletedTasks: preservedTasks.map((t) => ({
        day: t.day,
        title: t.title,
        activityId: t.activityId,
      })),
      studentProfile: {
        name: profile.name,
        stage: profile.stage,
        interests: profile.interests,
        subjects: profile.subjects,
        preferredActivities: profile.preferredActivities,
        constraints: profile.constraints,
        dailyMinutes: profile.dailyMinutes,
        clarity: profile.clarity,
      },
      latestReflection: reflection
        ? {
            exploredCareerId: reflection.careerId,
            enjoyed: reflection.enjoyed,
            difficult: reflection.difficult,
            continueExploring: reflection.continueExploring,
            note: reflection.note,
          }
        : null,
      evidenceJournalCount: evidenceJournal.length,
      reviewedPathAndActivities: candidateCatalog[0],
      allowedResources: resources,
      instructions: [
        `Return tasks ONLY for days [${daysToPlan.join(', ')}] — do not include or modify preserved completed days.`,
        'Every task activityId MUST come from reviewedPathAndActivities.activities.',
        'Every task resourceId MUST come from allowedResources.',
        'If the student enjoyed visual/screen improvement or disliked analyzing numbers, place hands-on visual design activities (like act-design-notice-redesign and act-design-warm-palette) in the earliest open days.',
        previousPlan
          ? 'Include whatChangedAndWhy quoting or accurately paraphrasing what the student enjoyed and found difficult, explaining what moved earlier while reminding that a 2-minute preview is not proof of aptitude.'
          : 'Write a calm rationale tailored to the student’s subjects and daily time budget.',
      ],
    },
    null,
    2
  );

  try {
    const schema = z.toJSONSchema(AiPlanPayloadSchema) as Record<string, unknown>;
    const raw = await generator(prompt, SYSTEM_INSTRUCTION, schema);
    const validated = validateAiPlanTasks(
      raw,
      targetCareerId,
      profile,
      daysToPlan,
      Boolean(previousPlan)
    );

    return finalizePlanVersion({
      targetCareerId,
      profile,
      reflection,
      previousPlan,
      evidenceJournal,
      futureTasks: validated.futureTasks,
      rationale: validated.rationale,
      source: 'gemini',
      modelUsed: GEMINI_MODEL,
      aiWhatChangedAndWhy: validated.whatChangedAndWhy,
    });
  } catch (err) {
    const safeReason = summarizeGeminiFailure(err);
    console.warn(`[PathLab] Falling back to reviewed catalog 7-day plan: ${safeReason}`);
    return buildFallbackPlan(
      targetCareerId,
      profile,
      reflection,
      previousPlan,
      evidenceJournal,
      safeReason
    );
  }
}
