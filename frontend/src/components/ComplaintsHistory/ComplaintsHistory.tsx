import React, { useEffect, useState } from 'react'
import { ChevronDown, ChevronUp, RefreshCw, AlertTriangle, ShieldAlert, CheckCircle2, Inbox } from 'lucide-react'
import { getComplaints, SavedComplaint } from '../../services/api'

// ── Severity styling ───────────────────────────────────────────────────────────

const severityBadge: Record<string, string> = {
  Critical: 'bg-red-100 text-red-700 border-red-200',
  Major:    'bg-amber-100 text-amber-700 border-amber-200',
  Minor:    'bg-green-100 text-green-700 border-green-200',
}

const priorityBadge: Record<string, string> = {
  High:   'bg-red-50 text-red-600 border-red-200',
  Medium: 'bg-amber-50 text-amber-600 border-amber-200',
  Low:    'bg-green-50 text-green-600 border-green-200',
}

const SeverityIcon: React.FC<{ severity: string | null }> = ({ severity }) => {
  if (severity === 'Critical') return <ShieldAlert size={13} className="text-red-600" />
  if (severity === 'Minor')    return <CheckCircle2 size={13} className="text-green-600" />
  return <AlertTriangle size={13} className="text-amber-600" />
}

// ── Detail row (label + value) ─────────────────────────────────────────────────

const Detail: React.FC<{ label: string; value?: string | number | boolean | null }> = ({ label, value }) => {
  if (!value && value !== 0 && value !== false) return null
  return (
    <div>
      <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-0.5">{label}</p>
      <p className="text-xs text-gray-700 leading-relaxed">{String(value)}</p>
    </div>
  )
}

// ── Single complaint row ───────────────────────────────────────────────────────

const ComplaintRow: React.FC<{ complaint: SavedComplaint; index: number }> = ({ complaint, index }) => {
  const [expanded, setExpanded] = useState(false)

  const sev = complaint.severity ?? 'Major'
  const pri = complaint.priority ?? 'High'

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      {/* Summary row */}
      <button
        onClick={() => setExpanded((p) => !p)}
        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
      >
        {/* Index */}
        <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-bold flex items-center justify-center flex-shrink-0">
          {index}
        </span>

        {/* Product + batch */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-gray-800 truncate">
            {complaint.product_name ?? '—'}
            {complaint.product_strength ? ` ${complaint.product_strength}` : ''}
          </p>
          <p className="text-[11px] text-gray-400 truncate">
            {complaint.batch_number ? `Batch: ${complaint.batch_number}` : ''}
            {complaint.customer_name ? ` · ${complaint.customer_name}` : ''}
          </p>
        </div>

        {/* Severity badge */}
        <span className={`flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${severityBadge[sev] ?? severityBadge['Major']}`}>
          <SeverityIcon severity={complaint.severity} />
          {sev}
        </span>

        {/* Priority badge */}
        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${priorityBadge[pri] ?? priorityBadge['High']}`}>
          {pri}
        </span>

        {/* Type */}
        {complaint.complaint_type && (
          <span className="text-[11px] text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full flex-shrink-0 hidden sm:inline">
            {complaint.complaint_type}
          </span>
        )}

        {/* Date */}
        <span className="text-[11px] text-gray-400 flex-shrink-0 hidden md:inline">
          {new Date(complaint.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
        </span>

        {/* Risk score */}
        {complaint.risk_score != null && (
          <span className="text-[11px] font-bold text-gray-500 flex-shrink-0">
            {complaint.risk_score}/10
          </span>
        )}

        {expanded ? <ChevronUp size={14} className="text-gray-400 flex-shrink-0" /> : <ChevronDown size={14} className="text-gray-400 flex-shrink-0" />}
      </button>

      {/* Expanded detail panel */}
      {expanded && (
        <div className="border-t border-gray-100 px-4 py-4 bg-gray-50/50 grid grid-cols-2 gap-x-8 gap-y-4">
          {/* Left column */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Complaint Details</p>
            <Detail label="Complaint Source"    value={complaint.complaint_source} />
            <Detail label="Customer Name"       value={complaint.customer_name} />
            <Detail label="Complaint Date"      value={complaint.complaint_date} />
            <Detail label="Manufacturing Date"  value={complaint.manufacturing_date} />
            <Detail label="Expiry Date"         value={complaint.expiry_date} />
            <Detail label="Quantity Affected"   value={complaint.quantity_affected} />
            <Detail label="Status"              value={complaint.status} />
            {complaint.regulatory_reportable && (
              <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full border bg-red-50 text-red-700 border-red-200">
                Regulatory Report Required
              </span>
            )}
            {complaint.description && (
              <div>
                <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest mb-0.5">Description</p>
                <p className="text-xs text-gray-700 leading-relaxed line-clamp-4">{complaint.description}</p>
              </div>
            )}
          </div>

          {/* Right column — AI assessment */}
          <div className="space-y-3">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">AI Risk Assessment</p>
            <Detail label="Complaint Summary"    value={complaint.complaint_summary} />
            <Detail label="Suggested Action"     value={complaint.suggested_action} />
            <Detail label="Root Cause Hypothesis" value={complaint.root_cause_hypothesis} />
            <Detail label="CAPA Recommendation"  value={complaint.capa_recommendation} />
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main component ─────────────────────────────────────────────────────────────

const ComplaintsHistory: React.FC = () => {
  const [complaints, setComplaints] = useState<SavedComplaint[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getComplaints()
      setComplaints(data)
    } catch {
      setError('Failed to load complaints. Make sure the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex-shrink-0 px-6 py-4 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-gray-800">Complaints History</h2>
          <p className="text-[11px] text-gray-400 mt-0.5">{complaints.length} complaint{complaints.length !== 1 ? 's' : ''} saved</p>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-indigo-600 transition-colors"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          Refresh
        </button>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        {loading && (
          <div className="flex items-center justify-center h-40 text-sm text-gray-400">
            Loading complaints…
          </div>
        )}

        {error && (
          <div className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-lg px-4 py-3">
            {error}
          </div>
        )}

        {!loading && !error && complaints.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 gap-2 text-gray-400">
            <Inbox size={28} />
            <p className="text-sm">No complaints saved yet.</p>
            <p className="text-xs">Log a complaint and click "Save Complaint" to see it here.</p>
          </div>
        )}

        {!loading && !error && complaints.length > 0 && (
          <div className="space-y-2">
            {complaints.map((c, i) => (
              <ComplaintRow key={c.id} complaint={c} index={i + 1} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ComplaintsHistory
