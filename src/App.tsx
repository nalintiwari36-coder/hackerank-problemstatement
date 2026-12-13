import { useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { Header } from './components/Header';
import { WhatIfSimulatorView } from './components/WhatIfSimulatorView';
import { CampaignAuditView } from './components/CampaignAuditView';
import { CreativeIntelligenceView } from './components/CreativeIntelligenceView';
import { DecisionReportView } from './components/DecisionReportView';
import {
  applyAutonomyToOutcome,
  computeCustomSimulation,
  exportAuditCsv,
  INITIAL_GOVERNANCE_LOG,
  PRESET_PARAMS,
  PRESET_SCENARIOS,
} from './data/koraData';
import { auth, authFetch, logOut, signInWithGoogle } from './lib/firebase';
import {
  AutonomyLevel,
  GovernanceLogEntry,
  NavTab,
  PresetScenarioId,
  ScenarioId,
  SimulationParams,
} from './types/kora';

const STORAGE_KEY = 'kora_pulse_twin_state_v1';
const THEME_STORAGE_KEY = 'kora_pulse_theme_v1';

interface PersistedState {
  activeScenarioId: ScenarioId;
  params: SimulationParams;
  autonomy: AutonomyLevel;
  emergencyPaused: boolean;
  logs: GovernanceLogEntry[];
}

function loadInitialTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage read failures
  }
  return 'light';
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.activeScenarioId && parsed.params && parsed.autonomy && Array.isArray(parsed.logs)) {
        return {
          activeScenarioId: parsed.activeScenarioId,
          params: parsed.params,
          autonomy: parsed.autonomy,
          emergencyPaused: Boolean(parsed.emergencyPaused),
          logs: parsed.logs,
        };
      }
    }
  } catch {
    // Ignore storage read failures
  }
  return {
    activeScenarioId: 'conservative',
    params: PRESET_PARAMS.conservative,
    autonomy: 'L2',
    emergencyPaused: false,
    logs: INITIAL_GOVERNANCE_LOG,
  };
}

function formatNowTimestamp(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

export default function App() {
  const [initial] = useState<PersistedState>(() => loadInitialState());
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadInitialTheme());
  const [activeTab, setActiveTab] = useState<NavTab>('simulator');
  const [activeScenarioId, setActiveScenarioId] = useState<ScenarioId>(initial.activeScenarioId);
  const [params, setParams] = useState<SimulationParams>(initial.params);
  const [autonomy, setAutonomy] = useState<AutonomyLevel>(initial.autonomy);
  const [emergencyPaused, setEmergencyPaused] = useState<boolean>(initial.emergencyPaused);
  const [logs, setLogs] = useState<GovernanceLogEntry[]>(initial.logs);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [lastSubmissionNote, setLastSubmissionNote] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const configSyncTimer = useRef<number | null>(null);

  // Apply light/dark root class and persist locally
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

  // Persist local fallback state
  useEffect(() => {
    try {
      const stateToSave: PersistedState = {
        activeScenarioId,
        params,
        autonomy,
        emergencyPaused,
        logs,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [activeScenarioId, params, autonomy, emergencyPaused, logs]);

  // Listen for Firebase Auth state and hydrate workspace from Cloud SQL
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setSyncError(null);
      if (!nextUser) return;

      try {
        const res = await authFetch('/api/workspace');
        if (!res.ok) {
          throw new Error('Unable to load saved workspace settings.');
        }
        const data = await res.json();
        if (data.theme === 'light' || data.theme === 'dark') {
          setTheme(data.theme);
        }
        if (data.activeScenarioId) setActiveScenarioId(data.activeScenarioId);
        if (data.params) setParams(data.params);
        if (data.autonomy) setAutonomy(data.autonomy);
        if (typeof data.emergencyPaused === 'boolean') setEmergencyPaused(data.emergencyPaused);
        if (Array.isArray(data.logs) && data.logs.length > 0) setLogs(data.logs);
      } catch (err) {
        console.error('Workspace sync failed:', err);
        setSyncError('Could not load saved workspace data. Showing local session state.');
      }
    });
    return () => unsubscribe();
  }, []);

  const scheduleConfigSync = (nextConfig: {
    activeScenarioId: ScenarioId;
    params: SimulationParams;
    autonomy: AutonomyLevel;
    emergencyPaused: boolean;
  }) => {
    if (!auth.currentUser) return;
    if (configSyncTimer.current) {
      window.clearTimeout(configSyncTimer.current);
    }
    configSyncTimer.current = window.setTimeout(async () => {
      try {
        const res = await authFetch('/api/workspace/config', {
          method: 'PUT',
          body: JSON.stringify(nextConfig),
        });
        if (!res.ok) {
          throw new Error('Failed to save configuration');
        }
        setSyncError(null);
      } catch (err) {
        console.error('Config sync failed:', err);
        setSyncError('Could not sync scenario changes. Please try again.');
      }
    }, 250);
  };

  const outcome = useMemo(() => {
    if (activeScenarioId === 'custom') {
      return computeCustomSimulation(params, autonomy, emergencyPaused);
    }
    return applyAutonomyToOutcome(PRESET_SCENARIOS[activeScenarioId], autonomy, emergencyPaused);
  }, [activeScenarioId, params, autonomy, emergencyPaused]);

  const handleToggleTheme = async () => {
    const nextTheme: 'light' | 'dark' = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    if (auth.currentUser) {
      try {
        const res = await authFetch('/api/workspace/theme', {
          method: 'PUT',
          body: JSON.stringify({ theme: nextTheme }),
        });
        if (!res.ok) {
          throw new Error('Failed to save theme preference');
        }
        setSyncError(null);
      } catch (err) {
        console.error('Theme sync failed:', err);
        setSyncError('Theme updated locally, but cloud sync failed.');
      }
    }
  };

  const handleSignIn = async () => {
    setAuthLoading(true);
    setSyncError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      console.error('Google sign-in failed:', err);
      setSyncError('Sign-in was cancelled or could not be completed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    setSyncError(null);
    try {
      await logOut();
    } catch (err) {
      console.error('Sign-out failed:', err);
      setSyncError('Could not sign out right now.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSelectPreset = (id: PresetScenarioId) => {
    const nextParams = PRESET_PARAMS[id];
    setActiveScenarioId(id);
    setParams(nextParams);
    setLastSubmissionNote(null);
    scheduleConfigSync({
      activeScenarioId: id,
      params: nextParams,
      autonomy,
      emergencyPaused,
    });
  };

  const handleUpdateParams = (next: SimulationParams) => {
    setActiveScenarioId('custom');
    setParams(next);
    setLastSubmissionNote(null);
    scheduleConfigSync({
      activeScenarioId: 'custom',
      params: next,
      autonomy,
      emergencyPaused,
    });
  };

  const handleChangeAutonomy = (level: AutonomyLevel) => {
    setAutonomy(level);
    setLastSubmissionNote(null);
    scheduleConfigSync({
      activeScenarioId,
      params,
      autonomy: level,
      emergencyPaused,
    });
  };

  const handleSubmitScenario = async () => {
    if (emergencyPaused) return;
    const isGuardrailBlocked = outcome.govTone === 'risk';
    const spendNum = Math.max(0, 45000 - outcome.reserveNum);

    const status: GovernanceLogEntry['status'] = isGuardrailBlocked
      ? 'GUARDRAIL_BLOCK'
      : autonomy === 'L1'
        ? 'ANALYSIS_ONLY'
        : autonomy === 'L3'
          ? 'APPROVED'
          : 'PENDING_SIGN_OFF';

    const actionText = isGuardrailBlocked
      ? 'Blocked Scenario Exceeding Risk Guardrails'
      : autonomy === 'L1'
        ? 'Recorded L1 Twin Analysis Snapshot'
        : autonomy === 'L3'
          ? 'Queued L3 Bounded Auto-Execution'
          : 'Submitted Scenario for L2 Human Approval';

    const newEntry: GovernanceLogEntry = {
      id: `gov-${Date.now()}`,
      timestamp: formatNowTimestamp(),
      actor: autonomy === 'L2' ? 'Operator + Agent G' : 'Agent G · Governance Gate',
      action: actionText,
      scenarioLabel: outcome.label,
      autonomy,
      spend: spendNum,
      status,
      tone: isGuardrailBlocked ? 'risk' : autonomy === 'L2' ? 'hold' : 'scale',
      rationale: `${outcome.tblRev} projected revenue (${outcome.cpa} CPA, ${outcome.ret} return rate). ${outcome.agG}.`,
    };

    setLogs((prev) => [newEntry, ...prev]);
    setLastSubmissionNote(
      isGuardrailBlocked
        ? 'Guardrail alert logged — unbounded scale blocked.'
        : autonomy === 'L2'
          ? `Submitted ${outcome.label} for human sign-off.`
          : `${actionText} for ${outcome.label}.`
    );

    if (auth.currentUser) {
      try {
        const res = await authFetch('/api/workspace/logs', {
          method: 'POST',
          body: JSON.stringify(newEntry),
        });
        if (!res.ok) throw new Error('Failed to record entry');
        setSyncError(null);
      } catch (err) {
        console.error('Log insert failed:', err);
        setSyncError('Decision recorded locally, but saving to your account failed.');
      }
    }
  };

  const handleToggleEmergencyPause = async () => {
    const nextPaused = !emergencyPaused;
    setEmergencyPaused(nextPaused);
    const spendNum = Math.max(0, 45000 - outcome.reserveNum);
    const entry: GovernanceLogEntry = {
      id: `gov-${Date.now()}`,
      timestamp: formatNowTimestamp(),
      actor: 'Human Operator Override',
      action: nextPaused ? 'Triggered Emergency Execution Pause' : 'Resumed Autonomous Pacing Engine',
      scenarioLabel: outcome.label,
      autonomy,
      spend: spendNum,
      status: nextPaused ? 'PAUSED' : 'APPROVED',
      tone: nextPaused ? 'risk' : 'scale',
      rationale: nextPaused
        ? 'Manual Emergency Pause engaged from Governance Gate; all live budget releases halted.'
        : 'Manual Emergency Pause cleared; Governance Gate restored to normal guardrail checks.',
    };
    setLogs((prev) => [entry, ...prev]);
    setLastSubmissionNote(
      nextPaused ? 'Emergency Pause engaged and logged.' : 'Execution engine resumed.'
    );

    scheduleConfigSync({
      activeScenarioId,
      params,
      autonomy,
      emergencyPaused: nextPaused,
    });

    if (auth.currentUser) {
      try {
        const res = await authFetch('/api/workspace/logs', {
          method: 'POST',
          body: JSON.stringify(entry),
        });
        if (!res.ok) throw new Error('Failed to save override event');
        setSyncError(null);
      } catch (err) {
        console.error('Pause log failed:', err);
        setSyncError('Pause state updated locally, but cloud sync failed.');
      }
    }
  };

  const handleApproveLogEntry = async (id: string) => {
    setLogs((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              status: 'APPROVED',
              tone: 'scale',
              actor: entry.actor.includes('Signed Off') ? entry.actor : `${entry.actor} · Signed Off`,
            }
          : entry
      )
    );

    if (auth.currentUser) {
      try {
        const res = await authFetch(`/api/workspace/logs/${encodeURIComponent(id)}/approve`, {
          method: 'PATCH',
        });
        if (!res.ok) throw new Error('Failed to approve entry');
        setSyncError(null);
      } catch (err) {
        console.error('Log approval failed:', err);
        setSyncError('Approval updated locally, but cloud sync failed.');
      }
    }
  };

  const handleExportCsv = () => {
    exportAuditCsv(outcome, autonomy, emergencyPaused, logs);
    setExportSuccess(true);
    window.setTimeout(() => setExportSuccess(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface transition-colors duration-state-change">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        onExportCsv={handleExportCsv}
        exportSuccess={exportSuccess}
        emergencyPaused={emergencyPaused}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        user={user}
        authLoading={authLoading}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <main className="max-w-[1280px] w-full mx-auto px-gutter-md lg:px-gutter-lg py-gutter-lg flex flex-col gap-gutter-lg flex-1">
        {syncError && (
          <div
            role="alert"
            className="bg-risk-bg dark:bg-dark-risk-bg border border-light-error dark:border-dark-error rounded-[4px] px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-md"
          >
            <span className="font-body text-body-sm text-risk-text dark:text-dark-risk-text">{syncError}</span>
            <button
              type="button"
              onClick={() => setSyncError(null)}
              className="font-label text-label-sm text-risk-text dark:text-dark-risk-text underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {activeTab === 'simulator' && (
          <WhatIfSimulatorView
            activeScenarioId={activeScenarioId}
            params={params}
            outcome={outcome}
            autonomy={autonomy}
            emergencyPaused={emergencyPaused}
            lastSubmissionNote={lastSubmissionNote}
            onSelectPreset={handleSelectPreset}
            onUpdateParams={handleUpdateParams}
            onChangeAutonomy={handleChangeAutonomy}
            onSubmitScenario={handleSubmitScenario}
            onToggleEmergencyPause={handleToggleEmergencyPause}
            onNavigateReport={() => setActiveTab('report')}
          />
        )}

        {activeTab === 'audit' && (
          <CampaignAuditView
            onSendToSimulator={(preset) => {
              handleSelectPreset(preset);
              setActiveTab('simulator');
            }}
          />
        )}

        {activeTab === 'creative' && (
          <CreativeIntelligenceView
            onTestGrowthScenario={() => {
              handleSelectPreset('growth');
              setActiveTab('simulator');
            }}
          />
        )}

        {activeTab === 'report' && (
          <DecisionReportView
            outcome={outcome}
            autonomy={autonomy}
            emergencyPaused={emergencyPaused}
            logs={logs}
            onApproveEntry={handleApproveLogEntry}
            onExportCsv={handleExportCsv}
            onBackToSimulator={() => setActiveTab('simulator')}
          />
        )}
      </main>
    </div>
  );
}
