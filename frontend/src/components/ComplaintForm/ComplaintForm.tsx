import React, { useState } from 'react'
import { RotateCcw, Save, CheckCircle, AlertCircle } from 'lucide-react'
import { useAppSelector, useAppDispatch } from '../../hooks/useAppDispatch'
import { resetComplaint } from '../../store/complaintSlice'
import { resetRiskAssessment } from '../../store/riskAssessmentSlice'
import { clearSession } from '../../store/chatSlice'
import { saveComplaint } from '../../services/api'

// ── Reusable field components ──────────────────────────────────────────────────

interface FieldProps {
  label: string
  value: string | null
  type?: 'text' | 'date'
  suffix?: string
}

const Field: React.FC<FieldProps> = ({ label, value, type = 'text', suffix }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
      {label}
    </label>
    <div className="relative">
      <input
        type={type}
        value={value ?? ''}
        readOnly
        placeholder="Awaiting AI extraction..."
        className={`w-full px-3 py-2 text-sm border rounded-md bg-gray-50 placeholder-gray-300 focus:outline-none ${
          value ? 'border-indigo-200 text-gray-800' : 'border-gray-200 text-gray-400'
        } ${suffix ? 'pr-10' : ''}`}
      />
      {suffix && (
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400">
          {suffix}
        </span>
      )}
    </div>
  </div>
)

interface SelectFieldProps {
  label: string
  value: string | null
  options: string[]
}

const SelectField: React.FC<SelectFieldProps> = ({ label, value, options }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
      {label}
    </label>
    <select
      value={value ?? ''}
      disabled
      className={`w-full px-3 py-2 text-sm border rounded-md bg-gray-50 focus:outline-none appearance-none ${
        value ? 'border-indigo-200 text-gray-800' : 'border-gray-200 text-gray-400'
      }`}
    >
      {!value && <option value="">Awaiting AI extraction...</option>}
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  </div>
)

interface TextAreaFieldProps {
  label: string
  value: string | null
}

const TextAreaField: React.FC<TextAreaFieldProps> = ({ label, value }) => (
  <div className="flex flex-col gap-1">
    <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
      {label}
    </label>
    <textarea
      value={value ?? ''}
      readOnly
      rows={4}
      placeholder="Awaiting AI extraction..."
      className={`w-full px-3 py-2 text-sm border rounded-md bg-gray-50 placeholder-gray-300 resize-none focus:outline-none ${
        value ? 'border-indigo-200 text-gray-800' : 'border-gray-200 text-gray-400'
      }`}
    />
  </div>
)

interface SectionHeaderProps {
  number: number
  title: string
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ number, title }) => (
  <div className="flex items-center gap-2 mb-3">
    <span className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-600 text-[10px] font-bold flex items-center justify-center flex-shrink-0">
      {number}
    </span>
    <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{title}</span>
  </div>
)

// ── Main component ─────────────────────────────────────────────────────────────

const ComplaintForm: React.FC = () => {
  const dispatch = useAppDispatch()
  const complaint = useAppSelector((s) => s.complaint)
  const risk = useAppSelector((s) => s.riskAssessment.assessment)
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')

  const handleReset = () => {
    dispatch(resetComplaint())
    dispatch(resetRiskAssessment())
    dispatch(clearSession())
    setSaveStatus('idle')
  }

  const handleSave = async () => {
    setSaveStatus('saving')
    try {
      await saveComplaint(complaint, risk)
      setSaveStatus('saved')
      setTimeout(() => setSaveStatus('idle'), 3000)
    } catch {
      setSaveStatus('error')
      setTimeout(() => setSaveStatus('idle'), 3000)
    }
  }

  const hasData = Object.values(complaint).some((v) => v !== null)

  const severityColor: Record<string, string> = {
    Critical: 'bg-red-100 text-red-700 border-red-200',
    Major: 'bg-amber-100 text-amber-700 border-amber-200',
    Minor: 'bg-green-100 text-green-700 border-green-200',
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-base font-semibold text-gray-800">Log Customer Complaint</h1>
            <p className="text-[11px] text-indigo-500 font-medium mt-0.5">
              API &amp; FDF Quality Assurance Module
            </p>
          </div>
          <span
            className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${
              risk?.severity
                ? severityColor[risk.severity] ?? 'bg-amber-100 text-amber-700 border-amber-200'
                : 'bg-amber-100 text-amber-700 border-amber-200'
            }`}
          >
            {risk?.severity ? `${risk.severity} Risk` : 'Pending Triage'}
          </span>
        </div>
      </div>

      {/* Form body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
        {/* Section 1 */}
        <div>
          <SectionHeader number={1} title="Origin & Customer Details" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Complaint Source" value={complaint.complaint_source} />
            <Field label="Customer Name" value={complaint.customer_name} />
          </div>
        </div>

        {/* Section 2 */}
        <div>
          <SectionHeader number={2} title="Product & Batch Identification" />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Product Name" value={complaint.product_name} />
            <Field label="Product Strength / Grade" value={complaint.product_strength} />
            <Field label="Batch / Lot Number" value={complaint.batch_number} />
            <Field label="Manufacturing Date" value={complaint.manufacturing_date} type="text" />
            <Field label="Expiry Date" value={complaint.expiry_date} type="text" />
            <Field label="Quantity Affected" value={complaint.quantity_affected} />
          </div>
        </div>

        {/* Section 3 */}
        <div>
          <SectionHeader number={3} title="Complaint Details" />
          <div className="grid grid-cols-2 gap-3 mb-3">
            <SelectField
              label="Complaint Type"
              value={complaint.complaint_type}
              options={['Physical', 'Chemical', 'Microbiological', 'Labeling', 'Packaging', 'Other']}
            />
            <Field label="Complaint Date" value={complaint.complaint_date} type="text" />
          </div>
          <TextAreaField
            label="Detailed Complaint Description"
            value={complaint.description}
          />
        </div>

        {/* Section 4 */}
        <div>
          <SectionHeader number={4} title="Initial Assessment & Priority" />
          <div className="grid grid-cols-2 gap-3">
            <SelectField
              label="Initial Severity"
              value={risk?.severity ?? null}
              options={['Critical', 'Major', 'Minor']}
            />
            <SelectField
              label="Priority"
              value={risk?.priority ?? null}
              options={['High', 'Medium', 'Low']}
            />
          </div>
        </div>
      </div>

      {/* Footer actions */}
      <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-between bg-gray-50/50">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <RotateCcw size={14} />
          Reset Form
        </button>

        <button
          onClick={handleSave}
          disabled={!hasData || saveStatus === 'saving'}
          className={`flex items-center gap-1.5 text-sm font-medium px-4 py-2 rounded-md transition-colors ${
            saveStatus === 'saved'
              ? 'bg-green-600 text-white'
              : saveStatus === 'error'
              ? 'bg-red-500 text-white'
              : hasData
              ? 'bg-indigo-600 hover:bg-indigo-700 text-white'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {saveStatus === 'saving' ? (
            <>
              <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              Saving...
            </>
          ) : saveStatus === 'saved' ? (
            <>
              <CheckCircle size={14} />
              Saved!
            </>
          ) : saveStatus === 'error' ? (
            <>
              <AlertCircle size={14} />
              Error
            </>
          ) : (
            <>
              <Save size={14} />
              Save Complaint
            </>
          )}
        </button>
      </div>
    </div>
  )
}

export default ComplaintForm
