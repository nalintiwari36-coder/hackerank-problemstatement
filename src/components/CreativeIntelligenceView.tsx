import React, { useState } from 'react';
import { CREATIVE_ASSETS } from '../data/koraData';
import { CreativeAssetItem, StatusTone } from '../types/kora';

interface CreativeIntelligenceViewProps {
  onTestGrowthScenario: () => void;
}

type VerdictFilter = 'ALL' | CreativeAssetItem['verdict'];

function toneBadge(tone: StatusTone): string {
  if (tone === 'scale') return 'bg-scale-bg dark:bg-dark-scale-bg text-scale-text dark:text-dark-scale-text';
  if (tone === 'hold') return 'bg-hold-bg dark:bg-dark-hold-bg text-hold-text dark:text-dark-hold-text';
  return 'bg-risk-bg dark:bg-dark-risk-bg text-risk-text dark:text-dark-risk-text';
}

export const CreativeIntelligenceView: React.FC<CreativeIntelligenceViewProps> = ({
  onTestGrowthScenario,
}) => {
  const [verdictFilter, setVerdictFilter] = useState<VerdictFilter>('ALL');

  const visibleAssets = CREATIVE_ASSETS.filter(
    (item) => verdictFilter === 'ALL' || item.verdict === verdictFilter
  );

  return (
    <div className="flex flex-col gap-gutter-lg">
      <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-gutter-md">
        <div>
          <h1 className="font-headline text-[28px] leading-[34px] lg:text-display-md text-light-on-surface dark:text-dark-on-surface text-balance">
            Creative Intelligence &amp; Fatigue Telemetry
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty mt-gutter-xs">
            Hook retention, frequency saturation curves, and 7-day return quality across Q4 Hydration Serum creatives.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-xs" role="group" aria-label="Filter creatives by verdict">
          {(['ALL', 'SCALE', 'HOLD', 'FATIGUED', 'EXCLUDED'] as VerdictFilter[]).map((v) => {
            const active = verdictFilter === v;
            return (
              <button
                key={v}
                type="button"
                aria-pressed={active}
                onClick={() => setVerdictFilter(v)}
                className={
                  active
                    ? 'px-gutter-md py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border border-light-primary dark:border-dark-primary font-label text-label-sm whitespace-nowrap cursor-pointer'
                    : 'px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container font-label text-label-sm whitespace-nowrap cursor-pointer'
                }
              >
                {v === 'ALL' ? 'All Creatives (5)' : v}
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
        {visibleAssets.map((asset) => {
          const isOverFreq = asset.weeklyFreq > 2.6;
          return (
            <article
              key={asset.id}
              className="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant rounded-[4px] overflow-hidden flex flex-col justify-between"
            >
              <div>
                {asset.imageUrl ? (
                  <div className="aspect-[4/3] w-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant overflow-hidden">
                    <img
                      src={asset.imageUrl}
                      alt={asset.imageAlt ?? asset.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full bg-light-surface-container-low dark:bg-dark-surface-container-low border-b border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex flex-col justify-between">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {asset.code}
                      </span>
                      <span className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm ${toneBadge(asset.tone)}`}>
                        {asset.verdict}
                      </span>
                    </div>
                    <div>
                      <p className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                        {asset.angle}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                        {asset.channel}
                      </p>
                    </div>
                  </div>
                )}

                <div className="p-gutter-md flex flex-col gap-gutter-sm">
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <span className="font-mono text-mono-sm text-light-primary dark:text-dark-primary block">
                        {asset.code} · {asset.channel}
                      </span>
                      <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                        {asset.title}
                      </h2>
                    </div>
                    {asset.imageUrl && (
                      <span
                        className={`px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm shrink-0 ${toneBadge(asset.tone)}`}
                      >
                        {asset.verdict}
                      </span>
                    )}
                  </div>

                  <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                    {asset.notes}
                  </p>

                  <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        CPA
                      </span>
                      <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        ${asset.cpa.toFixed(2)}
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        ROAS
                      </span>
                      <span className="font-mono text-mono-md text-light-secondary dark:text-dark-secondary tabular-nums">
                        {asset.roas.toFixed(2)}x
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        7d Return
                      </span>
                      <span
                        className={`font-mono text-mono-md tabular-nums ${
                          asset.returnRate >= 7.0
                            ? 'text-risk-text dark:text-dark-risk-text'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {asset.returnRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        Thumbstop / 3s Hold
                      </span>
                      <span className="font-mono text-mono-sm text-light-on-surface dark:text-dark-on-surface tabular-nums">
                        {asset.thumbstopRate.toFixed(1)}% / {asset.hold3sRate.toFixed(1)}%
                      </span>
                    </div>
                    <div>
                      <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block">
                        Weekly Freq (Cap 2.6x)
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums ${
                          isOverFreq
                            ? 'text-risk-text dark:text-dark-risk-text font-semibold'
                            : 'text-light-on-surface dark:text-dark-on-surface'
                        }`}
                      >
                        {asset.weeklyFreq.toFixed(1)}x {isOverFreq ? '· Fatigued' : '· Healthy'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {asset.verdict === 'SCALE' && (
                <div className="px-gutter-md pb-gutter-md">
                  <button
                    type="button"
                    onClick={onTestGrowthScenario}
                    className="w-full py-gutter-xs px-gutter-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary rounded-[4px] font-label text-label-sm hover:bg-light-primary-container dark:hover:opacity-90 transition-colors duration-state-change cursor-pointer"
                  >
                    Simulate +$4k Scale in Digital Twin
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
};
