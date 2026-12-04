import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import app from './app.js';
import { GEMINI_MODEL } from './geminiService.js';

const PORT = Number(process.env.PORT ?? 4000);

// Serve built React frontend when running standalone Node server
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
