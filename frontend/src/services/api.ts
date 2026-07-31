import axios from 'axios'
import { ComplaintData, RiskAssessment, Completeness } from '../types'

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL })

export interface AIResponse {
  complaint_data: ComplaintData
  risk_assessment: RiskAssessment
  completeness: Completeness
  message: string
  session_id: string
}

export const sendChatMessage = (
  message: string,
  sessionId: string,
  existingComplaint: ComplaintData | null,
): Promise<AIResponse> =>
  api
    .post<AIResponse>('/chat', {
      message,
      session_id: sessionId,
      existing_complaint: existingComplaint,
    })
    .then((r) => r.data)

export const uploadDocument = (
  file: File,
  sessionId: string,
  onProgress?: (pct: number) => void,
): Promise<AIResponse> => {
  const form = new FormData()
  form.append('file', file)
  form.append('session_id', sessionId)
  return api
    .post<AIResponse>('/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
      onUploadProgress: (e) => {
        if (e.total && onProgress) onProgress(Math.round((e.loaded * 100) / e.total))
      },
    })
    .then((r) => r.data)
}

export interface SavedComplaint {
  id: string
  complaint_source: string | null
  customer_name: string | null
  product_name: string | null
  product_strength: string | null
  batch_number: string | null
  manufacturing_date: string | null
  expiry_date: string | null
  quantity_affected: string | null
  complaint_type: string | null
  complaint_date: string | null
  description: string | null
  severity: string | null
  priority: string | null
  risk_score: number | null
  regulatory_reportable: boolean | null
  suggested_action: string | null
  root_cause_hypothesis: string | null
  capa_recommendation: string | null
  complaint_summary: string | null
  status: string
  created_at: string
}

export const getComplaints = async (): Promise<SavedComplaint[]> => {
  const r = await api.get<SavedComplaint[]>('/complaints')
  return r.data
}

export const saveComplaint = (
  complaintData: ComplaintData,
  risk: RiskAssessment | null,
): Promise<{ id: string }> =>
  api
    .post('/complaints', {
      ...complaintData,
      severity: risk?.severity,
      priority: risk?.priority,
      risk_score: risk?.risk_score,
      regulatory_reportable: risk?.regulatory_reportability,
      suggested_action: risk?.suggested_action,
      root_cause_hypothesis: risk?.root_cause_hypothesis,
      capa_recommendation: risk?.capa_recommendation,
      complaint_summary: risk?.complaint_summary,
    })
    .then((r) => r.data)
