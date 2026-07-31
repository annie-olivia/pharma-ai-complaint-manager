import React, { useState } from 'react'
import { ChevronDown, ChevronUp, ShieldAlert, Zap, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { useAppSelector } from '../../hooks/useAppDispatch'

const severityConfig: Record<string, { color: string; bg: string; border: string; icon: React.ReactNode }> = {
  Critical: {
    color: 'text-red-700',
    bg: 'bg-red-100',
    border: 'border-red-200',
    icon: <ShieldAlert size={13} className="text-red-600" />,
  },
  Major: {
    color: 'text-amber-700',
    bg: 'bg-amber-100',
    border: 'border-amber-200',
    icon: <AlertTriangle size={13} className="text-amber-600" />,
  },
  Minor: {
    color: 'text-green-700',
    bg: 'bg-green-100',
    border: 'border-green-200',
    icon: <CheckCircle2 size={13} className="text-green-600" />,
  },
}

const RiskAssessment: React.FC = () => {
  const { assessment, completeness } = useAppSelector((s) => s.riskAssessment)
  const [expanded, setExpanded] = useState(true)

  if (!assessment) return null

  const sev = severityConfig[assessment.severity] ?? severityConfig['Major']

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      {/* Header */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-indigo-500" />
          <span className="text-[11px] font-bold text-gray-600 uppercase tracking-widest">
            Risk Assessment
          </span>
        </div>
        {expanded ? <ChevronUp size={14} className="text-gray-400" /> : <ChevronDown size={14} className="text-gray-400" />}
      </button>

      {expanded && (
        <div className="px-4 py-3 space-y-3">
          {/* Severity + Priority badges */}
          <div className="flex gap-2 flex-wrap">
            <span
              className={`flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full border ${sev.bg} ${sev.color} ${sev.border}`}
            >
              {sev.icon}
              {assessment.severity} Severity
            </span>
            <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-indigo-50 text-indigo-700 border-indigo-200">
              {assessment.priority} Priority
            </span>
            {assessment.regulatory_reportability && (
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full border bg-red-50 text-red-700 border-red-200">
                Regulatory Report Required
              </span>
            )}
          </div>

          {/* Risk Score */}
          <div>
            <div className="flex justify-between text-[10px] text-gray-500 mb-1">
              <span className="font-semibold uppercase tracking-widest">Risk Score</span>
              <span className="font-bold text-gray-700">{assessment.risk_score}/10</span>
            </div>
            <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${
                  assessment.risk_score >= 8
                    ? 'bg-red-500'
                    : assessment.risk_score >= 5
                    ? 'bg-amber-500'
                    : 'bg-green-500'
                }`}
                style={{ width: `${assessment.risk_score * 10}%` }}
              />
            </div>
          </div>

          {/* Complaint Summary */}
          <InfoBlock label="Complaint Summary" text={assessment.complaint_summary} />

          {/* Suggested Action */}
          <InfoBlock label="Suggested Action" text={assessment.suggested_action} />

          {/* Root Cause Hypothesis */}
          <InfoBlock label="Root Cause Hypothesis" text={assessment.root_cause_hypothesis} />

          {/* CAPA Recommendation */}
          <InfoBlock label="CAPA Recommendation" text={assessment.capa_recommendation} />

          {/* Completeness */}
          {completeness && (
            <div>
              <div className="flex justify-between text-[10px] text-gray-500 mb-1">
                <span className="font-semibold uppercase tracking-widest">Completeness</span>
                <span className="font-bold text-gray-700">{completeness.completeness_score}%</span>
              </div>
              <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    completeness.completeness_score === 100
                      ? 'bg-green-500'
                      : completeness.completeness_score >= 70
                      ? 'bg-amber-400'
                      : 'bg-red-400'
                  }`}
                  style={{ width: `${completeness.completeness_score}%` }}
                />
              </div>
              {completeness.missing_fields.length > 0 && (
                <p className="text-[10px] text-amber-600 mt-1">
                  Missing: {completeness.missing_fields.map((f) => f.replace(/_/g, ' ')).join(', ')}
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

const InfoBlock: React.FC<{ label: string; text: string }> = ({ label, text }) => (
  <div>
    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest mb-1">{label}</p>
    <p className="text-xs text-gray-700 leading-relaxed">{text}</p>
  </div>
)

export default RiskAssessment
