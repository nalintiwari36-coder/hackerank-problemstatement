export type NavTab = 'audit' | 'creative' | 'simulator' | 'report';

export type PresetScenarioId = 'conservative' | 'growth' | 'stress';
export type ScenarioId = PresetScenarioId | 'custom';

export type AutonomyLevel = 'L1' | 'L2' | 'L3';

export type StatusTone = 'scale' | 'hold' | 'risk';

export interface SimulationParams {
  spend: number;
  cpaShockPct: number;
  frequencyCap: number;
  returnShockPct: number;
}

export interface SimulationOutcome {
  id: ScenarioId;
  label: string;
  cpa: string;
  cpaNum: number;
  cpaCi: string;
  orders: string;
  ordersNum: number;
  ordersCi: string;
  ret: string;
  retNum: number;
  retCi: string;
  retTone: StatusTone;
  confBadge: string;
  confTone: StatusTone;
  reserve: string;
  reserveNum: number;
  spendNote: string;
  tblSpend: string;
  tblSpendD: string;
  tblSpendDeltaNum: number;
  tblRev: string;
  tblRevD: string;
  tblRevDeltaNum: number;
  tblRoas: string;
  tblRoasD: string;
  tblRoasDeltaNum: number;
  tblLtv: string;
  tblLtvD: string;
  tblLtvDeltaNum: number;
  assumptions: string;
  govBadge: string;
  govTone: StatusTone;
  agC: string;
  agCTone: StatusTone;
  agD: string;
  agDTone: StatusTone;
  agF: string;
  agG: string;
  agGTone: StatusTone;
}

export type AuditRecommendation = 'SCALE' | 'HOLD' | 'TRIM' | 'EXCLUDE';

export interface ChannelAuditItem {
  id: string;
  channel: string;
  adSet: string;
  code: string;
  spend: number;
  revenue: number;
  orders: number;
  cpa: number;
  roas: number;
  returnRate: number;
  weeklyFreq: number;
  attributionConf: number;
  recommendation: AuditRecommendation;
  tone: StatusTone;
  diagnostic: string;
}

export interface CreativeAssetItem {
  id: string;
  code: string;
  title: string;
  channel: string;
  angle: string;
  imageUrl?: string;
  imageAlt?: string;
  spend: number;
  cpa: number;
  roas: number;
  thumbstopRate: number;
  hold3sRate: number;
  weeklyFreq: number;
  returnRate: number;
  verdict: 'SCALE' | 'HOLD' | 'FATIGUED' | 'EXCLUDED';
  tone: StatusTone;
  notes: string;
}

export interface GovernanceLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  scenarioLabel: string;
  autonomy: AutonomyLevel;
  spend: number;
  status: 'APPROVED' | 'PENDING_SIGN_OFF' | 'GUARDRAIL_BLOCK' | 'PAUSED' | 'ANALYSIS_ONLY';
  tone: StatusTone;
  rationale: string;
}

export interface HoldoutRegionRow {
  region: string;
  group: 'Treatment (+$4k CR-104)' | 'Geo Holdout (Control)';
  baselineOrders: number;
  projectedLift: string;
  mdeStatus: string;
}
