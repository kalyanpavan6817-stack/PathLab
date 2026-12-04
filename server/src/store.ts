import fs from 'node:fs';
import path from 'node:path';
import type { PersistedJourneyState } from '../../shared/types.js';

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DATA_FILE = path.join(DATA_DIR, 'sessions.json');

function readAllSessions(): Record<string, PersistedJourneyState> {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      return {};
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw) as Record<string, PersistedJourneyState>;
  } catch {
    return {};
  }
}

function writeAllSessions(sessions: Record<string, PersistedJourneyState>): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DATA_FILE, JSON.stringify(sessions, null, 2), 'utf-8');
}

export function getSessionState(sessionId: string): PersistedJourneyState | null {
  const all = readAllSessions();
  return all[sessionId] ?? null;
}

export function saveSessionState(state: PersistedJourneyState): PersistedJourneyState {
  const all = readAllSessions();
  const next: PersistedJourneyState = {
    ...state,
    updatedAt: new Date().toISOString(),
  };
  all[state.sessionId] = next;
  writeAllSessions(all);
  return next;
}

export function deleteSessionState(sessionId: string): void {
  const all = readAllSessions();
  if (sessionId in all) {
    delete all[sessionId];
    writeAllSessions(all);
  }
}
