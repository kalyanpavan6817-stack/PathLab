import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import cors from 'cors';
import express from 'express';
import type {
  CareerId,
  PersistedJourneyState,
  ReflectionEntry,
  StudentProfile,
} from '../../shared/types.js';
import {
  CATALOG_ACTIVITIES,
  CATALOG_METADATA,
  CATALOG_RESOURCES,
  REVIEWED_CAREER_CATALOG,
} from './catalog.js';
import {
  GEMINI_MODEL,
  generatePlanWithFallback,
  generateRecommendationsWithFallback,
} from './geminiService.js';
import { ANANYA_DEMO_PROFILE, selectCandidatePaths } from './recommendations.js';
import { deleteSessionState, getSessionState, saveSessionState } from './store.js';

const serverModuleDir = path.dirname(fileURLToPath(import.meta.url));
const envCandidates = Array.from(
  new Set([
    path.resolve(serverModuleDir, '../../../../.env'),
    path.resolve(serverModuleDir, '../../.env'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(serverModuleDir, '../../../.env'),
    path.resolve(serverModuleDir, '../.env'),
    path.resolve(process.cwd(), 'server/.env'),
  ])
);

for (const envPath of envCandidates) {
  if (!fs.existsSync(envPath)) continue;
  try {
    const rawEnv = fs.readFileSync(envPath, 'utf8').replace(/^\uFEFF/, '');
    const parsed = parseEnv(rawEnv);
    for (const [key, value] of Object.entries(parsed)) {
      if (typeof value === 'string' && value.trim().length > 0) {
        // Explicit local .env entries override stale inherited shell/User environment variables
        process.env[key] = value.trim();
      }
    }
  } catch {
    // Ignore unreadable optional .env
  }
}

const app = express();
const PORT = Number(process.env.PORT ?? 4000);

app.use(cors());
app.use(express.json());

function sanitizeProfile(body: Partial<StudentProfile> | undefined): StudentProfile {
  const stringArray = (val: unknown, fallback: string[]) =>
    Array.isArray(val)
      ? val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      : fallback;

  return {
    name: typeof body?.name === 'string' && body.name.trim() ? body.name.trim() : 'Student',
    stage:
      typeof body?.stage === 'string' && body.stage.trim()
        ? body.stage.trim()
        : 'Completed Class 10 (India)',
    interests: stringArray(body?.interests, []),
    subjects: stringArray(body?.subjects, []),
    preferredActivities: stringArray(body?.preferredActivities, []),
    constraints: stringArray(body?.constraints, []),
    dailyMinutes: body?.dailyMinutes === '15' || body?.dailyMinutes === '45' ? body.dailyMinutes : '30',
    clarity:
      body?.clarity === 'narrowing' || body?.clarity === 'curious' ? body.clarity : 'undecided',
    isDemoAnanya: Boolean(body?.isDemoAnanya),
  };
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    app: 'PathLab',
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    geminiModel: GEMINI_MODEL,
  });
});

app.get('/api/catalog', (_req, res) => {
  res.json({
    metadata: CATALOG_METADATA,
    cards: REVIEWED_CAREER_CATALOG,
    activities: CATALOG_ACTIVITIES,
    resources: CATALOG_RESOURCES,
  });
});

app.get('/api/demo/ananya', async (_req, res) => {
  const selection = selectCandidatePaths(ANANYA_DEMO_PROFILE);
  const { recommendations, meta } = await generateRecommendationsWithFallback(
    ANANYA_DEMO_PROFILE,
    selection
  );
  res.json({
    profile: ANANYA_DEMO_PROFILE,
    recommendations,
    meta,
    suggestedCompareIds: [recommendations[0].careerId, recommendations[1].careerId] as [
      CareerId,
      CareerId,
    ],
  });
});

app.post('/api/recommendations', async (req, res) => {
  const body = req.body as Partial<StudentProfile> | undefined;
  if (!body || !Array.isArray(body.interests)) {
    res.status(400).json({ error: 'Student profile with interests array is required.' });
    return;
  }

  const profile = sanitizeProfile(body);
  const selection = selectCandidatePaths(profile);
  const { recommendations, meta } = await generateRecommendationsWithFallback(profile, selection);

  res.json({
    profile,
    recommendations,
    meta,
    suggestedCompareIds: [recommendations[0].careerId, recommendations[1].careerId] as [
      CareerId,
      CareerId,
    ],
  });
});

app.post('/api/plan', async (req, res) => {
  const body = req.body as {
    careerId?: CareerId;
    profile?: Partial<StudentProfile>;
    reflection?: ReflectionEntry | null;
    previousPlan?: PersistedJourneyState['plan'];
    evidenceJournal?: PersistedJourneyState['evidenceJournal'];
  };

  const validIds: CareerId[] = ['web-development', 'graphics-design', 'data-analysis'];
  const careerId: CareerId =
    body.careerId && validIds.includes(body.careerId) ? body.careerId : 'graphics-design';

  const profile = body.profile ? sanitizeProfile(body.profile) : ANANYA_DEMO_PROFILE;
  const plan = await generatePlanWithFallback(
    careerId,
    profile,
    body.reflection ?? null,
    body.previousPlan ?? null,
    Array.isArray(body.evidenceJournal) ? body.evidenceJournal : []
  );
  res.json({ plan });
});

app.get('/api/state/:sessionId', (req, res) => {
  const existing = getSessionState(req.params.sessionId);
  if (!existing) {
    res.status(404).json({ error: 'Session not found' });
    return;
  }
  res.json({ state: existing });
});

app.put('/api/state/:sessionId', (req, res) => {
  const payload = req.body as PersistedJourneyState | undefined;
  if (!payload || payload.sessionId !== req.params.sessionId) {
    res.status(400).json({ error: 'Valid journey state with matching sessionId is required.' });
    return;
  }
  const saved = saveSessionState(payload);
  res.json({ state: saved });
});

app.delete('/api/state/:sessionId', (req, res) => {
  deleteSessionState(req.params.sessionId);
  res.json({ ok: true });
});

// Serve built React frontend when available
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const clientDistCandidates = [
  path.resolve(currentDir, '../../../client/dist'),
  path.resolve(process.cwd(), '../client/dist'),
  path.resolve(process.cwd(), 'client/dist'),
];

const clientDist = clientDistCandidates.find((candidate) =>
  fs.existsSync(path.join(candidate, 'index.html'))
);

if (clientDist) {
  app.use(express.static(clientDist));
  app.get('/{*splat}', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`PathLab server listening on http://localhost:${PORT} (Gemini model: ${GEMINI_MODEL})`);
});
