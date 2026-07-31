import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { RiskAssessment, Completeness } from '../types'

interface RiskAssessmentState {
  assessment: RiskAssessment | null
  completeness: Completeness | null
}

const riskAssessmentSlice = createSlice({
  name: 'riskAssessment',
  initialState: { assessment: null, completeness: null } as RiskAssessmentState,
  reducers: {
    updateRiskAssessment(state, action: PayloadAction<RiskAssessment>) {
      state.assessment = action.payload
    },
    updateCompleteness(state, action: PayloadAction<Completeness>) {
      state.completeness = action.payload
    },
    resetRiskAssessment() {
      return { assessment: null, completeness: null }
    },
  },
})

export const { updateRiskAssessment, updateCompleteness, resetRiskAssessment } =
  riskAssessmentSlice.actions
export default riskAssessmentSlice.reducer
