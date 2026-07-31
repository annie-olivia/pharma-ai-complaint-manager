export interface ComplaintData {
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
}

export interface RiskAssessment {
  severity: string
  priority: string
  risk_score: number
  regulatory_reportability: boolean
  suggested_action: string
  root_cause_hypothesis: string
  capa_recommendation: string
  complaint_summary: string
}

export interface Completeness {
  is_complete: boolean
  missing_fields: string[]
  completeness_score: number
  message: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

export type UploadStatus = 'idle' | 'uploading' | 'success' | 'error'
