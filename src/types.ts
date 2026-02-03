// GM KPI Scorecard Types & Scoring Logic
// Objective, bias-free performance measurement system

// ═══════════════════════════════════════════════════════════════════
// CONSTANTS
// ═══════════════════════════════════════════════════════════════════

export const WEIGHTS = {
  FINANCIAL: 45,
  OPERATIONAL: 20,
  PEOPLE: 20,
  STRATEGIC: 15,
} as const;

export const BONUS_MATRIX = {
  FAIL: { min: 0, max: 74.99, months: 0, label: 'ไม่ได้โบนัส' },
  STANDARD: { min: 75, max: 89.99, months: 1, label: 'Standard' },
  TARGET: { min: 90, max: 109.99, months: 2, label: 'Target' },
  SUPERSTAR: { min: 110, max: 999, months: 3, label: 'Superstar' },
} as const;

// ═══════════════════════════════════════════════════════════════════
// DATA TYPES
// ═══════════════════════════════════════════════════════════════════

export interface FinancialData {
  revenueTarget: number;
  revenueActual: number;
  ebitdaTarget: number;
  ebitdaActual: number;
  ebitdaGrowth: number; // For superstar condition
}

export interface EscalationEntry {
  id: string;
  date: string;
  description: string;
  isUnnecessary: boolean;
}

export interface OperationalData {
  escalations: EscalationEntry[];
  decisionLogCount: number;
  decisionLogAuditPassed: boolean;
  slaComplianceRate: number;
  hasCriticalFail: boolean;
  criticalFailDescription?: string;
}

export interface ManagerInterview {
  id: string;
  managerName: string;
  date: string;
  score: 0 | 50 | 100;
  notes?: string;
}

export interface OwnershipIncident {
  id: string;
  date: string;
  description: string;
  isIndependent: boolean;
}

export interface UnderperformerAction {
  id: string;
  date: string;
  employeeName: string;
  actionType: 'warning' | 'role_change' | 'termination' | 'verbal' | 'coaching';
}

export interface PeopleData {
  managerInterviews: ManagerInterview[];
  ownershipIncidents: OwnershipIncident[];
  underperformerActions: UnderperformerAction[];
}

export interface StrategicProject {
  id: string;
  name: string;
  hasClearObjective: boolean;
  hasOwnership: boolean;
  hasTimeline: boolean;
  hasSuccessMetric: boolean;
}

export interface AdjustmentEvent {
  id: string;
  redFlagDate: string;
  decisionDate: string;
  description: string;
}

export interface Milestone {
  id: string;
  name: string;
  dueDate: string;
  completedDate?: string;
  delayReason?: 'busy' | 'ceo_change' | 'force_majeure';
}

export interface StrategicData {
  projects: StrategicProject[];
  adjustmentEvents: AdjustmentEvent[];
  milestones: Milestone[];
}

export interface GMKPIData {
  gmName: string;
  fiscalYear: string;
  financial: FinancialData;
  operational: OperationalData;
  people: PeopleData;
  strategic: StrategicData;
}

// ═══════════════════════════════════════════════════════════════════
// SCORING FUNCTIONS (Objective Logic)
// ═══════════════════════════════════════════════════════════════════

export function calculateFinancialScore(data: FinancialData): {
  score: number;
  gateTriggered: boolean;
  revenuePercent: number;
  ebitdaPercent: number;
  details: string;
} {
  const revenuePercent = (data.revenueActual / data.revenueTarget) * 100;
  const ebitdaPercent = (data.ebitdaActual / data.ebitdaTarget) * 100;

  // KILL SWITCH: Gate check
  if (revenuePercent < 80 || ebitdaPercent < 80) {
    return {
      score: 0,
      gateTriggered: true,
      revenuePercent,
      ebitdaPercent,
      details: `GATE TRIGGERED: Revenue ${revenuePercent.toFixed(1)}% หรือ EBITDA ${ebitdaPercent.toFixed(1)}% ต่ำกว่า 80%`,
    };
  }

  // Step function scoring
  // Use the lower of the two percentages for scoring
  const lowerPercent = Math.min(revenuePercent, ebitdaPercent);

  let score: number;
  let details: string;

  if (lowerPercent >= 90) {
    score = 45;
    details = `FULL SCORE: ทั้ง Revenue (${revenuePercent.toFixed(1)}%) และ EBITDA (${ebitdaPercent.toFixed(1)}%) ≥ 90%`;
  } else {
    score = 22.5;
    details = `PARTIAL SCORE: อยู่ระหว่าง 80-89% (Revenue: ${revenuePercent.toFixed(1)}%, EBITDA: ${ebitdaPercent.toFixed(1)}%)`;
  }

  return {
    score,
    gateTriggered: false,
    revenuePercent,
    ebitdaPercent,
    details,
  };
}

export function calculateOperationalScore(data: OperationalData): {
  score: number;
  criticalFail: boolean;
  details: string[];
} {
  // Critical fail check
  if (data.hasCriticalFail) {
    return {
      score: 0,
      criticalFail: true,
      details: [`CRITICAL FAIL: ${data.criticalFailDescription || 'Patient Safety / Fraud / Legal Risk'}`],
    };
  }

  const details: string[] = [];
  let score = 0;

  // OP-1: Escalation (10%)
  const unnecessaryCount = data.escalations.filter(e => e.isUnnecessary).length;
  if (unnecessaryCount <= 2) {
    score += 10;
    details.push(`✓ Escalation: ${unnecessaryCount}/2 ครั้ง (PASS)`);
  } else {
    details.push(`✗ Escalation: ${unnecessaryCount}/2 ครั้ง (FAIL - เกิน 2 ครั้ง)`);
  }

  // OP-2: Decision Log (5%)
  if (data.decisionLogAuditPassed && data.decisionLogCount >= 10) {
    score += 5;
    details.push(`✓ Decision Log: ${data.decisionLogCount} entries, Audit PASSED`);
  } else {
    const reasons = [];
    if (data.decisionLogCount < 10) reasons.push(`entries ${data.decisionLogCount}/10`);
    if (!data.decisionLogAuditPassed) reasons.push('Audit FAILED');
    details.push(`✗ Decision Log: ${reasons.join(', ')}`);
  }

  // OP-3: SLA Compliance (5%)
  if (data.slaComplianceRate >= 90) {
    score += 5;
    details.push(`✓ SLA Compliance: ${data.slaComplianceRate.toFixed(1)}% (≥90%)`);
  } else {
    details.push(`✗ SLA Compliance: ${data.slaComplianceRate.toFixed(1)}% (<90%)`);
  }

  return { score, criticalFail: false, details };
}

export function calculatePeopleScore(data: PeopleData): {
  score: number;
  details: string[];
} {
  const details: string[] = [];
  let score = 0;

  // PL-1: Manager Capability (8%) - Average of interview scores
  if (data.managerInterviews.length > 0) {
    const avgScore = data.managerInterviews.reduce((sum, i) => sum + i.score, 0) / data.managerInterviews.length;
    const capability = (avgScore / 100) * 8;
    score += capability;
    details.push(`✓ Manager Capability: ${avgScore.toFixed(0)}% avg → ${capability.toFixed(1)} points`);
  } else {
    details.push(`⚠ Manager Capability: ยังไม่มี Interview`);
  }

  // PL-2: Manager Ownership (6%)
  const independentCount = data.ownershipIncidents.filter(o => o.isIndependent).length;
  const totalIncidents = data.ownershipIncidents.length;
  if (totalIncidents > 0) {
    const ownershipRate = independentCount / totalIncidents;
    const ownership = ownershipRate * 6;
    score += ownership;
    details.push(`✓ Ownership: ${independentCount}/${totalIncidents} independent → ${ownership.toFixed(1)} points`);
  } else {
    score += 6; // Default pass if no incidents recorded
    details.push(`✓ Ownership: ไม่มี incident บันทึก (default pass)`);
  }

  // PL-3: Performance Reality (6%)
  const validActions = data.underperformerActions.filter(a =>
    ['warning', 'role_change', 'termination'].includes(a.actionType)
  );
  if (validActions.length > 0) {
    score += 6;
    details.push(`✓ Performance Reality: ${validActions.length} valid actions (PASS)`);
  } else {
    details.push(`✗ Performance Reality: ไม่มี valid action กับ underperformer`);
  }

  return { score, details };
}

export function calculateStrategicScore(data: StrategicData): {
  score: number;
  details: string[];
} {
  const details: string[] = [];
  let score = 0;

  // SE-1: Translation Quality (6%) - All projects must be 4/4
  const passingProjects = data.projects.filter(p =>
    p.hasClearObjective && p.hasOwnership && p.hasTimeline && p.hasSuccessMetric
  );
  if (data.projects.length > 0 && passingProjects.length === data.projects.length) {
    score += 6;
    details.push(`✓ Translation: ${passingProjects.length}/${data.projects.length} projects 4/4 checklist`);
  } else if (data.projects.length > 0) {
    details.push(`✗ Translation: ${passingProjects.length}/${data.projects.length} projects passed (ต้อง 100%)`);
  } else {
    details.push(`⚠ Translation: ไม่มี project บันทึก`);
  }

  // SE-2: Speed of Adjustment (5%)
  const fastAdjustments = data.adjustmentEvents.filter(e => {
    const days = Math.ceil((new Date(e.decisionDate).getTime() - new Date(e.redFlagDate).getTime()) / (1000 * 60 * 60 * 24));
    return days <= 7;
  });
  if (data.adjustmentEvents.length > 0) {
    if (fastAdjustments.length === data.adjustmentEvents.length) {
      score += 5;
      details.push(`✓ Adjustment Speed: ทุก event ตอบสนอง ≤7 วัน`);
    } else {
      details.push(`✗ Adjustment Speed: ${fastAdjustments.length}/${data.adjustmentEvents.length} ภายใน 7 วัน`);
    }
  } else {
    score += 5; // Default pass
    details.push(`✓ Adjustment Speed: ไม่มี red flag event (default pass)`);
  }

  // SE-3: Milestone Discipline (4%)
  const countableDelays = data.milestones.filter(m => {
    if (!m.completedDate || !m.dueDate) return false;
    const isLate = new Date(m.completedDate) > new Date(m.dueDate);
    const countsAsDelay = m.delayReason === 'busy'; // Only 'busy' counts
    return isLate && countsAsDelay;
  });
  if (countableDelays.length === 0) {
    score += 4;
    details.push(`✓ Milestone Discipline: ไม่มี delay ที่นับ`);
  } else {
    details.push(`✗ Milestone Discipline: ${countableDelays.length} delays (tolerance = 0)`);
  }

  return { score, details };
}

export function calculateTotalScore(data: GMKPIData): {
  financial: { score: number; gateTriggered: boolean; details: string };
  operational: { score: number; criticalFail: boolean; details: string[] };
  people: { score: number; details: string[] };
  strategic: { score: number; details: string[] };
  total: number;
  bonusMonths: number;
  bonusTier: string;
  eligible: boolean;
} {
  const financial = calculateFinancialScore(data.financial);
  const operational = calculateOperationalScore(data.operational);
  const people = calculatePeopleScore(data.people);
  const strategic = calculateStrategicScore(data.strategic);

  // If gate triggered, total = 0
  const total = financial.gateTriggered || operational.criticalFail
    ? 0
    : financial.score + operational.score + people.score + strategic.score;

  // Determine bonus tier
  let bonusMonths = 0;
  let bonusTier = 'FAIL';

  if (total >= 110 && data.financial.ebitdaGrowth > 120) {
    bonusMonths = 3;
    bonusTier = 'SUPERSTAR';
  } else if (total >= 90) {
    bonusMonths = 2;
    bonusTier = 'TARGET';
  } else if (total >= 75) {
    bonusMonths = 1;
    bonusTier = 'STANDARD';
  }

  return {
    financial: { score: financial.score, gateTriggered: financial.gateTriggered, details: financial.details },
    operational: { score: operational.score, criticalFail: operational.criticalFail, details: operational.details },
    people: { score: people.score, details: people.details },
    strategic: { score: strategic.score, details: strategic.details },
    total,
    bonusMonths,
    bonusTier,
    eligible: total >= 75,
  };
}

// ═══════════════════════════════════════════════════════════════════
// DEFAULT DATA
// ═══════════════════════════════════════════════════════════════════

export const DEFAULT_DATA: GMKPIData = {
  gmName: '',
  fiscalYear: 'FY2026',
  financial: {
    revenueTarget: 120,
    revenueActual: 0,
    ebitdaTarget: 23.75, // midpoint of 22.5-25%
    ebitdaActual: 0,
    ebitdaGrowth: 0,
  },
  operational: {
    escalations: [],
    decisionLogCount: 0,
    decisionLogAuditPassed: false,
    slaComplianceRate: 0,
    hasCriticalFail: false,
  },
  people: {
    managerInterviews: [],
    ownershipIncidents: [],
    underperformerActions: [],
  },
  strategic: {
    projects: [],
    adjustmentEvents: [],
    milestones: [],
  },
};
