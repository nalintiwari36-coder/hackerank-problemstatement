import React from 'react';
import {
  AutonomyLevel,
  GovernanceLogEntry,
  SimulationOutcome,
  StatusTone,
} from '../types/kora';
import { HOLDOUT_REGIONS } from '../data/koraData';

interface DecisionReportViewProps {
  outcome: SimulationOutcome;
  autonomy: AutonomyLevel;
  emergencyPaused: boolean;
  logs: GovernanceLogEntry[];
  onApproveEntry: (id: string) => void;
  onExportCsv: () => void;
  onBackToSimulator: () => void;
}

function toneBadge(tone: StatusTone): string {
  if (tone === 'scale') return 'bg-scale-bg dark:bg-dark-scale-bg text-scale-text dark:text-dark-scale-text';
  if (tone === 'hold') return 'bg-hold-bg dark:bg-dark-hold-bg text-hold-text dark:text-dark-hold-text';
  return 'bg-risk-bg dark:bg-dark-risk-bg text-risk-text dark:text-dark-risk-text';
}

export const DecisionReportView: React.FC<DecisionReportViewProps> = ({
  outcome,
  autonomy,
  emergencyPaused,
  logs,
  onApproveEntry,
  onExportCsv,
  onBackToSimulator,
}) => {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
            Decision Report &amp; Governance Trail
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty mt-gutter-xs">
            Executive sign-off ledger, geo-holdout power design, and active digital twin recommendations.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onBackToSimulator}
            className="px-gutter-md py-gutter-sm bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            Return to Simulator
          </button>
          <button
            type="button"
            onClick={onExportCsv}
            className="px-gutter-md py-gutter-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-[4px] font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 cursor-pointer"
          >
            Download Audit CSV
          </button>
        </div>
      </section>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
          <div>
            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary block">
              ACTIVE SCENARIO SNAPSHOT
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
              {outcome.label} · Execution Level {autonomy}
            </h2>
          </div>
          <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${toneBadge(outcome.govTone)}`}>
            {emergencyPaused ? 'EMERGENCY PAUSE' : outcome.govBadge}
          </span>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md">
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Simulated Spend
            </span>
            <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.tblSpend}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Projected Revenue
            </span>
            <span className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
              {outcome.tblRev}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              Predicted CPA
            </span>
            <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.cpa}
            </span>
          </div>
          <div>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
              90d LTV Margin
            </span>
            <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {outcome.tblLtv}
            </span>
          </div>
        </div>

        <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-sm">
          {outcome.assumptions}
        </p>
      </section>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] overflow-hidden">
        <header className="px-gutter-md py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Governance &amp; Sign-Off Ledger
          </h2>
          <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {logs.length} Recorded Events
          </span>
        </header>

        <div className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
          {logs.map((entry) => (
            <div
              key={entry.id}
              className="px-gutter-md py-gutter-md flex flex-col lg:flex-row lg:items-center justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-gutter-sm">
                  <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {entry.timestamp}
                  </span>
                  <span className="text-light-outline dark:text-dark-outline" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    {entry.action}
                  </span>
                  <span className={`px-gutter-sm py-0.5 rounded-full font-label text-label-sm ${toneBadge(entry.tone)}`}>
                    {entry.status.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {entry.rationale}
                </p>
                <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {entry.actor} · {entry.scenarioLabel} · {entry.autonomy} · ${entry.spend.toLocaleString('en-US')}
                </span>
              </div>

              {entry.status === 'PENDING_SIGN_OFF' && (
                <button
                  type="button"
                  onClick={() => onApproveEntry(entry.id)}
                  className="px-gutter-md py-gutter-xs bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-[4px] font-label text-label-sm hover:bg-light-primary-container dark:hover:opacity-90 whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-center"
                >
                  Approve &amp; Sign Off
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      <section className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] overflow-hidden">
        <header className="px-gutter-md py-gutter-sm bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-between">
          <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
            Agent F · 14-Day Geo Holdout Design (MDE 4.5%)
          </h2>
          <span className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary">
            Geo Holdout Ready
          </span>
        </header>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-light-outline-variant dark:border-dark-outline-variant">
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  DMA Region
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Experiment Cell
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Baseline Orders
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Projected Lift (90% CI)
                </th>
                <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                  Power Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
              {HOLDOUT_REGIONS.map((row) => (
                <tr key={row.region}>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface">
                    {row.region}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {row.group}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                    {row.baselineOrders}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-secondary dark:text-dark-secondary text-right tabular-nums">
                    {row.projectedLift}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    {row.mdeStatus}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
