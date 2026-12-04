import { z } from 'zod';
import type {
  CareerId,
  CareerRecommendation,
  DailyTimeOption,
  PlanTask,
  StudentProfile,
} from '../../shared/types.js';
import {
  getCareerCardById,
  getCatalogActivityById,
  getCatalogResourceById,
} from './catalog.js';

export class CatalogValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CatalogValidationError';
  }
}

export const AiRecommendationItemSchema = z.object({
  careerId: z.string().min(1),
  selectionLabel: z.enum(['Suggested starting path', 'Also worth testing']),
  whyThisMayFit: z.string().min(20).max(450),
  whatYouShouldTestId: z.string().min(1),
  whatYouShouldTest: z.string().min(20).max(400),
  whatMayBeChallenging: z.string().min(20).max(400),
  sourceResourceId: z.string().min(1),
});

export const AiRecommendationsPayloadSchema = z.object({
  recommendations: z.array(AiRecommendationItemSchema).min(1).max(3),
});

export const AiPlanTaskSchema = z.object({
  day: z.number().int().min(1).max(7),
  activityId: z.string().min(1),
  resourceId: z.string().min(1),
  durationMinutes: z.number().int().min(10).max(60),
  personalizedAction: z.string().min(20).max(450),
});

export const AiPlanPayloadSchema = z.object({
  careerId: z.string().min(1),
  rationale: z.string().min(20).max(500),
  whatChangedAndWhy: z.string().min(20).max(550).optional(),
  tasks: z.array(AiPlanTaskSchema).min(0).max(7),
});

const FORBIDDEN_PATTERNS: { regex: RegExp; label: string }[] = [
  { regex: /\b\d{1,3}\s*%/, label: 'numerical aptitude percentage' },
  { regex: /\b\d{1,3}\s*percent\b/i, label: 'numerical aptitude percentage' },
  {
    regex: /\b(one|only|single)\s+(perfect|best|ideal)\s+career\b/i,
    label: 'single perfect career claim',
  },
  {
    regex: /\b(proves?|proof\s+of|guarantees?)\s+(your\s+)?(aptitude|talent)\b/i,
    label: 'aptitude proof claim',
  },
  {
    regex: /(₹|\brs\.?\b|\brupees?\b|\blakh\b|\bcrore\b|\bsalary\b|\bcutoff\b|\bdeadline\b)/i,
    label: 'invented fee, salary, cutoff, or deadline detail',
  },
];

function assertSafeCopy(text: string, fieldName: string): void {
  for (const rule of FORBIDDEN_PATTERNS) {
    if (rule.regex.test(text)) {
      throw new CatalogValidationError(
        `AI output rejected on "${fieldName}": contains forbidden ${rule.label}.`
      );
    }
  }
}

/**
 * Validates Gemini's structured recommendations JSON strictly against the reviewed
 * catalog IDs and safety boundaries before hydrating URLs and titles for the frontend.
 */
export function validateAiRecommendations(
  rawJson: unknown,
  allowedCandidateIds: CareerId[]
): CareerRecommendation[] {
  const parsed = AiRecommendationsPayloadSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new CatalogValidationError(
      `AI recommendation JSON schema mismatch: ${parsed.error.issues[0]?.message ?? 'invalid payload'}`
    );
  }

  const seenCareers = new Set<string>();
  const validated: CareerRecommendation[] = [];

  for (const item of parsed.data.recommendations) {
    if (!allowedCandidateIds.includes(item.careerId as CareerId)) {
      throw new CatalogValidationError(
        `AI referenced careerId "${item.careerId}" which is not in candidateIds [${allowedCandidateIds.join(', ')}].`
      );
    }

    if (seenCareers.has(item.careerId)) {
      throw new CatalogValidationError(`AI returned duplicate careerId "${item.careerId}".`);
    }
    seenCareers.add(item.careerId);

    const card = getCareerCardById(item.careerId);
    if (!card) {
      throw new CatalogValidationError(`Unknown catalog careerId "${item.careerId}".`);
    }

    const activity = getCatalogActivityById(item.whatYouShouldTestId);
    if (!activity) {
      throw new CatalogValidationError(
        `AI referenced unknown activityId "${item.whatYouShouldTestId}".`
      );
    }
    if (activity.careerId !== card.id) {
      throw new CatalogValidationError(
        `AI paired activityId "${activity.id}" (${activity.careerId}) with "${card.id}".`
      );
    }

    const resource = getCatalogResourceById(item.sourceResourceId);
    if (!resource) {
      throw new CatalogValidationError(
        `AI referenced unknown resourceId "${item.sourceResourceId}".`
      );
    }

    assertSafeCopy(item.whyThisMayFit, 'whyThisMayFit');
    assertSafeCopy(item.whatYouShouldTest, 'whatYouShouldTest');
    assertSafeCopy(item.whatMayBeChallenging, 'whatMayBeChallenging');

    validated.push({
      careerId: card.id,
      selectionLabel: item.selectionLabel,
      whyThisMayFit: item.whyThisMayFit.trim(),
      whatYouShouldTestId: activity.id,
      whatYouShouldTestTitle: activity.title,
      whatYouShouldTest: item.whatYouShouldTest.trim(),
      whatMayBeChallenging: item.whatMayBeChallenging.trim(),
      sourceResourceId: resource.id,
      sourceTitle: resource.title,
      sourceUrl: resource.url,
      portalTitle: resource.portalTitle,
      portalUrl: resource.portalUrl,
    });
  }

  for (const candidateId of allowedCandidateIds) {
    if (!seenCareers.has(candidateId)) {
      throw new CatalogValidationError(
        `AI response omitted pre-selected candidate path "${candidateId}".`
      );
    }
  }

  return allowedCandidateIds.map(
    (id) => validated.find((rec) => rec.careerId === id)!
  );
}

export interface ValidatedFuturePlanResult {
  careerId: CareerId;
  rationale: string;
  whatChangedAndWhy?: string;
  futureTasks: PlanTask[];
}

/**
 * Validates Gemini's structured future-plan JSON strictly against existing catalog
 * path, activity, and resource IDs for only the uncompleted expectedDays.
 */
export function validateAiPlanTasks(
  rawJson: unknown,
  expectedCareerId: CareerId,
  profile: StudentProfile,
  expectedDays: number[],
  requireRevisionReason: boolean
): ValidatedFuturePlanResult {
  const parsed = AiPlanPayloadSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new CatalogValidationError(
      `AI weekly plan JSON schema mismatch: ${parsed.error.issues[0]?.message ?? 'invalid payload'}`
    );
  }

  if (parsed.data.careerId !== expectedCareerId) {
    throw new CatalogValidationError(
      `AI plan careerId "${parsed.data.careerId}" did not match requested "${expectedCareerId}".`
    );
  }

  const card = getCareerCardById(expectedCareerId);
  if (!card) {
    throw new CatalogValidationError(`Unknown catalog careerId "${expectedCareerId}".`);
  }

  assertSafeCopy(parsed.data.rationale, 'rationale');

  if (requireRevisionReason) {
    if (!parsed.data.whatChangedAndWhy || parsed.data.whatChangedAndWhy.trim().length < 20) {
      throw new CatalogValidationError(
        'AI plan revision must include a non-empty whatChangedAndWhy explanation.'
      );
    }
    assertSafeCopy(parsed.data.whatChangedAndWhy, 'whatChangedAndWhy');
  } else if (parsed.data.whatChangedAndWhy) {
    assertSafeCopy(parsed.data.whatChangedAndWhy, 'whatChangedAndWhy');
  }

  const expectedSet = new Set(expectedDays);
  const seenDays = new Set<number>();
  const futureTasks: PlanTask[] = [];
  const maxAllowedMinutes = Math.min(60, Number((profile.dailyMinutes as DailyTimeOption) || '30') + 10);

  for (const item of parsed.data.tasks) {
    if (!expectedSet.has(item.day)) {
      throw new CatalogValidationError(
        `AI plan modified day ${item.day} which is already completed or not in [${expectedDays.join(', ')}].`
      );
    }
    if (seenDays.has(item.day)) {
      throw new CatalogValidationError(`AI plan repeated day ${item.day}.`);
    }
    seenDays.add(item.day);

    const activity = getCatalogActivityById(item.activityId);
    if (!activity) {
      throw new CatalogValidationError(`AI plan referenced unknown activityId "${item.activityId}".`);
    }
    if (activity.careerId !== card.id) {
      throw new CatalogValidationError(
        `AI plan paired activityId "${activity.id}" (${activity.careerId}) with "${card.id}".`
      );
    }

    const resource = getCatalogResourceById(item.resourceId);
    if (!resource) {
      throw new CatalogValidationError(`AI plan referenced unknown resourceId "${item.resourceId}".`);
    }

    assertSafeCopy(item.personalizedAction, `day ${item.day} personalizedAction`);

    futureTasks.push({
      day: item.day,
      careerId: card.id,
      activityId: activity.id,
      resourceId: resource.id,
      resourceTitle: resource.title,
      resourceUrl: resource.url,
      title: activity.title,
      durationMinutes: Math.min(item.durationMinutes, maxAllowedMinutes),
      focus: activity.focus,
      action: item.personalizedAction.trim(),
      completed: false,
    });
  }

  for (const day of expectedDays) {
    if (!seenDays.has(day)) {
      throw new CatalogValidationError(`AI plan missing uncompleted day ${day}.`);
    }
  }

  futureTasks.sort((a, b) => a.day - b.day);

  return {
    careerId: card.id,
    rationale: parsed.data.rationale.trim(),
    whatChangedAndWhy: parsed.data.whatChangedAndWhy?.trim(),
    futureTasks,
  };
}
