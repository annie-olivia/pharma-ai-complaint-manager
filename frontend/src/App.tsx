import React, { useState } from 'react'
import { PlusCircle, ClipboardList } from 'lucide-react'
import ComplaintForm from './components/ComplaintForm/ComplaintForm'
import CoPilot from './components/CoPilot/CoPilot'
import ComplaintsHistory from './components/ComplaintsHistory/ComplaintsHistory'

type View = 'log' | 'history'

const App: React.FC = () => {
  const [view, setView] = useState<View>('log')

  return (
    <div className="flex flex-col h-screen bg-slate-100">
      {/* Top bar */}
      <header className="flex-shrink-0 h-12 bg-white border-b border-gray-200 px-5 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <span className="text-indigo-600 font-bold text-lg tracking-tight">CMS</span>
          <span className="w-px h-4 bg-gray-200" />
          <span className="text-[11px] font-semibold text-gray-500 uppercase tracking-widest">
            Quality Management System
          </span>
        </div>

        {/* Nav tabs */}
        <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setView('log')}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${
              view === 'log'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <PlusCircle size={13} />
            Log Complaint
          </button>
          <button
            onClick={() => setView('history')}
            className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md transition-colors ${
              view === 'history'
                ? 'bg-white text-indigo-600 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <ClipboardList size={13} />
            History
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400" />
          <span className="text-[11px] text-gray-500">AI Online</span>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 flex gap-3 p-3 overflow-hidden">
        {view === 'log' ? (
          <>
            {/* Left — Log Complaint form */}
            <div className="w-[48%] flex-shrink-0 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
              <ComplaintForm />
            </div>
            {/* Right — AI Co-Pilot */}
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
              <CoPilot />
            </div>
          </>
        ) : (
          <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden flex flex-col">
            <ComplaintsHistory />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
