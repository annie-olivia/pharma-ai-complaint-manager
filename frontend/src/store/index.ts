import { configureStore } from '@reduxjs/toolkit'
import complaintReducer from './complaintSlice'
import riskAssessmentReducer from './riskAssessmentSlice'
import chatReducer from './chatSlice'

export const store = configureStore({
  reducer: {
    complaint: complaintReducer,
    riskAssessment: riskAssessmentReducer,
    chat: chatReducer,
  },
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
