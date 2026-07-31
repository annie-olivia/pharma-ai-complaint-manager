import React from 'react'
import { Sparkles } from 'lucide-react'
import DocumentUpload from './DocumentUpload'
import ChatInterface from './ChatInterface'
import RiskAssessment from './RiskAssessment'

const CoPilot: React.FC = () => {
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles size={16} className="text-indigo-500" />
          <h2 className="text-sm font-semibold text-gray-800">AI Complaint Intake Assistant</h2>
        </div>
        <span className="text-[9px] font-bold text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-0.5 rounded tracking-widest">
          BETA
        </span>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 flex flex-col min-h-0">
        {/* Document upload section */}
        <div className="flex-shrink-0">
          <DocumentUpload />
        </div>

        {/* Divider */}
        <div className="border-t border-gray-100 flex-shrink-0" />

        {/* AI Assistant label */}
        <div className="flex-shrink-0">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">
            AI Assistant
          </p>
        </div>

        {/* Chat — grows to fill space */}
        <div className="flex-1 flex flex-col min-h-[200px]">
          <ChatInterface />
        </div>

        {/* Risk assessment — shown after AI processes */}
        <div className="flex-shrink-0">
          <RiskAssessment />
        </div>
      </div>
    </div>
  )
}

export default CoPilot
