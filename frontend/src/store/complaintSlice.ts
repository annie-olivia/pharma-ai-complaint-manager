import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { ComplaintData } from '../types'

const emptyComplaint: ComplaintData = {
  complaint_source: null,
  customer_name: null,
  product_name: null,
  product_strength: null,
  batch_number: null,
  manufacturing_date: null,
  expiry_date: null,
  quantity_affected: null,
  complaint_type: null,
  complaint_date: null,
  description: null,
}

const complaintSlice = createSlice({
  name: 'complaint',
  initialState: emptyComplaint,
  reducers: {
    updateComplaint(_state, action: PayloadAction<Partial<ComplaintData>>) {
      return { ...emptyComplaint, ...action.payload }
    },
    resetComplaint() {
      return { ...emptyComplaint }
    },
  },
})

export const { updateComplaint, resetComplaint } = complaintSlice.actions
export default complaintSlice.reducer
