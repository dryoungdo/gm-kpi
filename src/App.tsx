import { useState, useEffect } from 'react';
import {
  TrendingUp,
  AlertTriangle,
  Target,
  Users,
  Settings,
  Printer,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  GMKPIData,
  DEFAULT_DATA,
  calculateTotalScore,
  WEIGHTS,
  BONUS_MATRIX,
  EscalationEntry,
  ManagerInterview,
  UnderperformerAction,
  StrategicProject,
} from './types';

// ═══════════════════════════════════════════════════════════════════
// HELPER COMPONENTS
// ═══════════════════════════════════════════════════════════════════

function ScoreGauge({ score, maxScore, label, color }: {
  score: number;
  maxScore: number;
  label: string;
  color: string;
}) {
  const percent = (score / maxScore) * 100;

  return (
    <div className="text-center">
      <div className="relative w-24 h-24 mx-auto">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke="currentColor"
            strokeWidth="8"
            fill="none"
            className="text-slate-700"
          />
          <circle
            cx="48"
            cy="48"
            r="40"
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeDasharray={`${percent * 2.51} 251`}
            className="transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-xl font-bold text-white">{score.toFixed(1)}</span>
        </div>
      </div>
      <p className="text-sm text-slate-400 mt-2">{label}</p>
      <p className="text-xs text-slate-500">/ {maxScore} pts</p>
    </div>
  );
}

function SectionHeader({ title, weight, icon: Icon, expanded, onToggle }: {
  title: string;
  weight: number;
  icon: React.ElementType;
  expanded: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      onClick={onToggle}
      className="w-full flex items-center justify-between p-4 bg-slate-800 rounded-t-xl hover:bg-slate-700 transition-colors"
    >
      <div className="flex items-center gap-3">
        <Icon className="text-cyan-400" size={24} />
        <span className="font-bold text-lg text-white">{title}</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-yellow-400 font-bold text-xl">{weight}%</span>
        {expanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
      </div>
    </button>
  );
}

function InputField({ label, value, onChange, type = 'number', suffix, placeholder, disabled }: {
  label: string;
  value: string | number;
  onChange: (value: string) => void;
  type?: string;
  suffix?: string;
  placeholder?: string;
  disabled?: boolean;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-slate-400">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-cyan-500 disabled:opacity-50"
        />
        {suffix && <span className="text-slate-400 text-sm">{suffix}</span>}
      </div>
    </div>
  );
}

function StatusBadge({ status, label }: { status: 'pass' | 'fail' | 'warning'; label: string }) {
  const colors = {
    pass: 'bg-green-500/20 text-green-400 border-green-500/30',
    fail: 'bg-red-500/20 text-red-400 border-red-500/30',
    warning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  };

  return (
    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${colors[status]}`}>
      {label}
    </span>
  );
}

// ═══════════════════════════════════════════════════════════════════
// MAIN APP
// ═══════════════════════════════════════════════════════════════════

function App() {
  const [data, setData] = useState<GMKPIData>(() => {
    const saved = localStorage.getItem('gm-kpi-data');
    return saved ? JSON.parse(saved) : DEFAULT_DATA;
  });

  const [expandedSections, setExpandedSections] = useState({
    financial: true,
    operational: true,
    people: true,
    strategic: true,
  });

  // Auto-save to localStorage
  useEffect(() => {
    localStorage.setItem('gm-kpi-data', JSON.stringify(data));
  }, [data]);

  // Calculate scores
  const scores = calculateTotalScore(data);

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const handleReset = () => {
    if (confirm('รีเซ็ตข้อมูลทั้งหมด?')) {
      setData(DEFAULT_DATA);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // ═══════════════════════════════════════════════════════════════════
  // FINANCIAL HANDLERS
  // ═══════════════════════════════════════════════════════════════════

  const updateFinancial = (field: string, value: string) => {
    setData(prev => ({
      ...prev,
      financial: { ...prev.financial, [field]: parseFloat(value) || 0 },
    }));
  };

  // ═══════════════════════════════════════════════════════════════════
  // OPERATIONAL HANDLERS
  // ═══════════════════════════════════════════════════════════════════

  const addEscalation = () => {
    const newEntry: EscalationEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      description: '',
      isUnnecessary: true,
    };
    setData(prev => ({
      ...prev,
      operational: {
        ...prev.operational,
        escalations: [...prev.operational.escalations, newEntry],
      },
    }));
  };

  const updateEscalation = (id: string, field: string, value: string | boolean) => {
    setData(prev => ({
      ...prev,
      operational: {
        ...prev.operational,
        escalations: prev.operational.escalations.map(e =>
          e.id === id ? { ...e, [field]: value } : e
        ),
      },
    }));
  };

  const removeEscalation = (id: string) => {
    setData(prev => ({
      ...prev,
      operational: {
        ...prev.operational,
        escalations: prev.operational.escalations.filter(e => e.id !== id),
      },
    }));
  };

  // ═══════════════════════════════════════════════════════════════════
  // PEOPLE HANDLERS
  // ═══════════════════════════════════════════════════════════════════

  const addInterview = () => {
    const newEntry: ManagerInterview = {
      id: Date.now().toString(),
      managerName: '',
      date: new Date().toISOString().split('T')[0],
      score: 0,
    };
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        managerInterviews: [...prev.people.managerInterviews, newEntry],
      },
    }));
  };

  const updateInterview = (id: string, field: string, value: string | number) => {
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        managerInterviews: prev.people.managerInterviews.map(i =>
          i.id === id ? { ...i, [field]: field === 'score' ? parseInt(value as string) : value } : i
        ),
      },
    }));
  };

  const removeInterview = (id: string) => {
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        managerInterviews: prev.people.managerInterviews.filter(i => i.id !== id),
      },
    }));
  };

  const addUnderperformerAction = () => {
    const newEntry: UnderperformerAction = {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      employeeName: '',
      actionType: 'warning',
    };
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        underperformerActions: [...prev.people.underperformerActions, newEntry],
      },
    }));
  };

  const updateUnderperformerAction = (id: string, field: string, value: string) => {
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        underperformerActions: prev.people.underperformerActions.map(a =>
          a.id === id ? { ...a, [field]: value } : a
        ),
      },
    }));
  };

  const removeUnderperformerAction = (id: string) => {
    setData(prev => ({
      ...prev,
      people: {
        ...prev.people,
        underperformerActions: prev.people.underperformerActions.filter(a => a.id !== id),
      },
    }));
  };

  // ═══════════════════════════════════════════════════════════════════
  // STRATEGIC HANDLERS
  // ═══════════════════════════════════════════════════════════════════

  const addProject = () => {
    const newEntry: StrategicProject = {
      id: Date.now().toString(),
      name: '',
      hasClearObjective: false,
      hasOwnership: false,
      hasTimeline: false,
      hasSuccessMetric: false,
    };
    setData(prev => ({
      ...prev,
      strategic: {
        ...prev.strategic,
        projects: [...prev.strategic.projects, newEntry],
      },
    }));
  };

  const updateProject = (id: string, field: string, value: string | boolean) => {
    setData(prev => ({
      ...prev,
      strategic: {
        ...prev.strategic,
        projects: prev.strategic.projects.map(p =>
          p.id === id ? { ...p, [field]: value } : p
        ),
      },
    }));
  };

  const removeProject = (id: string) => {
    setData(prev => ({
      ...prev,
      strategic: {
        ...prev.strategic,
        projects: prev.strategic.projects.filter(p => p.id !== id),
      },
    }));
  };

  // ═══════════════════════════════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════════════════════════════

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="glass rounded-2xl p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                GM KPI SCORECARD
              </h1>
              <p className="text-slate-400 mt-1">Youngdo Clinic Performance Dashboard</p>
            </div>
            <div className="flex flex-col md:flex-row gap-3">
              <InputField
                label="GM Name"
                value={data.gmName}
                onChange={(v) => setData(prev => ({ ...prev, gmName: v }))}
                type="text"
                placeholder="ชื่อ GM"
              />
              <InputField
                label="Fiscal Year"
                value={data.fiscalYear}
                onChange={(v) => setData(prev => ({ ...prev, fiscalYear: v }))}
                type="text"
                placeholder="FY2026"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mt-4 no-print">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 rounded-lg transition-colors"
            >
              <Printer size={18} />
              Print
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg transition-colors"
            >
              <RotateCcw size={18} />
              Reset
            </button>
          </div>
        </header>

        {/* Score Summary */}
        <div className="glass rounded-2xl p-6 mb-6">
          {/* Kill Switch Warning */}
          {(scores.financial.gateTriggered || scores.operational.criticalFail) && (
            <div className="kill-switch-warning rounded-xl p-4 mb-6 flex items-center gap-3">
              <AlertTriangle size={32} className="text-white" />
              <div>
                <p className="font-bold text-lg">BONUS = 0 บาท</p>
                <p className="text-sm opacity-90">
                  {scores.financial.gateTriggered
                    ? 'Financial Gate Triggered: Revenue หรือ EBITDA ต่ำกว่า 80%'
                    : 'Critical Fail: Patient Safety / Fraud / Legal Risk'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
            <ScoreGauge
              score={scores.financial.score}
              maxScore={WEIGHTS.FINANCIAL}
              label="Financial"
              color={scores.financial.gateTriggered ? '#ef4444' : '#10b981'}
            />
            <ScoreGauge
              score={scores.operational.score}
              maxScore={WEIGHTS.OPERATIONAL}
              label="Operational"
              color={scores.operational.criticalFail ? '#ef4444' : '#3b82f6'}
            />
            <ScoreGauge
              score={scores.people.score}
              maxScore={WEIGHTS.PEOPLE}
              label="People"
              color="#8b5cf6"
            />
            <ScoreGauge
              score={scores.strategic.score}
              maxScore={WEIGHTS.STRATEGIC}
              label="Strategic"
              color="#f59e0b"
            />
            <div className="text-center col-span-2 md:col-span-1">
              <div className={`w-24 h-24 mx-auto rounded-full flex items-center justify-center ${
                scores.total >= 90 ? 'bg-green-500/20 border-2 border-green-500' :
                scores.total >= 75 ? 'bg-yellow-500/20 border-2 border-yellow-500' :
                'bg-red-500/20 border-2 border-red-500'
              } score-pulse`}>
                <span className="text-3xl font-bold">{scores.total.toFixed(0)}</span>
              </div>
              <p className="text-lg font-bold mt-2 text-cyan-400">TOTAL</p>
              <p className="text-sm text-slate-400">/ 100 pts</p>
            </div>
          </div>

          {/* Bonus Projection */}
          <div className="mt-6 p-4 rounded-xl bg-slate-800/50 border border-slate-700">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <p className="text-slate-400 text-sm">Bonus Projection</p>
                <p className={`text-2xl font-bold ${
                  scores.bonusTier === 'SUPERSTAR' ? 'text-green-400' :
                  scores.bonusTier === 'TARGET' ? 'text-blue-400' :
                  scores.bonusTier === 'STANDARD' ? 'text-yellow-400' :
                  'text-red-400'
                }`}>
                  {scores.bonusMonths} Month{scores.bonusMonths !== 1 ? 's' : ''}
                </p>
              </div>
              <div className="flex gap-2">
                {Object.entries(BONUS_MATRIX).map(([key, tier]) => (
                  <div
                    key={key}
                    className={`px-3 py-2 rounded-lg text-center text-sm ${
                      scores.bonusTier === key
                        ? 'bg-cyan-500/30 border border-cyan-500'
                        : 'bg-slate-700/50'
                    }`}
                  >
                    <p className="font-bold">{tier.months}M</p>
                    <p className="text-xs text-slate-400">{tier.min}-{tier.max === 999 ? '∞' : tier.max}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 1. FINANCIAL SECTION */}
        <div className="glass rounded-2xl mb-6 overflow-hidden">
          <SectionHeader
            title="1. FINANCIAL & BUSINESS"
            weight={WEIGHTS.FINANCIAL}
            icon={TrendingUp}
            expanded={expandedSections.financial}
            onToggle={() => toggleSection('financial')}
          />
          {expandedSections.financial && (
            <div className="p-6 space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Revenue */}
                <div className="space-y-4">
                  <h3 className="font-bold text-cyan-400">Revenue</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Target"
                      value={data.financial.revenueTarget}
                      onChange={(v) => updateFinancial('revenueTarget', v)}
                      suffix="MB"
                    />
                    <InputField
                      label="Actual"
                      value={data.financial.revenueActual}
                      onChange={(v) => updateFinancial('revenueActual', v)}
                      suffix="MB"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                    <span className="text-slate-400">Achievement</span>
                    <span className={`font-bold text-lg ${
                      (data.financial.revenueActual / data.financial.revenueTarget * 100) >= 90 ? 'text-green-400' :
                      (data.financial.revenueActual / data.financial.revenueTarget * 100) >= 80 ? 'text-yellow-400' :
                      'text-red-400'
                    }`}>
                      {data.financial.revenueTarget > 0
                        ? ((data.financial.revenueActual / data.financial.revenueTarget) * 100).toFixed(1)
                        : 0}%
                    </span>
                  </div>
                </div>

                {/* EBITDA */}
                <div className="space-y-4">
                  <h3 className="font-bold text-cyan-400">EBITDA Margin</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="Target"
                      value={data.financial.ebitdaTarget}
                      onChange={(v) => updateFinancial('ebitdaTarget', v)}
                      suffix="%"
                    />
                    <InputField
                      label="Actual"
                      value={data.financial.ebitdaActual}
                      onChange={(v) => updateFinancial('ebitdaActual', v)}
                      suffix="%"
                    />
                  </div>
                  <InputField
                    label="EBITDA Growth (YoY)"
                    value={data.financial.ebitdaGrowth}
                    onChange={(v) => updateFinancial('ebitdaGrowth', v)}
                    suffix="%"
                  />
                </div>
              </div>

              {/* Scoring Logic */}
              <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Scoring Logic:</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <span className="px-2 py-1 bg-red-500/20 text-red-400 rounded">&lt;80% = 0 pts (GATE)</span>
                  <span className="px-2 py-1 bg-yellow-500/20 text-yellow-400 rounded">80-89% = 22.5 pts</span>
                  <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded">≥90% = 45 pts</span>
                </div>
                <p className="mt-3 text-sm">
                  <span className={scores.financial.gateTriggered ? 'text-red-400' : 'text-green-400'}>
                    {scores.financial.details}
                  </span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 2. OPERATIONAL SECTION */}
        <div className="glass rounded-2xl mb-6 overflow-hidden">
          <SectionHeader
            title="2. OPERATIONAL EXCELLENCE"
            weight={WEIGHTS.OPERATIONAL}
            icon={Settings}
            expanded={expandedSections.operational}
            onToggle={() => toggleSection('operational')}
          />
          {expandedSections.operational && (
            <div className="p-6 space-y-6">
              {/* Critical Fail */}
              <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={data.operational.hasCriticalFail}
                    onChange={(e) => setData(prev => ({
                      ...prev,
                      operational: { ...prev.operational, hasCriticalFail: e.target.checked },
                    }))}
                    className="w-5 h-5 rounded border-red-500"
                  />
                  <span className="text-red-400 font-bold">Critical Fail (Patient Safety / Fraud / Legal Risk)</span>
                </label>
              </div>

              {/* Escalations */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-cyan-400">Unnecessary Escalations (≤2/Q = Pass)</h3>
                  <button
                    onClick={addEscalation}
                    className="flex items-center gap-2 px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors no-print"
                  >
                    <Plus size={16} />
                    Add
                  </button>
                </div>
                {data.operational.escalations.map((esc) => (
                  <div key={esc.id} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                    <input
                      type="date"
                      value={esc.date}
                      onChange={(e) => updateEscalation(esc.id, 'date', e.target.value)}
                      className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                    />
                    <input
                      type="text"
                      value={esc.description}
                      onChange={(e) => updateEscalation(esc.id, 'description', e.target.value)}
                      placeholder="รายละเอียด"
                      className="flex-1 px-3 py-2 bg-slate-600 rounded-lg text-white"
                    />
                    <select
                      value={esc.isUnnecessary ? 'unnecessary' : 'necessary'}
                      onChange={(e) => updateEscalation(esc.id, 'isUnnecessary', e.target.value === 'unnecessary')}
                      className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                    >
                      <option value="unnecessary">Unnecessary</option>
                      <option value="necessary">Necessary</option>
                    </select>
                    <button
                      onClick={() => removeEscalation(esc.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg no-print"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <StatusBadge
                  status={data.operational.escalations.filter(e => e.isUnnecessary).length <= 2 ? 'pass' : 'fail'}
                  label={`${data.operational.escalations.filter(e => e.isUnnecessary).length}/2 Unnecessary`}
                />
              </div>

              {/* Decision Log */}
              <div className="grid md:grid-cols-2 gap-4">
                <InputField
                  label="Decision Log Entries (≥10/month)"
                  value={data.operational.decisionLogCount}
                  onChange={(v) => setData(prev => ({
                    ...prev,
                    operational: { ...prev.operational, decisionLogCount: parseInt(v) || 0 },
                  }))}
                />
                <div className="flex flex-col gap-1">
                  <label className="text-sm text-slate-400">Audit Status</label>
                  <select
                    value={data.operational.decisionLogAuditPassed ? 'passed' : 'failed'}
                    onChange={(e) => setData(prev => ({
                      ...prev,
                      operational: { ...prev.operational, decisionLogAuditPassed: e.target.value === 'passed' },
                    }))}
                    className="px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white"
                  >
                    <option value="passed">Audit Passed</option>
                    <option value="failed">Audit Failed</option>
                  </select>
                </div>
              </div>

              {/* SLA */}
              <InputField
                label="SLA Compliance Rate (≥90% = Pass)"
                value={data.operational.slaComplianceRate}
                onChange={(v) => setData(prev => ({
                  ...prev,
                  operational: { ...prev.operational, slaComplianceRate: parseFloat(v) || 0 },
                }))}
                suffix="%"
              />

              {/* Score Details */}
              <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Score Breakdown:</p>
                <ul className="space-y-1 text-sm">
                  {scores.operational.details.map((detail, i) => (
                    <li key={i} className={detail.startsWith('✓') ? 'text-green-400' : detail.startsWith('✗') ? 'text-red-400' : 'text-yellow-400'}>
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* 3. PEOPLE SECTION */}
        <div className="glass rounded-2xl mb-6 overflow-hidden">
          <SectionHeader
            title="3. PEOPLE & LEADERSHIP"
            weight={WEIGHTS.PEOPLE}
            icon={Users}
            expanded={expandedSections.people}
            onToggle={() => toggleSection('people')}
          />
          {expandedSections.people && (
            <div className="p-6 space-y-6">
              {/* Manager Interviews */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-cyan-400">Manager Interviews (3/Quarter)</h3>
                  <button
                    onClick={addInterview}
                    className="flex items-center gap-2 px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors no-print"
                  >
                    <Plus size={16} />
                    Add Interview
                  </button>
                </div>
                {data.people.managerInterviews.map((interview) => (
                  <div key={interview.id} className="p-4 bg-slate-700/50 rounded-lg space-y-3">
                    <div className="flex items-center gap-3">
                      <input
                        type="text"
                        value={interview.managerName}
                        onChange={(e) => updateInterview(interview.id, 'managerName', e.target.value)}
                        placeholder="ชื่อ Manager"
                        className="flex-1 px-3 py-2 bg-slate-600 rounded-lg text-white"
                      />
                      <input
                        type="date"
                        value={interview.date}
                        onChange={(e) => updateInterview(interview.id, 'date', e.target.value)}
                        className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                      />
                      <select
                        value={interview.score}
                        onChange={(e) => updateInterview(interview.id, 'score', e.target.value)}
                        className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                      >
                        <option value={0}>0% - Fail (GM told me / Cannot explain)</option>
                        <option value={50}>50% - Partial (Weak logic)</option>
                        <option value={100}>100% - Pass (Clear explanation, GM only approved)</option>
                      </select>
                      <button
                        onClick={() => removeInterview(interview.id)}
                        className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg no-print"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Underperformer Actions */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-cyan-400">Underperformer Actions</h3>
                  <button
                    onClick={addUnderperformerAction}
                    className="flex items-center gap-2 px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors no-print"
                  >
                    <Plus size={16} />
                    Add Action
                  </button>
                </div>
                {data.people.underperformerActions.map((action) => (
                  <div key={action.id} className="flex items-center gap-3 p-3 bg-slate-700/50 rounded-lg">
                    <input
                      type="date"
                      value={action.date}
                      onChange={(e) => updateUnderperformerAction(action.id, 'date', e.target.value)}
                      className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                    />
                    <input
                      type="text"
                      value={action.employeeName}
                      onChange={(e) => updateUnderperformerAction(action.id, 'employeeName', e.target.value)}
                      placeholder="ชื่อพนักงาน"
                      className="flex-1 px-3 py-2 bg-slate-600 rounded-lg text-white"
                    />
                    <select
                      value={action.actionType}
                      onChange={(e) => updateUnderperformerAction(action.id, 'actionType', e.target.value)}
                      className="px-3 py-2 bg-slate-600 rounded-lg text-white"
                    >
                      <option value="warning">Warning Letter (Valid)</option>
                      <option value="role_change">Role Change (Valid)</option>
                      <option value="termination">Termination (Valid)</option>
                      <option value="verbal">Verbal Only (Invalid)</option>
                      <option value="coaching">Coaching No PIP (Invalid)</option>
                    </select>
                    <button
                      onClick={() => removeUnderperformerAction(action.id)}
                      className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg no-print"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
                <p className="text-xs text-slate-500">
                  Valid actions: Warning Letter (with PIP), Role Adjustment, Termination
                </p>
              </div>

              {/* Score Details */}
              <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Score Breakdown:</p>
                <ul className="space-y-1 text-sm">
                  {scores.people.details.map((detail, i) => (
                    <li key={i} className={detail.startsWith('✓') ? 'text-green-400' : detail.startsWith('✗') ? 'text-red-400' : 'text-yellow-400'}>
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* 4. STRATEGIC SECTION */}
        <div className="glass rounded-2xl mb-6 overflow-hidden">
          <SectionHeader
            title="4. STRATEGIC EXECUTION"
            weight={WEIGHTS.STRATEGIC}
            icon={Target}
            expanded={expandedSections.strategic}
            onToggle={() => toggleSection('strategic')}
          />
          {expandedSections.strategic && (
            <div className="p-6 space-y-6">
              {/* Strategic Projects */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-cyan-400">Strategic Projects (4/4 Checklist = Pass)</h3>
                  <button
                    onClick={addProject}
                    className="flex items-center gap-2 px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 rounded-lg transition-colors no-print"
                  >
                    <Plus size={16} />
                    Add Project
                  </button>
                </div>
                {data.strategic.projects.map((project) => {
                  const checkCount = [
                    project.hasClearObjective,
                    project.hasOwnership,
                    project.hasTimeline,
                    project.hasSuccessMetric,
                  ].filter(Boolean).length;

                  return (
                    <div key={project.id} className="p-4 bg-slate-700/50 rounded-lg space-y-3">
                      <div className="flex items-center gap-3">
                        <input
                          type="text"
                          value={project.name}
                          onChange={(e) => updateProject(project.id, 'name', e.target.value)}
                          placeholder="Project Name"
                          className="flex-1 px-3 py-2 bg-slate-600 rounded-lg text-white"
                        />
                        <StatusBadge
                          status={checkCount === 4 ? 'pass' : 'fail'}
                          label={`${checkCount}/4`}
                        />
                        <button
                          onClick={() => removeProject(project.id)}
                          className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg no-print"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {[
                          { key: 'hasClearObjective', label: 'Clear Objective' },
                          { key: 'hasOwnership', label: 'Has Owner' },
                          { key: 'hasTimeline', label: 'Has Timeline' },
                          { key: 'hasSuccessMetric', label: 'Success Metric' },
                        ].map((check) => (
                          <label key={check.key} className="flex items-center gap-2 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={project[check.key as keyof StrategicProject] as boolean}
                              onChange={(e) => updateProject(project.id, check.key, e.target.checked)}
                              className="w-4 h-4 rounded"
                            />
                            <span className="text-sm text-slate-300">{check.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Score Details */}
              <div className="p-4 rounded-lg bg-slate-800/50 border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Score Breakdown:</p>
                <ul className="space-y-1 text-sm">
                  {scores.strategic.details.map((detail, i) => (
                    <li key={i} className={detail.startsWith('✓') ? 'text-green-400' : detail.startsWith('✗') ? 'text-red-400' : 'text-yellow-400'}>
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <footer className="text-center text-slate-500 text-sm py-4">
          <p>GM KPI Scorecard v1.0 | Youngdo Clinic</p>
          <p className="text-xs mt-1">Data saved locally in browser</p>
        </footer>
      </div>
    </div>
  );
}

export default App;
