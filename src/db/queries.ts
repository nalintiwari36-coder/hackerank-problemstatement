import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { governanceLogs, twinConfigs, users } from './schema.ts';
import type {
  AutonomyLevel,
  GovernanceLogEntry,
  ScenarioId,
  SimulationParams,
  StatusTone,
} from '../types/kora.ts';
import { INITIAL_GOVERNANCE_LOG, PRESET_PARAMS } from '../data/koraData.ts';

export interface WorkspaceSnapshot {
  theme: 'light' | 'dark';
  activeScenarioId: ScenarioId;
  params: SimulationParams;
  autonomy: AutonomyLevel;
  emergencyPaused: boolean;
  logs: GovernanceLogEntry[];
}

export async function getOrCreateUser(uid: string, email: string) {
  try {
    const result = await db
      .insert(users)
      .values({ uid, email })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email },
      })
      .returning();
    return result[0];
  } catch (error) {
    console.error('Database user upsert failed:', error);
    throw new Error('Database query failed. Please try again later.', { cause: error });
  }
}

export async function getWorkspaceForUser(uid: string, email: string): Promise<WorkspaceSnapshot> {
  try {
    const user = await getOrCreateUser(uid, email);

    let configRows = await db
      .select()
      .from(twinConfigs)
      .where(eq(twinConfigs.userId, user.id));

    if (configRows.length === 0) {
      const inserted = await db
        .insert(twinConfigs)
        .values({
          userId: user.id,
          activeScenarioId: 'conservative',
          spend: PRESET_PARAMS.conservative.spend,
          cpaShockPct: PRESET_PARAMS.conservative.cpaShockPct,
          frequencyCap: PRESET_PARAMS.conservative.frequencyCap,
          returnShockPct: PRESET_PARAMS.conservative.returnShockPct,
          autonomy: 'L2',
          emergencyPaused: false,
        })
        .onConflictDoNothing({ target: twinConfigs.userId })
        .returning();

      if (inserted.length > 0) {
        configRows = inserted;
      } else {
        configRows = await db
          .select()
          .from(twinConfigs)
          .where(eq(twinConfigs.userId, user.id));
      }
    }

    let logRows = await db
      .select()
      .from(governanceLogs)
      .where(eq(governanceLogs.userId, user.id))
      .orderBy(desc(governanceLogs.id));

    if (logRows.length === 0) {
      await db.insert(governanceLogs).values(
        INITIAL_GOVERNANCE_LOG.map((entry) => ({
          clientEntryId: entry.id,
          userId: user.id,
          timestampLabel: entry.timestamp,
          actor: entry.actor,
          action: entry.action,
          scenarioLabel: entry.scenarioLabel,
          autonomy: entry.autonomy,
          spend: entry.spend,
          status: entry.status,
          tone: entry.tone,
          rationale: entry.rationale,
        }))
      );
      logRows = await db
        .select()
        .from(governanceLogs)
        .where(eq(governanceLogs.userId, user.id))
        .orderBy(desc(governanceLogs.id));
    }

    const cfg = configRows[0];
    const theme: 'light' | 'dark' = user.themePreference === 'dark' ? 'dark' : 'light';

    return {
      theme,
      activeScenarioId: (cfg?.activeScenarioId as ScenarioId) ?? 'conservative',
      params: {
        spend: cfg?.spend ?? PRESET_PARAMS.conservative.spend,
        cpaShockPct: cfg?.cpaShockPct ?? PRESET_PARAMS.conservative.cpaShockPct,
        frequencyCap: cfg?.frequencyCap ?? PRESET_PARAMS.conservative.frequencyCap,
        returnShockPct: cfg?.returnShockPct ?? PRESET_PARAMS.conservative.returnShockPct,
      },
      autonomy: (cfg?.autonomy as AutonomyLevel) ?? 'L2',
      emergencyPaused: Boolean(cfg?.emergencyPaused),
      logs: logRows.map((row) => ({
        id: row.clientEntryId,
        timestamp: row.timestampLabel,
        actor: row.actor,
        action: row.action,
        scenarioLabel: row.scenarioLabel,
        autonomy: row.autonomy as AutonomyLevel,
        spend: row.spend,
        status: row.status as GovernanceLogEntry['status'],
        tone: row.tone as StatusTone,
        rationale: row.rationale,
      })),
    };
  } catch (error) {
    console.error('Database workspace fetch failed:', error);
    throw new Error('Failed to load workspace data. Please try again.', { cause: error });
  }
}

export async function updateThemeForUser(uid: string, email: string, theme: 'light' | 'dark') {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .update(users)
      .set({ themePreference: theme })
      .where(eq(users.id, user.id));
    return { theme };
  } catch (error) {
    console.error('Database theme update failed:', error);
    throw new Error('Failed to save theme preference.', { cause: error });
  }
}

export async function upsertTwinConfigForUser(
  uid: string,
  email: string,
  payload: {
    activeScenarioId: ScenarioId;
    params: SimulationParams;
    autonomy: AutonomyLevel;
    emergencyPaused: boolean;
  }
) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db
      .insert(twinConfigs)
      .values({
        userId: user.id,
        activeScenarioId: payload.activeScenarioId,
        spend: Math.round(payload.params.spend),
        cpaShockPct: payload.params.cpaShockPct,
        frequencyCap: payload.params.frequencyCap,
        returnShockPct: payload.params.returnShockPct,
        autonomy: payload.autonomy,
        emergencyPaused: payload.emergencyPaused,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: twinConfigs.userId,
        set: {
          activeScenarioId: payload.activeScenarioId,
          spend: Math.round(payload.params.spend),
          cpaShockPct: payload.params.cpaShockPct,
          frequencyCap: payload.params.frequencyCap,
          returnShockPct: payload.params.returnShockPct,
          autonomy: payload.autonomy,
          emergencyPaused: payload.emergencyPaused,
          updatedAt: new Date(),
        },
      });
    return { ok: true };
  } catch (error) {
    console.error('Database config update failed:', error);
    throw new Error('Failed to save simulation configuration.', { cause: error });
  }
}

export async function insertGovernanceLogForUser(
  uid: string,
  email: string,
  entry: GovernanceLogEntry
) {
  try {
    const user = await getOrCreateUser(uid, email);
    await db.insert(governanceLogs).values({
      clientEntryId: entry.id,
      userId: user.id,
      timestampLabel: entry.timestamp,
      actor: entry.actor,
      action: entry.action,
      scenarioLabel: entry.scenarioLabel,
      autonomy: entry.autonomy,
      spend: Math.round(entry.spend),
      status: entry.status,
      tone: entry.tone,
      rationale: entry.rationale,
    });
    return entry;
  } catch (error) {
    console.error('Database log insert failed:', error);
    throw new Error('Failed to record governance log entry.', { cause: error });
  }
}

export async function approveGovernanceLogForUser(
  uid: string,
  email: string,
  clientEntryId: string
) {
  try {
    const user = await getOrCreateUser(uid, email);
    const existing = await db
      .select()
      .from(governanceLogs)
      .where(
        and(
          eq(governanceLogs.clientEntryId, clientEntryId),
          eq(governanceLogs.userId, user.id)
        )
      );

    if (existing.length === 0) {
      return null;
    }

    const row = existing[0];
    const nextActor = row.actor.includes('Signed Off') ? row.actor : `${row.actor} · Signed Off`;

    await db
      .update(governanceLogs)
      .set({
        status: 'APPROVED',
        tone: 'scale',
        actor: nextActor,
      })
      .where(
        and(
          eq(governanceLogs.id, row.id),
          eq(governanceLogs.userId, user.id)
        )
      );

    return {
      id: row.clientEntryId,
      status: 'APPROVED' as const,
      tone: 'scale' as const,
      actor: nextActor,
    };
  } catch (error) {
    console.error('Database log approval failed:', error);
    throw new Error('Failed to approve governance entry.', { cause: error });
  }
}
