import React, { useRef, useEffect, useState } from 'react'
import { Send, Bot } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch'
import {
  addMessage,
  setLoading,
  setError,
} from '../../store/chatSlice'
import { updateComplaint } from '../../store/complaintSlice'
import { updateRiskAssessment, updateCompleteness } from '../../store/riskAssessmentSlice'
import { sendChatMessage } from '../../services/api'
import { ChatMessage } from '../../types'

const ChatInterface: React.FC = () => {
  const dispatch = useAppDispatch()
  const { messages, isLoading, sessionId, error } = useAppSelector((s) => s.chat)
  const complaint = useAppSelector((s) => s.complaint)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  const hasComplaintData = Object.values(complaint).some((v) => v !== null)

  const handleSend = async () => {
    const text = input.trim()
    if (!text || isLoading) return

    const userMsg: ChatMessage = {
      id: Math.random().toString(36).slice(2),
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    }
    dispatch(addMessage(userMsg))
    setInput('')
    dispatch(setLoading(true))

    try {
      const result = await sendChatMessage(text, sessionId, hasComplaintData ? complaint : null)

      dispatch(updateComplaint(result.complaint_data))
      if (result.risk_assessment && Object.keys(result.risk_assessment).length > 0) {
        dispatch(updateRiskAssessment(result.risk_assessment as any))
      }
      if (result.completeness && Object.keys(result.completeness).length > 0) {
        dispatch(updateCompleteness(result.completeness as any))
      }

      const aiMsg: ChatMessage = {
        id: Math.random().toString(36).slice(2),
        role: 'assistant',
        content: result.message,
        timestamp: new Date().toISOString(),
      }
      dispatch(addMessage(aiMsg))
    } catch (err: any) {
      dispatch(setError(err?.response?.data?.detail ?? 'Failed to get AI response.'))
    } finally {
      dispatch(setLoading(false))
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-3 px-1 py-1 min-h-0">
        {messages.length === 0 && (
          <div className="flex items-start gap-2.5 py-1">
            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-indigo-600" />
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl rounded-tl-none px-3 py-2.5 max-w-[85%]">
              <p className="text-sm text-gray-700">
                Upload a complaint document or describe the issue below. I'll extract the details and populate the form for you.
              </p>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                <Bot size={14} className="text-indigo-600" />
              </div>
            )}
            <div
              className={`rounded-xl px-3 py-2.5 max-w-[85%] text-sm ${
                msg.role === 'user'
                  ? 'bg-indigo-600 text-white rounded-tr-none'
                  : 'bg-gray-50 border border-gray-100 text-gray-700 rounded-tl-none'
              }`}
            >
              {msg.content}
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
              <Bot size={14} className="text-indigo-600" />
            </div>
            <div className="bg-gray-50 border border-gray-100 rounded-xl rounded-tl-none px-3 py-2.5">
              <div className="flex gap-1 items-center">
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="border-t border-gray-100 pt-3 mt-2">
        <div className="flex items-end gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-indigo-300 transition-colors">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask me anything about this complaint…"
            rows={1}
            disabled={isLoading}
            className="flex-1 text-sm bg-transparent border-none outline-none resize-none text-gray-700 placeholder-gray-400 max-h-28 leading-relaxed"
            style={{ minHeight: '24px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="flex-shrink-0 w-8 h-8 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-200 text-white disabled:text-gray-400 flex items-center justify-center transition-colors"
          >
            <Send size={14} />
          </button>
        </div>
        <p className="text-[10px] text-gray-400 text-center mt-1.5">
          AI responses may contain errors. Please verify information.
        </p>
      </div>
    </div>
  )
}

export default ChatInterface
