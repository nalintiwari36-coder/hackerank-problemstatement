import {
  AutonomyLevel,
  ChannelAuditItem,
  CreativeAssetItem,
  GovernanceLogEntry,
  HoldoutRegionRow,
  PresetScenarioId,
  SimulationOutcome,
  SimulationParams,
  StatusTone,
} from '../types/kora';

export const BUDGET_CAP = 45000;
export const RETURN_GUARDRAIL = 8.0;

export const BASELINE_METRICS = {
  spend: 35000,
  revenue: 104512,
  roas: 2.99,
  ltvMargin: 28400,
  cpa: 30.8,
  orders: 1136,
  returnRate: 5.1,
};

export const PRESET_PARAMS: Record<PresetScenarioId, SimulationParams> = {
  conservative: {
    spend: 35000,
    cpaShockPct: 0,
    frequencyCap: 2.4,
    returnShockPct: 0,
  },
  growth: {
    spend: 39000,
    cpaShockPct: 4.2,
    frequencyCap: 2.6,
    returnShockPct: 0.3,
  },
  stress: {
    spend: 32500,
    cpaShockPct: 15,
    frequencyCap: 2.8,
    returnShockPct: 2.3,
  },
};

export const PRESET_SCENARIOS: Record<PresetScenarioId, SimulationOutcome> = {
  conservative: {
    id: 'conservative',
    label: 'Conservative ($35k)',
    cpa: '$30.80',
    cpaNum: 30.8,
    cpaCi: 'Interval: $28.40 – $33.90',
    orders: '1,136',
    ordersNum: 1136,
    ordersCi: 'Interval: 1,032 – 1,232',
    ret: '5.1%',
    retNum: 5.1,
    retCi: 'Guardrail <= 8.0% · Safe',
    retTone: 'scale',
    confBadge: 'HIGH CONF',
    confTone: 'scale',
    reserve: '$10,000',
    reserveNum: 10000,
    spendNote: 'Simulated Spend: $35,000',
    tblSpend: '$35,000',
    tblSpendD: '$0',
    tblSpendDeltaNum: 0,
    tblRev: '$104,512',
    tblRevD: '+$0',
    tblRevDeltaNum: 0,
    tblRoas: '2.99x',
    tblRoasD: '0.00x',
    tblRoasDeltaNum: 0,
    tblLtv: '+$28,400',
    tblLtvD: '$0',
    tblLtvDeltaNum: 0,
    assumptions:
      'Assumes 7-day return rate holds near 4.2%–5.8% and Meta Reels weekly frequency stays below 2.6x. TikTok Spark (n=28) excluded from scaling due to incomplete attribution.',
    govBadge: 'GOV APPROVED',
    govTone: 'scale',
    agC: '88% Conf · Valid',
    agCTone: 'scale',
    agD: 'Within $45k Cap',
    agDTone: 'scale',
    agF: 'Geo Holdout Ready',
    agG: 'Pass · Human Sign-Off',
    agGTone: 'scale',
  },
  growth: {
    id: 'growth',
    label: 'Evidence Growth ($39k)',
    cpa: '$32.10',
    cpaNum: 32.1,
    cpaCi: 'Interval: $29.10 – $36.40',
    orders: '1,215',
    ordersNum: 1215,
    ordersCi: 'Interval: 1,071 – 1,340',
    ret: '5.4%',
    retNum: 5.4,
    retCi: 'Guardrail <= 8.0% · Safe',
    retTone: 'scale',
    confBadge: 'MODERATE',
    confTone: 'hold',
    reserve: '$6,000',
    reserveNum: 6000,
    spendNote: 'Simulated Spend: $39,000',
    tblSpend: '$39,000',
    tblSpendD: '+$4,000',
    tblSpendDeltaNum: 4000,
    tblRev: '$112,710',
    tblRevD: '+$8,198',
    tblRevDeltaNum: 8198,
    tblRoas: '2.89x',
    tblRoasD: '-0.10x',
    tblRoasDeltaNum: -0.1,
    tblLtv: '+$31,150',
    tblLtvD: '+$2,750',
    tblLtvDeltaNum: 2750,
    assumptions:
      'Releases $4,000 from reserve into CR-104 only if Meta Reels frequency remains < 2.6x. Assumes marginal CPA degradation of +4.2% at higher daily spend.',
    govBadge: 'GOV APPROVED',
    govTone: 'scale',
    agC: '74% Conf · Marginal',
    agCTone: 'hold',
    agD: 'Within $45k Cap',
    agDTone: 'scale',
    agF: 'Geo Holdout Ready',
    agG: 'Pass · L2 Approval Req',
    agGTone: 'scale',
  },
  stress: {
    id: 'stress',
    label: 'Stress: +15% CPA Shock',
    cpa: '$35.42',
    cpaNum: 35.42,
    cpaCi: 'Interval: $32.10 – $40.80',
    orders: '918',
    ordersNum: 918,
    ordersCi: 'Interval: 796 – 1,012',
    ret: '7.4%',
    retNum: 7.4,
    retCi: 'Near 8.0% Guardrail',
    retTone: 'risk',
    confBadge: 'STRESS TEST',
    confTone: 'risk',
    reserve: '$12,500',
    reserveNum: 12500,
    spendNote: 'Simulated Spend: $32,500',
    tblSpend: '$32,500',
    tblSpendD: '-$2,500',
    tblSpendDeltaNum: -2500,
    tblRev: '$84,456',
    tblRevD: '-$20,056',
    tblRevDeltaNum: -20056,
    tblRoas: '2.60x',
    tblRoasD: '-0.39x',
    tblRoasDeltaNum: -0.39,
    tblLtv: '+$18,900',
    tblLtvD: '-$9,500',
    tblLtvDeltaNum: -9500,
    assumptions:
      'Models +15% CPM/CPA inflation and +2.0% return-rate shock. Governance Agent automatically trims AD-108 and expands unallocated reserve to $12,500.',
    govBadge: 'GUARDRAIL ALERT',
    govTone: 'risk',
    agC: '62% Conf · High Var',
    agCTone: 'risk',
    agD: 'Defensive Hold',
    agDTone: 'hold',
    agF: 'Geo Holdout Ready',
    agG: 'Blocks Unbounded Scale',
    agGTone: 'risk',
  },
};

function formatCurrency(val: number): string {
  const abs = Math.round(Math.abs(val)).toLocaleString('en-US');
  return val < 0 ? `-$${abs}` : `$${abs}`;
}

function formatSignedCurrency(val: number, showPlusOnZero = false): string {
  const rounded = Math.round(val);
  if (rounded === 0) return showPlusOnZero ? '+$0' : '$0';
  const abs = Math.abs(rounded).toLocaleString('en-US');
  return rounded > 0 ? `+$${abs}` : `-$${abs}`;
}

export function computeCustomSimulation(
  params: SimulationParams,
  autonomy: AutonomyLevel,
  emergencyPaused: boolean
): SimulationOutcome {
  const spend = Math.max(20000, Math.min(45000, params.spend));
  const reserveNum = Math.max(0, BUDGET_CAP - spend);

  // Diminishing returns elasticity anchored to baseline ($35k -> $30.80 CPA)
  const spendRatio = spend / BASELINE_METRICS.spend;
  const elasticityFactor = spendRatio >= 1 ? 1 + (spendRatio - 1) * 0.35 : 1 - (1 - spendRatio) * 0.12;
  const freqPenalty = params.frequencyCap > 2.6 ? 1 + (params.frequencyCap - 2.6) * 0.08 : 1;
  const shockMultiplier = 1 + params.cpaShockPct / 100;

  const cpaNum = Number((BASELINE_METRICS.cpa * elasticityFactor * freqPenalty * shockMultiplier).toFixed(2));
  const uncertaintyBand = 0.08 + Math.abs(params.cpaShockPct) * 0.0025 + Math.max(0, spendRatio - 1) * 0.12;
  const cpaLow = (cpaNum * (1 - uncertaintyBand)).toFixed(2);
  const cpaHigh = (cpaNum * (1 + uncertaintyBand * 1.35)).toFixed(2);

  const ordersNum = Math.round(spend / cpaNum);
  const ordersLow = Math.round(spend / Number(cpaHigh));
  const ordersHigh = Math.round(spend / Number(cpaLow));

  const retNum = Number(Math.max(3.2, Math.min(11.5, BASELINE_METRICS.returnRate + params.returnShockPct)).toFixed(1));
  const aovFulfilled = 92.0 * (1 - (retNum - BASELINE_METRICS.returnRate) * 0.012);
  const revNum = Math.round(ordersNum * aovFulfilled);
  const roasNum = Number((revNum / spend).toFixed(2));
  const ltvNum = Math.round(revNum * 0.42 - spend * 0.44);

  const spendDelta = spend - BASELINE_METRICS.spend;
  const revDelta = revNum - BASELINE_METRICS.revenue;
  const roasDelta = Number((roasNum - BASELINE_METRICS.roas).toFixed(2));
  const ltvDelta = ltvNum - BASELINE_METRICS.ltvMargin;

  const isReturnBreach = retNum > RETURN_GUARDRAIL;
  const isReturnNear = retNum >= 6.8 && retNum <= RETURN_GUARDRAIL;
  const isCpaHigh = cpaNum >= 34.5;
  const isOverCap = spend > BUDGET_CAP;

  let retTone: StatusTone = 'scale';
  let retCi = 'Guardrail <= 8.0% · Safe';
  if (isReturnBreach) {
    retTone = 'risk';
    retCi = 'Breaches 8.0% Guardrail';
  } else if (isReturnNear) {
    retTone = 'risk';
    retCi = 'Near 8.0% Guardrail';
  }

  let govTone: StatusTone = 'scale';
  let govBadge = 'GOV APPROVED';
  let confTone: StatusTone = 'scale';
  let confBadge = 'HIGH CONF';

  if (emergencyPaused) {
    govTone = 'risk';
    govBadge = 'EMERGENCY PAUSE';
    confTone = 'risk';
    confBadge = 'EXECUTION HALTED';
  } else if (isReturnBreach || isCpaHigh || isOverCap) {
    govTone = 'risk';
    govBadge = 'GUARDRAIL ALERT';
    confTone = 'risk';
    confBadge = 'STRESS TEST';
  } else if (spend > 37000 || params.frequencyCap > 2.6 || params.cpaShockPct > 4) {
    govTone = 'scale';
    govBadge = 'GOV APPROVED';
    confTone = 'hold';
    confBadge = 'MODERATE';
  }

  const confPct = Math.max(52, Math.min(91, Math.round(88 - Math.abs(params.cpaShockPct) * 1.4 - Math.max(0, spend - 35000) / 320)));

  const agCTone: StatusTone = confPct >= 80 ? 'scale' : confPct >= 70 ? 'hold' : 'risk';
  const agC = `${confPct}% Conf · ${confPct >= 80 ? 'Valid' : confPct >= 70 ? 'Marginal' : 'High Var'}`;

  const agDTone: StatusTone = isCpaHigh || isReturnBreach ? 'hold' : 'scale';
  const agD = isCpaHigh || isReturnBreach ? 'Defensive Hold' : 'Within $45k Cap';

  const agGTone: StatusTone = emergencyPaused || isReturnBreach || isCpaHigh ? 'risk' : 'scale';
  const agG = emergencyPaused
    ? 'Halted · Manual Override'
    : isReturnBreach || isCpaHigh
      ? 'Blocks Unbounded Scale'
      : autonomy === 'L1'
        ? 'Advisory Only · L1'
        : autonomy === 'L2'
          ? 'Pass · Human Sign-Off'
          : 'Pass · Bounded Auto ($4k)';

  return {
    id: 'custom',
    label: `Custom ($${(spend / 1000).toFixed(1)}k)`,
    cpa: `$${cpaNum.toFixed(2)}`,
    cpaNum,
    cpaCi: `Interval: $${cpaLow} – $${cpaHigh}`,
    orders: ordersNum.toLocaleString('en-US'),
    ordersNum,
    ordersCi: `Interval: ${ordersLow.toLocaleString('en-US')} – ${ordersHigh.toLocaleString('en-US')}`,
    ret: `${retNum.toFixed(1)}%`,
    retNum,
    retCi,
    retTone,
    confBadge,
    confTone,
    reserve: formatCurrency(reserveNum),
    reserveNum,
    spendNote: `Simulated Spend: ${formatCurrency(spend)}`,
    tblSpend: formatCurrency(spend),
    tblSpendD: formatSignedCurrency(spendDelta),
    tblSpendDeltaNum: spendDelta,
    tblRev: formatCurrency(revNum),
    tblRevD: formatSignedCurrency(revDelta, true),
    tblRevDeltaNum: revDelta,
    tblRoas: `${roasNum.toFixed(2)}x`,
    tblRoasD: `${roasDelta > 0 ? '+' : ''}${roasDelta.toFixed(2)}x`,
    tblRoasDeltaNum: roasDelta,
    tblLtv: formatSignedCurrency(ltvNum, true),
    tblLtvD: formatSignedCurrency(ltvDelta),
    tblLtvDeltaNum: ltvDelta,
    assumptions: `Custom Twin: ${formatCurrency(spend)} spend with ${params.cpaShockPct >= 0 ? '+' : ''}${params.cpaShockPct.toFixed(1)}% CPA shift, ${params.frequencyCap.toFixed(1)}x Reels frequency cap, and ${retNum.toFixed(1)}% 7-day return rate. TikTok Spark (n=28) remains excluded pending clean attribution.`,
    govBadge,
    govTone,
    agC,
    agCTone,
    agD,
    agDTone,
    agF: 'Geo Holdout Ready',
    agG,
    agGTone,
  };
}

export function applyAutonomyToOutcome(
  outcome: SimulationOutcome,
  autonomy: AutonomyLevel,
  emergencyPaused: boolean
): SimulationOutcome {
  if (emergencyPaused) {
    return {
      ...outcome,
      govBadge: 'EMERGENCY PAUSE',
      govTone: 'risk',
      agG: 'Halted · Manual Override',
      agGTone: 'risk',
    };
  }
  if (outcome.govTone === 'risk') return outcome;

  const agG =
    autonomy === 'L1'
      ? 'Advisory Only · L1'
      : autonomy === 'L2'
        ? outcome.id === 'growth'
          ? 'Pass · L2 Approval Req'
          : 'Pass · Human Sign-Off'
        : 'Pass · Bounded Auto ($4k)';

  return {
    ...outcome,
    agG,
  };
}

export const CHANNEL_AUDIT_ROWS: ChannelAuditItem[] = [
  {
    id: 'ch-meta-cr104',
    channel: 'Meta Reels',
    adSet: 'Hydration Serum · Clinical Proof',
    code: 'CR-104',
    spend: 12400,
    revenue: 42160,
    orders: 452,
    cpa: 27.43,
    roas: 3.4,
    returnRate: 4.3,
    weeklyFreq: 2.1,
    attributionConf: 92,
    recommendation: 'SCALE',
    tone: 'scale',
    diagnostic: 'Strongest incremental lift in causal MMM; frequency (2.1x) retains +0.5x headroom before 2.6x saturation threshold.',
  },
  {
    id: 'ch-google-brand',
    channel: 'Google Search',
    adSet: 'Kora Botanics Exact + Serum Core',
    code: 'GS-201',
    spend: 7800,
    revenue: 26910,
    orders: 289,
    cpa: 26.99,
    roas: 3.45,
    returnRate: 3.9,
    weeklyFreq: 1.4,
    attributionConf: 94,
    recommendation: 'HOLD',
    tone: 'hold',
    diagnostic: 'High efficiency but query volume is capped; additional budget spills into low-intent broad terms.',
  },
  {
    id: 'ch-meta-cr109',
    channel: 'Meta Feed & Stories',
    adSet: 'Hyaluronic Barrier Texture Macro',
    code: 'CR-109',
    spend: 6800,
    revenue: 19380,
    orders: 211,
    cpa: 32.23,
    roas: 2.85,
    returnRate: 4.9,
    weeklyFreq: 2.4,
    attributionConf: 86,
    recommendation: 'HOLD',
    tone: 'hold',
    diagnostic: 'Healthy ROAS and low 7-day returns; approaching 2.6x weekly frequency cap so hold spend flat.',
  },
  {
    id: 'ch-meta-ad108',
    channel: 'Meta Prospecting',
    adSet: 'Q4 Flash Bundle Discount Offer',
    code: 'AD-108',
    spend: 4900,
    revenue: 10290,
    orders: 118,
    cpa: 41.53,
    roas: 2.1,
    returnRate: 7.8,
    weeklyFreq: 3.1,
    attributionConf: 84,
    recommendation: 'TRIM',
    tone: 'risk',
    diagnostic: 'Elevated 7-day return rate (7.8%) near 8.0% guardrail plus creative fatigue above 3.0x frequency.',
  },
  {
    id: 'ch-yt-cr112',
    channel: 'YouTube Shorts',
    adSet: 'Morning Ritual Routine Integration',
    code: 'CR-112',
    spend: 2100,
    revenue: 4242,
    orders: 46,
    cpa: 45.65,
    roas: 2.02,
    returnRate: 5.2,
    weeklyFreq: 1.7,
    attributionConf: 78,
    recommendation: 'HOLD',
    tone: 'hold',
    diagnostic: 'Upper-funnel view-through assist positive; keep at steady maintenance budget for Q4 awareness.',
  },
  {
    id: 'ch-tt-spark',
    channel: 'TikTok Spark',
    adSet: 'Creator Whitelist Batch (n=28)',
    code: 'TT-028',
    spend: 1000,
    revenue: 1530,
    orders: 20,
    cpa: 50.0,
    roas: 1.53,
    returnRate: 6.4,
    weeklyFreq: 1.9,
    attributionConf: 48,
    recommendation: 'EXCLUDE',
    tone: 'risk',
    diagnostic: 'Excluded from automated scaling due to incomplete post-view attribution (n=28 orders, 48% confidence).',
  },
];

export const CREATIVE_ASSETS: CreativeAssetItem[] = [
  {
    id: 'cr-104',
    code: 'CR-104',
    title: 'Dermatologist Clinical Proof',
    channel: 'Meta Reels · 9:16 Video',
    angle: '72-Hour Moisture Barrier Study',
    imageUrl: '/src/assets/images/kora_clinical_serum_1797131670513.jpg',
    imageAlt: 'Kora Botanics frosted glass botanical hydration serum bottle on cool slate stone',
    spend: 12400,
    cpa: 27.43,
    roas: 3.4,
    thumbstopRate: 44.2,
    hold3sRate: 31.8,
    weeklyFreq: 2.1,
    returnRate: 4.3,
    verdict: 'SCALE',
    tone: 'scale',
    notes: 'Primary candidate for +$4,000 reserve release in Evidence Growth scenario. Strongest net-of-return LTV.',
  },
  {
    id: 'cr-109',
    code: 'CR-109',
    title: 'Hyaluronic Barrier Texture',
    channel: 'Meta Feed · 4:5 Carousel',
    angle: 'Micro-Gel Botanical Absorption',
    imageUrl: '/src/assets/images/kora_botanical_texture_1797131670177.jpg',
    imageAlt: 'Macro studio shot of translucent hyaluronic hydration serum droplets and botanical gel',
    spend: 6800,
    cpa: 32.23,
    roas: 2.85,
    thumbstopRate: 38.6,
    hold3sRate: 26.4,
    weeklyFreq: 2.4,
    returnRate: 4.9,
    verdict: 'HOLD',
    tone: 'hold',
    notes: 'Consistent mid-funnel converter. Hold at $6.8k to avoid crossing 2.6x frequency fatigue curve.',
  },
  {
    id: 'cr-112',
    code: 'CR-112',
    title: 'Morning Hydration Ritual',
    channel: 'YouTube Shorts · 15s Cutdown',
    angle: 'Daily Glass-Skin Routine',
    imageUrl: '/src/assets/images/kora_morning_ritual_1797131671316.jpg',
    imageAlt: 'Minimalist morning bathroom vanity with frosted serum bottle and sage linen towel',
    spend: 2100,
    cpa: 45.65,
    roas: 2.02,
    thumbstopRate: 34.1,
    hold3sRate: 22.0,
    weeklyFreq: 1.7,
    returnRate: 5.2,
    verdict: 'HOLD',
    tone: 'hold',
    notes: 'Drives high branded search lift (+11% regional assist). Maintain baseline pacing.',
  },
  {
    id: 'ad-108',
    code: 'AD-108',
    title: 'Q4 Flash Bundle Discount',
    channel: 'Meta Prospecting · Static',
    angle: '25% Off Limited Time Offer',
    spend: 4900,
    cpa: 41.53,
    roas: 2.1,
    thumbstopRate: 26.5,
    hold3sRate: 15.2,
    weeklyFreq: 3.1,
    returnRate: 7.8,
    verdict: 'FATIGUED',
    tone: 'risk',
    notes: 'Promo-driven buyers exhibit 7.8% 7-day return rate. First asset trimmed under +15% CPA Stress scenario.',
  },
  {
    id: 'tt-028',
    code: 'TT-028',
    title: 'TikTok Spark Creator Batch',
    channel: 'TikTok Spark · Creator Whitelist',
    angle: 'Unscripted First Impressions (n=28)',
    spend: 1000,
    cpa: 50.0,
    roas: 1.53,
    thumbstopRate: 41.0,
    hold3sRate: 19.4,
    weeklyFreq: 1.9,
    returnRate: 6.4,
    verdict: 'EXCLUDED',
    tone: 'risk',
    notes: 'High initial thumbstop but weak checkout attribution integrity (n=28). Excluded from MMM scaling.',
  },
];

export const INITIAL_GOVERNANCE_LOG: GovernanceLogEntry[] = [
  {
    id: 'gov-101',
    timestamp: '2026-12-12 18:40',
    actor: 'Agent G · Governance Gate',
    action: 'Validated 90d Causal MMM Backtest',
    scenarioLabel: 'Conservative ($35k)',
    autonomy: 'L2',
    spend: 35000,
    status: 'APPROVED',
    tone: 'scale',
    rationale: 'Backtest MAPE at 6.4% (< 8.0% threshold). Baseline $35,000 pacing passes all return-rate and frequency guardrails.',
  },
  {
    id: 'gov-102',
    timestamp: '2026-12-12 17:15',
    actor: 'Agent F · Experimentation',
    action: 'Staged Northeast Geo Holdout Cell',
    scenarioLabel: 'Evidence Growth ($39k)',
    autonomy: 'L2',
    spend: 39000,
    status: 'PENDING_SIGN_OFF',
    tone: 'hold',
    rationale: 'Awaiting L2 human sign-off to release $4,000 reserve into CR-104 across treatment DMAs.',
  },
  {
    id: 'gov-103',
    timestamp: '2026-12-12 14:22',
    actor: 'Agent D · Financial Optimization',
    action: 'Flagged AD-108 Return-Rate Drift',
    scenarioLabel: 'Stress: +15% CPA Shock',
    autonomy: 'L2',
    spend: 32500,
    status: 'GUARDRAIL_BLOCK',
    tone: 'risk',
    rationale: 'AD-108 reached 7.8% 7-day return rate (guardrail <= 8.0%). Unbounded scaling blocked automatically.',
  },
];

export const HOLDOUT_REGIONS: HoldoutRegionRow[] = [
  {
    region: 'Pacific Northwest (Seattle / Portland)',
    group: 'Treatment (+$4k CR-104)',
    baselineOrders: 284,
    projectedLift: '+11.4% (90% CI: +6.2% to +16.8%)',
    mdeStatus: 'Powered (86%)',
  },
  {
    region: 'Mid-Atlantic (Philadelphia / Baltimore)',
    group: 'Treatment (+$4k CR-104)',
    baselineOrders: 312,
    projectedLift: '+10.8% (90% CI: +5.8% to +15.9%)',
    mdeStatus: 'Powered (88%)',
  },
  {
    region: 'Mountain West (Denver / Salt Lake)',
    group: 'Geo Holdout (Control)',
    baselineOrders: 276,
    projectedLift: '0.0% Reference Baseline',
    mdeStatus: 'Matched Control',
  },
  {
    region: 'Great Lakes (Minneapolis / Madison)',
    group: 'Geo Holdout (Control)',
    baselineOrders: 264,
    projectedLift: '0.0% Reference Baseline',
    mdeStatus: 'Matched Control',
  },
];

export function exportAuditCsv(
  outcome: SimulationOutcome,
  autonomy: AutonomyLevel,
  emergencyPaused: boolean,
  logs: GovernanceLogEntry[]
): void {
  const escapeCell = (val: string | number) => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines: string[][] = [
    ['Kora Pulse — Autonomous Agent Audit Export'],
    ['Campaign', 'Kora Botanics — Q4 Hydration Serum'],
    ['Generated At', new Date().toISOString()],
    ['Active Scenario', outcome.label],
    ['Autonomy Level', autonomy],
    ['Emergency Pause Active', emergencyPaused ? 'YES' : 'NO'],
    ['Governance Verdict', outcome.govBadge],
    [],
    ['--- PREDICTIVE TWIN SUMMARY ---'],
    ['Metric', 'Current Baseline', 'Simulated Scenario', 'Delta'],
    ['Simulated Ad Spend', '$35,000', outcome.tblSpend, outcome.tblSpendD],
    ['Projected Revenue', '$104,512', outcome.tblRev, outcome.tblRevD],
    ['Blended ROAS (Fulfilled)', '2.99x', outcome.tblRoas, outcome.tblRoasD],
    ['LTV-Adjusted 90d Margin', '+$28,400', outcome.tblLtv, outcome.tblLtvD],
    ['Predicted CPA (90% CI)', '$30.80', outcome.cpa, outcome.cpaCi],
    ['Expected Fulfilled Orders', '1,136', outcome.orders, outcome.ordersCi],
    ['Projected Return Rate', '5.1%', outcome.ret, outcome.retCi],
    ['Unallocated Reserve', '$10,000', outcome.reserve, outcome.spendNote],
    [],
    ['--- CHANNEL & AD SET AUDIT ---'],
    ['Code', 'Channel', 'Ad Set', 'Spend ($)', 'Revenue ($)', 'Orders', 'CPA ($)', 'ROAS', '7d Return (%)', 'Weekly Freq', 'Attr Conf (%)', 'Recommendation'],
    ...CHANNEL_AUDIT_ROWS.map((r) => [
      r.code,
      r.channel,
      r.adSet,
      r.spend.toFixed(0),
      r.revenue.toFixed(0),
      String(r.orders),
      r.cpa.toFixed(2),
      `${r.roas.toFixed(2)}x`,
      `${r.returnRate.toFixed(1)}%`,
      `${r.weeklyFreq.toFixed(1)}x`,
      `${r.attributionConf}%`,
      r.recommendation,
    ]),
    [],
    ['--- GOVERNANCE DECISION LOG ---'],
    ['Timestamp', 'Actor', 'Action', 'Scenario', 'Autonomy', 'Spend ($)', 'Status', 'Rationale'],
    ...logs.map((l) => [
      l.timestamp,
      l.actor,
      l.action,
      l.scenarioLabel,
      l.autonomy,
      l.spend.toFixed(0),
      l.status,
      l.rationale,
    ]),
  ];

  const csvContent = lines.map((row) => row.map(escapeCell).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `kora-pulse-audit-${outcome.id}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
