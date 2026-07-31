import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { ChatMessage, UploadStatus } from '../types'

interface ChatState {
  messages: ChatMessage[]
  isLoading: boolean
  sessionId: string
  uploadStatus: UploadStatus
  uploadProgress: number
  error: string | null
}

const generateId = () => Math.random().toString(36).slice(2, 11)

const chatSlice = createSlice({
  name: 'chat',
  initialState: {
    messages: [],
    isLoading: false,
    sessionId: generateId(),
    uploadStatus: 'idle',
    uploadProgress: 0,
    error: null,
  } as ChatState,
  reducers: {
    addMessage(state, action: PayloadAction<ChatMessage>) {
      state.messages.push(action.payload)
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload
      if (action.payload) state.error = null
    },
    setUploadStatus(state, action: PayloadAction<UploadStatus>) {
      state.uploadStatus = action.payload
      if (action.payload === 'idle') state.uploadProgress = 0
    },
    setUploadProgress(state, action: PayloadAction<number>) {
      state.uploadProgress = action.payload
    },
    setError(state, action: PayloadAction<string>) {
      state.error = action.payload
      state.isLoading = false
    },
    clearSession(state) {
      state.messages = []
      state.sessionId = generateId()
      state.error = null
      state.uploadStatus = 'idle'
      state.uploadProgress = 0
    },
  },
})

export const {
  addMessage,
  setLoading,
  setUploadStatus,
  setUploadProgress,
  setError,
  clearSession,
} = chatSlice.actions
export default chatSlice.reducer
