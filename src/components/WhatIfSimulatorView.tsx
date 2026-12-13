import React, { useMemo, useState } from 'react';
import {
  AutonomyLevel,
  PresetScenarioId,
  ScenarioId,
  SimulationOutcome,
  SimulationParams,
  StatusTone,
} from '../types/kora';
import { BASELINE_METRICS, BUDGET_CAP, computeCustomSimulation } from '../data/koraData';

interface WhatIfSimulatorViewProps {
  activeScenarioId: ScenarioId;
  params: SimulationParams;
  outcome: SimulationOutcome;
  autonomy: AutonomyLevel;
  emergencyPaused: boolean;
  lastSubmissionNote: string | null;
  onSelectPreset: (id: PresetScenarioId) => void;
  onUpdateParams: (next: SimulationParams) => void;
  onChangeAutonomy: (level: AutonomyLevel) => void;
  onSubmitScenario: () => void;
  onToggleEmergencyPause: () => void;
  onNavigateReport: () => void;
}

function toneBadgeClasses(tone: StatusTone): string {
  if (tone === 'scale') {
    return 'bg-scale-bg dark:bg-dark-scale-bg text-scale-text dark:text-dark-scale-text';
  }
  if (tone === 'hold') {
    return 'bg-hold-bg dark:bg-dark-hold-bg text-hold-text dark:text-dark-hold-text';
  }
  return 'bg-risk-bg dark:bg-dark-risk-bg text-risk-text dark:text-dark-risk-text';
}

function toneTextClasses(tone: StatusTone): string {
  if (tone === 'scale') return 'text-light-secondary dark:text-dark-secondary';
  if (tone === 'hold') return 'text-hold-text dark:text-dark-hold-text';
  return 'text-risk-text dark:text-dark-risk-text';
}

const PRESETS: { id: PresetScenarioId; label: string }[] = [
  { id: 'conservative', label: 'Conservative ($35k)' },
  { id: 'growth', label: 'Evidence Growth ($39k)' },
  { id: 'stress', label: 'Stress: +15% CPA Shock' },
];

const AUTONOMY_LEVELS: { id: AutonomyLevel; label: string; caption: string }[] = [
  { id: 'L1', label: 'L1 · Analysis', caption: 'Read-only twin projections; no live budget queuing.' },
  { id: 'L2', label: 'L2 · Approval', caption: 'Requires human sign-off before releasing reserve funds.' },
  { id: 'L3', label: 'L3 · Bounded', caption: 'Auto-executes up to $4k shift inside 8.0% return guardrail.' },
];

export const WhatIfSimulatorView: React.FC<WhatIfSimulatorViewProps> = ({
  activeScenarioId,
  params,
  outcome,
  autonomy,
  emergencyPaused,
  lastSubmissionNote,
  onSelectPreset,
  onUpdateParams,
  onChangeAutonomy,
  onSubmitScenario,
  onToggleEmergencyPause,
  onNavigateReport,
}) => {
  const [showCustomSliders, setShowCustomSliders] = useState(false);
  const [confirmPauseOpen, setConfirmPauseOpen] = useState(false);

  const curveData = useMemo(() => {
    const spendSteps = [25000, 29000, 32500, 35000, 39000, 42000, 45000];
    return spendSteps.map((spendVal) => {
      const sim = computeCustomSimulation(
        { ...params, spend: spendVal },
        autonomy,
        emergencyPaused
      );
      const rev = BASELINE_METRICS.revenue + sim.tblRevDeltaNum;
      const bandRatio =
        0.075 + Math.abs(params.cpaShockPct) * 0.002 + Math.max(0, spendVal - 35000) / 140000;
      return {
        spend: spendVal,
        rev,
        revLow: Math.round(rev * (1 - bandRatio)),
        revHigh: Math.round(rev * (1 + bandRatio * 0.9)),
      };
    });
  }, [params, autonomy, emergencyPaused]);

  const svgWidth = 580;
  const svgHeight = 164;
  const padL = 52;
  const padR = 18;
  const padT = 18;
  const padB = 28;
  const plotW = svgWidth - padL - padR;
  const plotH = svgHeight - padT - padB;

  const minSpend = 25000;
  const maxSpend = 45000;
  const minRev = 55000;
  const maxRev = 140000;

  const xForSpend = (s: number) => padL + ((s - minSpend) / (maxSpend - minSpend)) * plotW;
  const yForRev = (r: number) =>
    padT + plotH - ((Math.max(minRev, Math.min(maxRev, r)) - minRev) / (maxRev - minRev)) * plotH;

  const meanPath = curveData
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xForSpend(pt.spend).toFixed(1)} ${yForRev(pt.rev).toFixed(1)}`)
    .join(' ');

  const ciAreaPath = [
    ...curveData.map(
      (pt, i) => `${i === 0 ? 'M' : 'L'} ${xForSpend(pt.spend).toFixed(1)} ${yForRev(pt.revHigh).toFixed(1)}`
    ),
    ...[...curveData]
      .reverse()
      .map((pt) => `L ${xForSpend(pt.spend).toFixed(1)} ${yForRev(pt.revLow).toFixed(1)}`),
    'Z',
  ].join(' ');

  const currentSpend = Math.max(minSpend, Math.min(maxSpend, params.spend));
  const currentRev = BASELINE_METRICS.revenue + outcome.tblRevDeltaNum;
  const currentX = xForSpend(currentSpend);
  const currentY = yForRev(currentRev);
  const baselineX = xForSpend(BASELINE_METRICS.spend);
  const baselineY = yForRev(BASELINE_METRICS.revenue);

  const selectedAutonomyMeta = AUTONOMY_LEVELS.find((a) => a.id === autonomy) ?? AUTONOMY_LEVELS[1];

  const primaryCtaLabel = emergencyPaused
    ? 'Execution Paused — Resume First'
    : autonomy === 'L1'
      ? 'Log Analysis Snapshot'
      : autonomy === 'L3'
        ? 'Queue Bounded Auto-Rollout'
        : 'Submit Scenario for Approval';

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Hypothetical Simulation Banner */}
      <div className="bg-hold-bg dark:bg-dark-hold-bg border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-md text-hold-text dark:text-dark-hold-text" aria-hidden="true">
            science
          </span>
          <span className="font-label text-label-lg text-hold-text dark:text-dark-hold-text">
            HYPOTHETICAL DIGITAL TWIN
          </span>
          <span className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
            Simulated intervals only — live campaigns are never modified by this engine.
          </span>
        </div>
        <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          90d Backtest MAPE: 6.4%
        </span>
      </div>

      {/* Emergency Pause Active Notice */}
      {emergencyPaused && (
        <div className="bg-risk-bg dark:bg-dark-risk-bg border border-light-error dark:border-dark-error rounded-[4px] px-gutter-md py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-md text-risk-text dark:text-dark-risk-text" aria-hidden="true">
              pause_circle
            </span>
            <span className="font-label text-label-lg text-risk-text dark:text-dark-risk-text">
              EMERGENCY PAUSE ACTIVE
            </span>
            <span className="font-body text-body-sm text-risk-text dark:text-dark-risk-text">
              All autonomous pacing adjustments and reserve releases are frozen until manually resumed.
            </span>
          </div>
          <button
            type="button"
            onClick={onToggleEmergencyPause}
            className="px-gutter-md py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-risk-text dark:text-dark-risk-text border border-light-error dark:border-dark-error rounded-[4px] font-label text-label-sm hover:bg-light-error hover:text-light-on-error dark:hover:bg-dark-error dark:hover:text-dark-on-error transition-colors duration-state-change cursor-pointer"
          >
            Resume Execution
          </button>
        </div>
      )}

      {/* Header & Scenario Selector */}
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md lg:gap-gutter-lg">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
            What-If Simulator &amp; Predictive Twin
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty mt-gutter-xs">
            Test budget shifts, market pauses, and CPA shocks with 90% prediction intervals and Governance Agent validation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm" role="group" aria-label="Simulation scenarios">
          {PRESETS.map((preset) => {
            const selected = activeScenarioId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onSelectPreset(preset.id)}
                className={
                  selected
                    ? 'px-gutter-md py-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-full border border-light-primary dark:border-dark-primary font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                    : 'px-gutter-md py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                }
              >
                {preset.label}
              </button>
            );
          })}
          <button
            type="button"
            aria-expanded={showCustomSliders}
            onClick={() => setShowCustomSliders((prev) => !prev)}
            className={
              activeScenarioId === 'custom' || showCustomSliders
                ? 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary rounded-full border border-light-primary dark:border-dark-primary font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                : 'inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant rounded-full border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-lg transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
            }
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              tune
            </span>
            <span>{activeScenarioId === 'custom' ? outcome.label : 'Tune Variables'}</span>
          </button>
        </div>
      </section>

      {/* Expandable Custom Parameter Calibration Drawer */}
      {showCustomSliders && (
        <section
          aria-label="Custom simulation variables"
          className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col gap-gutter-md"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
            <div>
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Causal MMM Variable Calibration
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Adjust spend pacing, auction inflation, Reels frequency cap, and 7-day return sensitivity.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectPreset('conservative')}
              className="px-gutter-sm py-gutter-xs text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-sm cursor-pointer"
            >
              Reset to Baseline ($35k)
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  SIMULATED SPEND
                </span>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  ${params.spend.toLocaleString('en-US')}
                </span>
              </div>
              <input
                type="range"
                min={25000}
                max={BUDGET_CAP}
                step={500}
                value={params.spend}
                onChange={(e) => onUpdateParams({ ...params, spend: Number(e.target.value) })}
                className="accent-light-primary dark:accent-dark-primary w-full cursor-pointer"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Range: $25,000 – $45,000 cap
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  CPM / CPA SHOCK
                </span>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {params.cpaShockPct >= 0 ? '+' : ''}
                  {params.cpaShockPct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={-10}
                max={25}
                step={0.5}
                value={params.cpaShockPct}
                onChange={(e) => onUpdateParams({ ...params, cpaShockPct: Number(e.target.value) })}
                className="accent-light-primary dark:accent-dark-primary w-full cursor-pointer"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Range: -10.0% to +25.0%
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  REELS FREQ CAP
                </span>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {params.frequencyCap.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min={1.8}
                max={3.5}
                step={0.1}
                value={params.frequencyCap}
                onChange={(e) => onUpdateParams({ ...params, frequencyCap: Number(e.target.value) })}
                className="accent-light-primary dark:accent-dark-primary w-full cursor-pointer"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Fatigue inflection: 2.6x/wk
              </span>
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  RETURN RATE SHIFT
                </span>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                  {params.returnShockPct >= 0 ? '+' : ''}
                  {params.returnShockPct.toFixed(1)}%
                </span>
              </div>
              <input
                type="range"
                min={-1.5}
                max={3.5}
                step={0.1}
                value={params.returnShockPct}
                onChange={(e) => onUpdateParams({ ...params, returnShockPct: Number(e.target.value) })}
                className="accent-light-primary dark:accent-dark-primary w-full cursor-pointer"
              />
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Guardrail ceiling: 8.0%
              </span>
            </label>
          </div>
        </section>
      )}

      {/* 4-Card Predictive Interval Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Predicted CPA (90% CI)
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.cpa}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {outcome.cpaCi}
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Expected Fulfilled Orders
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
              {outcome.orders}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {outcome.ordersCi}
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Projected Return Rate
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.ret}
            </p>
            <p className={`font-mono text-mono-sm tabular-nums ${toneTextClasses(outcome.retTone)}`}>
              {outcome.retCi}
            </p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Unallocated Reserve
            </span>
            <span
              className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap ${toneBadgeClasses(outcome.confTone)}`}
            >
              {outcome.confBadge}
            </span>
          </div>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.reserve}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {outcome.spendNote}
            </p>
          </div>
        </article>
      </section>

      {/* Main Grid: Baseline vs Proposed Comparison (7 cols) + Multi-Agent Governance & Autonomy Gate (5 cols) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-7 flex flex-col gap-gutter-md">
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] overflow-hidden">
            <header className="px-gutter-md py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
              <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                Baseline vs. Simulated Outcome
              </h2>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Causal MMM + Backtest
              </span>
            </header>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      Metric
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                      Current Baseline
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                      Simulated Scenario
                    </th>
                    <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                      Delta
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      Simulated Ad Spend
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                      $35,000
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                      {outcome.tblSpend}
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                      {outcome.tblSpendD}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      Projected Revenue
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                      $104,512
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                      {outcome.tblRev}
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-sm font-mono text-mono-sm text-right tabular-nums ${
                        outcome.tblRevDeltaNum < 0
                          ? 'text-risk-text dark:text-dark-risk-text'
                          : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                    >
                      {outcome.tblRevD}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      Blended ROAS (Fulfilled)
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                      2.99x
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                      {outcome.tblRoas}
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-sm font-mono text-mono-sm text-right tabular-nums ${
                        outcome.tblRoasDeltaNum < -0.15
                          ? 'text-risk-text dark:text-dark-risk-text'
                          : outcome.tblRoasDeltaNum > 0
                            ? 'text-light-secondary dark:text-dark-secondary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {outcome.tblRoasD}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                      LTV-Adjusted 90d Margin
                    </td>
                    <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                      +$28,400
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-sm font-mono text-mono-md text-right tabular-nums ${
                        outcome.tblLtvDeltaNum < 0
                          ? 'text-risk-text dark:text-dark-risk-text'
                          : 'text-light-secondary dark:text-dark-secondary'
                      }`}
                    >
                      {outcome.tblLtv}
                    </td>
                    <td
                      className={`px-gutter-md py-gutter-sm font-mono text-mono-sm text-right tabular-nums ${
                        outcome.tblLtvDeltaNum < 0
                          ? 'text-risk-text dark:text-dark-risk-text'
                          : outcome.tblLtvDeltaNum > 0
                            ? 'text-light-secondary dark:text-dark-secondary'
                            : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
                      }`}
                    >
                      {outcome.tblLtvD}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Required Assumptions & Model Limitations */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col gap-gutter-xs">
            <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Required Assumptions &amp; Limitations
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {outcome.assumptions}
            </p>
          </div>

          {/* Causal MMM Diminishing Returns & 90% CI Band Chart */}
          <div className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  Spend Response Curve (90% Prediction Interval)
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Fulfilled revenue saturation from $25k to $45k budget cap
                </p>
              </div>
              <div className="flex items-center gap-gutter-md font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-light-primary dark:bg-dark-primary inline-block" />
                  Active Scenario
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-[2px] bg-light-secondary/25 dark:bg-dark-secondary/30 border border-light-secondary dark:border-dark-secondary inline-block" />
                  90% CI Band
                </span>
              </div>
            </div>

            <div className="w-full overflow-x-auto">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="w-full h-auto min-w-[440px]"
                role="img"
                aria-label="Causal MMM spend response curve with 90 percent prediction interval"
              >
                {[60000, 80000, 100000, 120000].map((tick) => {
                  const y = yForRev(tick);
                  return (
                    <g key={tick}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgWidth - padR}
                        y2={y}
                        className="stroke-light-surface-container dark:stroke-dark-surface-container-high"
                        strokeWidth="1"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                      >
                        ${tick / 1000}k
                      </text>
                    </g>
                  );
                })}

                {[25000, 30000, 35000, 39000, 45000].map((sp) => {
                  const x = xForSpend(sp);
                  return (
                    <text
                      key={sp}
                      x={x}
                      y={svgHeight - 8}
                      textAnchor="middle"
                      className="fill-light-on-surface-variant dark:fill-dark-on-surface-variant font-mono text-[10px]"
                    >
                      ${sp / 1000}k
                    </text>
                  );
                })}

                <path d={ciAreaPath} className="fill-light-secondary/15 dark:fill-dark-secondary/20" />
                <path d={meanPath} fill="none" className="stroke-light-secondary dark:stroke-dark-secondary" strokeWidth="2" />

                <circle
                  cx={baselineX}
                  cy={baselineY}
                  r="3.5"
                  className="fill-light-surface-container-lowest dark:fill-dark-surface-container-lowest stroke-light-outline dark:stroke-dark-outline"
                  strokeWidth="1.5"
                />

                <line
                  x1={currentX}
                  y1={padT}
                  x2={currentX}
                  y2={padT + plotH}
                  className="stroke-light-primary dark:stroke-dark-primary"
                  strokeDasharray="3 3"
                  strokeWidth="1.25"
                />
                <circle
                  cx={currentX}
                  cy={currentY}
                  r="5"
                  className="fill-light-primary dark:fill-dark-primary stroke-light-surface-container-lowest dark:stroke-dark-surface-container-lowest"
                  strokeWidth="1.5"
                />
                <text
                  x={Math.min(svgWidth - 90, Math.max(padL + 10, currentX + 8))}
                  y={Math.max(padT + 12, currentY - 8)}
                  className="fill-light-primary dark:fill-dark-primary font-mono text-[10px] font-semibold"
                >
                  {outcome.tblRev}
                </text>
              </svg>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Multi-Agent Governance Gate & Autonomy Level */}
        <aside className="lg:col-span-5 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-lg flex flex-col gap-gutter-md">
          <header className="flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
            <div>
              <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary block">
                MULTI-AGENT ORCHESTRATION
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                Governance &amp; Autonomy Gate
              </h2>
            </div>
            <span
              className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 ${toneBadgeClasses(outcome.govTone)}`}
            >
              {outcome.govBadge}
            </span>
          </header>

          {/* Compact Agent Consensus List */}
          <div className="flex flex-col gap-gutter-xs font-body text-body-sm">
            <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="text-light-on-surface dark:text-dark-on-surface">Agent C · Predictive Analytics</span>
              <span className={`font-mono text-mono-sm tabular-nums ${toneTextClasses(outcome.agCTone)}`}>
                {outcome.agC}
              </span>
            </div>
            <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="text-light-on-surface dark:text-dark-on-surface">Agent D · Financial Optimization</span>
              <span className={`font-mono text-mono-sm tabular-nums ${toneTextClasses(outcome.agDTone)}`}>
                {outcome.agD}
              </span>
            </div>
            <div className="flex items-center justify-between py-gutter-xs border-b border-light-outline-variant dark:border-dark-outline-variant">
              <span className="text-light-on-surface dark:text-dark-on-surface">Agent F · Experimentation</span>
              <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {outcome.agF}
              </span>
            </div>
            <div className="flex items-center justify-between py-gutter-xs">
              <span className="font-semibold text-light-on-surface dark:text-dark-on-surface">
                Agent G · Governance Gate
              </span>
              <span className={`font-mono text-mono-sm tabular-nums ${toneTextClasses(outcome.agGTone)}`}>
                {outcome.agG}
              </span>
            </div>
          </div>

          {/* Autonomy Level Control */}
          <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              EXECUTION AUTONOMY LEVEL
            </span>
            <div className="grid grid-cols-3 gap-gutter-xs">
              {AUTONOMY_LEVELS.map((lvl) => {
                const isSelected = autonomy === lvl.id;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChangeAutonomy(lvl.id)}
                    className={
                      isSelected
                        ? 'px-gutter-xs py-gutter-xs rounded-[4px] border border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                        : 'px-gutter-xs py-gutter-xs rounded-[4px] border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high font-label text-label-sm transition-colors duration-state-change whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary'
                    }
                  >
                    {lvl.label}
                  </button>
                );
              })}
            </div>
            <p className="font-body text-[12px] leading-[16px] text-light-on-surface-variant dark:text-dark-on-surface-variant pt-1">
              {selectedAutonomyMeta.caption}
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-gutter-sm pt-gutter-xs">
            <button
              type="button"
              disabled={emergencyPaused}
              onClick={onSubmitScenario}
              className="flex-1 py-gutter-sm px-gutter-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-[4px] font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-state-change cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={() => {
                if (emergencyPaused) {
                  onToggleEmergencyPause();
                  setConfirmPauseOpen(false);
                } else {
                  setConfirmPauseOpen((prev) => !prev);
                }
              }}
              className={
                emergencyPaused
                  ? 'py-gutter-sm px-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-risk-text dark:text-dark-risk-text border border-light-error dark:border-dark-error rounded-[4px] font-label text-label-lg hover:bg-risk-bg dark:hover:bg-dark-risk-bg transition-colors duration-state-change whitespace-nowrap cursor-pointer'
                  : 'py-gutter-sm px-gutter-md bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error rounded-[4px] font-label text-label-lg hover:opacity-90 transition-colors duration-state-change whitespace-nowrap cursor-pointer'
              }
            >
              {emergencyPaused ? 'Resume' : 'Emergency Pause'}
            </button>
          </div>

          {/* Inline Emergency Pause Confirmation */}
          {confirmPauseOpen && !emergencyPaused && (
            <div className="bg-risk-bg dark:bg-dark-risk-bg border border-light-error dark:border-dark-error rounded-[4px] p-gutter-sm flex flex-col gap-gutter-xs">
              <p className="font-body text-body-sm text-risk-text dark:text-dark-risk-text font-medium">
                Confirm Emergency Pause? This halts L2/L3 pacing changes and logs an override event.
              </p>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => {
                    onToggleEmergencyPause();
                    setConfirmPauseOpen(false);
                  }}
                  className="px-gutter-sm py-gutter-xs bg-light-error dark:bg-dark-error text-light-on-error dark:text-dark-on-error rounded-[4px] font-label text-label-sm cursor-pointer"
                >
                  Confirm Halt
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmPauseOpen(false)}
                  className="px-gutter-sm py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] font-label text-label-sm cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Submission Confirmation Notice */}
          {lastSubmissionNote && (
            <div className="bg-scale-bg dark:bg-dark-scale-bg border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-sm flex items-center justify-between gap-gutter-sm">
              <span className="font-body text-body-sm text-scale-text dark:text-dark-scale-text">
                {lastSubmissionNote}
              </span>
              <button
                type="button"
                onClick={onNavigateReport}
                className="font-label text-label-sm text-light-primary dark:text-dark-primary underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Decision Report
              </button>
            </div>
          )}
        </aside>
      </section>
    </div>
  );
};
