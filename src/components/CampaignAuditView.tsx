import React, { useMemo, useState } from 'react';
import { AuditRecommendation, ChannelAuditItem, StatusTone } from '../types/kora';
import { BASELINE_METRICS, CHANNEL_AUDIT_ROWS } from '../data/koraData';

interface CampaignAuditViewProps {
  onSendToSimulator: (preset: 'conservative' | 'growth' | 'stress') => void;
}

type FilterOption = 'ALL' | AuditRecommendation;

function toneBadge(tone: StatusTone): string {
  if (tone === 'scale') return 'bg-scale-bg dark:bg-dark-scale-bg text-scale-text dark:text-dark-scale-text';
  if (tone === 'hold') return 'bg-hold-bg dark:bg-dark-hold-bg text-hold-text dark:text-dark-hold-text';
  return 'bg-risk-bg dark:bg-dark-risk-bg text-risk-text dark:text-dark-risk-text';
}

export const CampaignAuditView: React.FC<CampaignAuditViewProps> = ({ onSendToSimulator }) => {
  const [filter, setFilter] = useState<FilterOption>('ALL');
  const [search, setSearch] = useState('');
  const [selectedRowId, setSelectedRowId] = useState<string>(CHANNEL_AUDIT_ROWS[0].id);

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHANNEL_AUDIT_ROWS.filter((row) => {
      const matchesFilter = filter === 'ALL' || row.recommendation === filter;
      const matchesQuery =
        !q ||
        row.channel.toLowerCase().includes(q) ||
        row.adSet.toLowerCase().includes(q) ||
        row.code.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, search]);

  const selectedRow: ChannelAuditItem | undefined =
    filteredRows.find((r) => r.id === selectedRowId) ?? filteredRows[0];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
            30-Day Channel &amp; Attribution Audit
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty mt-gutter-xs">
            Fulfilled-order reconciliation for Kora Botanics — Q4 Hydration Serum across active acquisition ad sets.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onSendToSimulator('growth')}
          className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-sm bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-[4px] font-label text-label-lg hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer self-start lg:self-auto"
        >
          <span>Model Reserve Release in Simulator</span>
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_forward
          </span>
        </button>
      </section>

      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Audited 30d Spend
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              ${BASELINE_METRICS.spend.toLocaleString('en-US')}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Monthly Cap: $45,000 ($10k Reserve)
            </p>
          </div>
        </article>
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Fulfilled Revenue
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-secondary dark:text-dark-secondary tabular-nums">
              ${BASELINE_METRICS.revenue.toLocaleString('en-US')}
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              1,136 Net Fulfilled Orders
            </p>
          </div>
        </article>
        <article className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Blended Fulfilled ROAS
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {BASELINE_METRICS.roas.toFixed(2)}x
            </p>
            <p className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              Blended CPA: ${BASELINE_METRICS.cpa.toFixed(2)}
            </p>
          </div>
        </article>
        <article className="bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-md flex flex-col justify-between gap-gutter-xs">
          <span className="font-label text-label-lg text-light-on-surface-variant dark:text-dark-on-surface-variant">
            7-Day Return Rate
          </span>
          <div>
            <p className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {BASELINE_METRICS.returnRate.toFixed(1)}%
            </p>
            <p className="font-mono text-mono-sm text-light-secondary dark:text-dark-secondary tabular-nums">
              Guardrail &lt;= 8.0% · 1 Flagged (AD-108)
            </p>
          </div>
        </article>
      </section>

      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter ad sets by verdict">
          {(['ALL', 'SCALE', 'HOLD', 'TRIM', 'EXCLUDE'] as FilterOption[]).map((opt) => {
            const active = filter === opt;
            return (
              <button
                key={opt}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(opt)}
                className={
                  active
                    ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-primary dark:border-dark-primary font-label text-label-sm whitespace-nowrap cursor-pointer'
                    : 'px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-sm whitespace-nowrap cursor-pointer'
                }
              >
                {opt === 'ALL' ? 'All Ad Sets (6)' : opt}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <span
            className="material-symbols-outlined text-title-md text-light-on-surface-variant dark:text-dark-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          >
            search
          </span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter channel or code (e.g. CR-104)"
            aria-label="Filter channel or ad set"
            className="w-full pl-9 pr-3 py-gutter-xs bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] font-body text-body-sm text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
          />
        </div>
      </section>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <div className="lg:col-span-8 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Channel / Ad Set
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Spend
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    CPA
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    ROAS
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    7d Return
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Freq
                  </th>
                  <th className="px-gutter-md py-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-right">
                    Verdict
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant dark:divide-dark-outline-variant">
                {filteredRows.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-gutter-md py-gutter-xl text-center">
                      <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        No ad sets match the current filter criteria.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setFilter('ALL');
                          setSearch('');
                        }}
                        className="mt-gutter-sm px-gutter-md py-gutter-xs border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] font-label text-label-sm text-light-primary dark:text-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
                      >
                        Clear Filters
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredRows.map((row) => {
                    const isSelected = selectedRow?.id === row.id;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => setSelectedRowId(row.id)}
                        className={
                          isSelected
                            ? 'bg-light-surface-container-low dark:bg-dark-surface-container cursor-pointer'
                            : 'hover:bg-light-surface-container-low/60 dark:hover:bg-dark-surface-container-low cursor-pointer transition-colors duration-state-change'
                        }
                      >
                        <td className="px-gutter-md py-gutter-sm">
                          <div className="font-body text-body-md font-medium text-light-on-surface dark:text-dark-on-surface">
                            {row.channel} ·{' '}
                            <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary">
                              {row.code}
                            </span>
                          </div>
                          <div className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                            {row.adSet}
                          </div>
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                          ${row.spend.toLocaleString('en-US')}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                          ${row.cpa.toFixed(2)}
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface text-right tabular-nums">
                          {row.roas.toFixed(2)}x
                        </td>
                        <td
                          className={`px-gutter-md py-gutter-sm font-mono text-mono-md text-right tabular-nums ${
                            row.returnRate >= 7.0
                              ? 'text-risk-text dark:text-dark-risk-text font-semibold'
                              : 'text-light-on-surface dark:text-dark-on-surface'
                          }`}
                        >
                          {row.returnRate.toFixed(1)}%
                        </td>
                        <td className="px-gutter-md py-gutter-sm font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-right tabular-nums">
                          {row.weeklyFreq.toFixed(1)}x
                        </td>
                        <td className="px-gutter-md py-gutter-sm text-right">
                          <span
                            className={`inline-block px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${toneBadge(row.tone)}`}
                          >
                            {row.recommendation}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        <aside className="lg:col-span-4 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] p-gutter-lg flex flex-col gap-gutter-md">
          {selectedRow ? (
            <>
              <div className="flex items-start justify-between gap-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant pb-gutter-sm">
                <div>
                  <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary block">
                    {selectedRow.channel} · {selectedRow.code}
                  </span>
                  <h2 className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface">
                    {selectedRow.adSet}
                  </h2>
                </div>
                <span
                  className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${toneBadge(selectedRow.tone)}`}
                >
                  {selectedRow.recommendation}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-gutter-sm">
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-[4px] p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    Fulfilled Orders
                  </span>
                  <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {selectedRow.orders}
                  </span>
                </div>
                <div className="bg-light-surface-container-low dark:bg-dark-surface-container-low rounded-[4px] p-gutter-sm border border-light-outline-variant dark:border-dark-outline-variant">
                  <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                    Attr. Confidence
                  </span>
                  <span className="font-mono text-mono-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    {selectedRow.attributionConf}%
                  </span>
                </div>
              </div>

              <div>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface mb-gutter-xs">
                  Agent Audit Finding
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                  {selectedRow.diagnostic}
                </p>
              </div>

              <button
                type="button"
                onClick={() =>
                  onSendToSimulator(
                    selectedRow.recommendation === 'SCALE'
                      ? 'growth'
                      : selectedRow.recommendation === 'TRIM'
                        ? 'stress'
                        : 'conservative'
                  )
                }
                className="w-full py-gutter-sm px-gutter-md bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] font-label text-label-lg hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high transition-colors duration-state-change cursor-pointer"
              >
                Open Matching Twin Scenario
              </button>
            </>
          ) : (
            <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Select an ad set row to inspect Agent C &amp; Agent D diagnostic findings.
            </p>
          )}
        </aside>
      </section>
    </div>
  );
};
