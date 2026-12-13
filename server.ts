import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { requireAuth, type AuthRequest } from './src/middleware/auth.ts';
import {
  approveGovernanceLogForUser,
  getWorkspaceForUser,
  insertGovernanceLogForUser,
  updateThemeForUser,
  upsertTwinConfigForUser,
} from './src/db/queries.ts';
import type {
  AutonomyLevel,
  GovernanceLogEntry,
  ScenarioId,
  SimulationParams,
  StatusTone,
} from './src/types/kora.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_SCENARIOS = new Set<ScenarioId>(['conservative', 'growth', 'stress', 'custom']);
const VALID_AUTONOMY = new Set<AutonomyLevel>(['L1', 'L2', 'L3']);
const VALID_STATUSES = new Set<GovernanceLogEntry['status']>([
  'APPROVED',
  'PENDING_SIGN_OFF',
  'GUARDRAIL_BLOCK',
  'PAUSED',
  'ANALYSIS_ONLY',
]);
const VALID_TONES = new Set<StatusTone>(['scale', 'hold', 'risk']);

function clampNumber(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/workspace', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const workspace = await getWorkspaceForUser(uid, email);
      res.json(workspace);
    } catch (error: unknown) {
      console.error('GET /api/workspace failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to load workspace';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/workspace/theme', requireAuth, async (req: AuthRequest, res) => {
    try {
      const theme = req.body?.theme;
      if (theme !== 'light' && theme !== 'dark') {
        res.status(400).json({ error: 'Invalid theme value' });
        return;
      }
      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const result = await updateThemeForUser(uid, email, theme);
      res.json(result);
    } catch (error: unknown) {
      console.error('PUT /api/workspace/theme failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to save theme';
      res.status(500).json({ error: message });
    }
  });

  app.put('/api/workspace/config', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const activeScenarioId: ScenarioId = VALID_SCENARIOS.has(body.activeScenarioId)
        ? body.activeScenarioId
        : 'conservative';
      const autonomy: AutonomyLevel = VALID_AUTONOMY.has(body.autonomy) ? body.autonomy : 'L2';
      const emergencyPaused = Boolean(body.emergencyPaused);
      const rawParams = body.params ?? {};

      const params: SimulationParams = {
        spend: clampNumber(rawParams.spend, 20000, 45000, 35000),
        cpaShockPct: clampNumber(rawParams.cpaShockPct, -15, 30, 0),
        frequencyCap: clampNumber(rawParams.frequencyCap, 1.5, 4.0, 2.4),
        returnShockPct: clampNumber(rawParams.returnShockPct, -2, 5, 0),
      };

      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const result = await upsertTwinConfigForUser(uid, email, {
        activeScenarioId,
        params,
        autonomy,
        emergencyPaused,
      });
      res.json(result);
    } catch (error: unknown) {
      console.error('PUT /api/workspace/config failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to save configuration';
      res.status(500).json({ error: message });
    }
  });

  app.post('/api/workspace/logs', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      if (
        typeof body.id !== 'string' ||
        typeof body.timestamp !== 'string' ||
        typeof body.actor !== 'string' ||
        typeof body.action !== 'string' ||
        typeof body.scenarioLabel !== 'string' ||
        typeof body.rationale !== 'string'
      ) {
        res.status(400).json({ error: 'Invalid governance log payload' });
        return;
      }

      const autonomy: AutonomyLevel = VALID_AUTONOMY.has(body.autonomy) ? body.autonomy : 'L2';
      const status: GovernanceLogEntry['status'] = VALID_STATUSES.has(body.status)
        ? body.status
        : 'PENDING_SIGN_OFF';
      const tone: StatusTone = VALID_TONES.has(body.tone) ? body.tone : 'hold';

      const entry: GovernanceLogEntry = {
        id: body.id.slice(0, 80),
        timestamp: body.timestamp.slice(0, 40),
        actor: body.actor.slice(0, 120),
        action: body.action.slice(0, 160),
        scenarioLabel: body.scenarioLabel.slice(0, 100),
        autonomy,
        spend: clampNumber(body.spend, 0, 100000, 35000),
        status,
        tone,
        rationale: body.rationale.slice(0, 500),
      };

      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const saved = await insertGovernanceLogForUser(uid, email, entry);
      res.status(201).json(saved);
    } catch (error: unknown) {
      console.error('POST /api/workspace/logs failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to save log entry';
      res.status(500).json({ error: message });
    }
  });

  app.patch('/api/workspace/logs/:id/approve', requireAuth, async (req: AuthRequest, res) => {
    try {
      const rawId = req.params['id'];
      const clientEntryId = Array.isArray(rawId) ? rawId[0] : rawId;
      if (!clientEntryId || typeof clientEntryId !== 'string') {
        res.status(400).json({ error: 'Missing log entry ID' });
        return;
      }

      const uid = req.user!.uid;
      const email = req.user!.email ?? '';
      const updated = await approveGovernanceLogForUser(uid, email, clientEntryId);
      if (!updated) {
        res.status(404).json({ error: 'Log entry not found' });
        return;
      }
      res.json(updated);
    } catch (error: unknown) {
      console.error('PATCH /api/workspace/logs/:id/approve failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to approve log entry';
      res.status(500).json({ error: message });
    }
  });

  if (process.env['NODE_ENV'] !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env['PORT']) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Kora Pulse server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
