import React, { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileText, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../../hooks/useAppDispatch'
import { setUploadStatus, setUploadProgress, addMessage, setError } from '../../store/chatSlice'
import { updateComplaint } from '../../store/complaintSlice'
import { updateRiskAssessment, updateCompleteness } from '../../store/riskAssessmentSlice'
import { uploadDocument } from '../../services/api'

const DocumentUpload: React.FC = () => {
  const dispatch = useAppDispatch()
  const { uploadStatus, uploadProgress, sessionId } = useAppSelector((s) => s.chat)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [pasteMode, setPasteMode] = useState(false)
  const [pasteText, setPasteText] = useState('')

  const processUpload = useCallback(
    async (file: File) => {
      setSelectedFile(file)
      dispatch(setUploadStatus('uploading'))
      dispatch(setUploadProgress(10))

      try {
        const result = await uploadDocument(file, sessionId, (pct) => {
          dispatch(setUploadProgress(Math.max(pct, 15)))
        })

        dispatch(setUploadProgress(100))
        dispatch(setUploadStatus('success'))
        dispatch(updateComplaint(result.complaint_data))

        if (result.risk_assessment && Object.keys(result.risk_assessment).length > 0) {
          dispatch(updateRiskAssessment(result.risk_assessment as any))
        }
        if (result.completeness && Object.keys(result.completeness).length > 0) {
          dispatch(updateCompleteness(result.completeness as any))
        }

        dispatch(
          addMessage({
            id: Math.random().toString(36).slice(2),
            role: 'assistant',
            content: result.message,
            timestamp: new Date().toISOString(),
          }),
        )
      } catch (err: any) {
        dispatch(setUploadStatus('error'))
        dispatch(setError(err?.response?.data?.detail ?? 'Document upload failed.'))
      }
    },
    [dispatch, sessionId],
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (accepted) => accepted[0] && processUpload(accepted[0]),
    accept: {
      'application/pdf': ['.pdf'],
      'text/plain': ['.txt'],
      'message/rfc822': ['.eml'],
    },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
  })

  const handlePasteSubmit = async () => {
    if (!pasteText.trim()) return
    const blob = new Blob([pasteText], { type: 'text/plain' })
    const file = new File([blob], 'pasted-complaint.txt', { type: 'text/plain' })
    setPasteMode(false)
    setPasteText('')
    await processUpload(file)
  }

  const isUploading = uploadStatus === 'uploading'

  return (
    <div className="space-y-3">
      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-lg p-5 text-center cursor-pointer transition-colors ${
          isDragActive
            ? 'border-indigo-400 bg-indigo-50'
            : isUploading
            ? 'border-gray-200 bg-gray-50 cursor-not-allowed pointer-events-none'
            : uploadStatus === 'success'
            ? 'border-green-300 bg-green-50'
            : 'border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/30'
        }`}
      >
        <input {...getInputProps()} disabled={isUploading} />
        <Upload
          size={22}
          className={`mx-auto mb-2 ${
            uploadStatus === 'success' ? 'text-green-500' : 'text-gray-400'
          }`}
        />
        {selectedFile && uploadStatus !== 'idle' ? (
          <p className="text-xs text-gray-600 font-medium">{selectedFile.name}</p>
        ) : (
          <>
            <p className="text-xs font-medium text-gray-600">
              Drag &amp; drop complaint document here
            </p>
            <p className="text-[11px] text-gray-400 mt-0.5">or click to browse</p>
          </>
        )}
      </div>

      {/* Extraction progress */}
      {isUploading && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest">
              Extraction Progress
            </span>
            <span className="text-[10px] font-semibold text-indigo-600">{uploadProgress}%</span>
          </div>
          <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-500"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
          <p className="text-[11px] text-gray-500">
            Analyzing document and extracting key details…
          </p>
        </div>
      )}

      {/* OR divider */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px bg-gray-200" />
        <span className="text-xs text-gray-400 font-medium">OR</span>
        <div className="flex-1 h-px bg-gray-200" />
      </div>

      {/* Paste text */}
      {pasteMode ? (
        <div className="space-y-2">
          <textarea
            value={pasteText}
            onChange={(e) => setPasteText(e.target.value)}
            placeholder="Paste complaint email or text here…"
            rows={5}
            className="w-full px-3 py-2 text-sm border border-gray-200 rounded-md focus:outline-none focus:border-indigo-400 resize-none"
            autoFocus
          />
          <div className="flex gap-2">
            <button
              onClick={handlePasteSubmit}
              disabled={!pasteText.trim()}
              className="flex-1 text-xs font-medium py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 disabled:opacity-50 transition-colors"
            >
              Extract from Text
            </button>
            <button
              onClick={() => {
                setPasteMode(false)
                setPasteText('')
              }}
              className="px-3 py-2 text-xs text-gray-500 border border-gray-200 rounded-md hover:bg-gray-50 transition-colors"
            >
              <X size={13} />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setPasteMode(true)}
          className="w-full flex items-center justify-center gap-2 text-xs font-medium text-gray-600 border border-gray-200 rounded-md py-2.5 hover:bg-gray-50 hover:border-gray-300 transition-colors"
        >
          <FileText size={14} />
          Paste Complaint Text / Email
        </button>
      )}

      {/* Supported formats */}
      <p className="text-[10px] text-gray-400 text-center">
        Supported: PDF, TXT, EML · Max file size: 10MB
      </p>
    </div>
  )
}

export default DocumentUpload
