import { UploadCloud, File, CheckCircle2, XCircle, Loader2 } from 'lucide-react'
import { useState, useCallback } from 'react'

type FileUploaderProps = {
  onUploadSuccess: (cid: string) => void
  onUploadError?: (error: string) => void
}

export function FileUploader({ onUploadSuccess, onUploadError }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle')
  const [fileName, setFileName] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const uploadFile = async (file: File) => {
    const jwt = import.meta.env.VITE_PINATA_JWT
    
    if (!jwt) {
      const err = 'Missing Pinata API configuration (VITE_PINATA_JWT).'
      setStatus('error')
      setErrorMsg(err)
      onUploadError?.(err)
      return
    }

    setFileName(file.name)
    setStatus('uploading')
    setErrorMsg(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      
      const res = await fetch('https://api.pinata.cloud/pinning/pinFileToIPFS', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${jwt}`,
        },
        body: formData,
      })

      if (!res.ok) {
        throw new Error('Failed to upload file to IPFS')
      }

      const data = await res.json()
      setStatus('success')
      onUploadSuccess(data.IpfsHash)
    } catch (e: any) {
      const err = e.message || 'Unknown upload error'
      setStatus('error')
      setErrorMsg(err)
      onUploadError?.(err)
    }
  }

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (status === 'uploading' || status === 'success') return

    const file = e.dataTransfer.files?.[0]
    if (file) {
      void uploadFile(file)
    }
  }, [status])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (status === 'uploading' || status === 'success') return
    const file = e.target.files?.[0]
    if (file) {
      void uploadFile(file)
    }
  }

  const reset = () => {
    setStatus('idle')
    setFileName(null)
    setErrorMsg(null)
    onUploadSuccess('') // Clear CID in parent
  }

  return (
    <div className="w-full">
      {status === 'idle' || status === 'error' ? (
        <label
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-6 transition-colors ${
            isDragging
              ? 'border-emerald-400 bg-emerald-50/50'
              : 'border-slate-200 bg-slate-50/50 hover:bg-slate-50'
          }`}
        >
          <UploadCloud className={`mb-3 h-8 w-8 ${isDragging ? 'text-emerald-500' : 'text-slate-400'}`} />
          <p className="text-center text-sm font-medium text-slate-700">
            Click to upload or drag and drop
          </p>
          <p className="mt-1 text-center text-xs text-slate-500">
            PDF, PNG, JPG up to 10MB
          </p>
          <input
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            accept=".pdf,image/png,image/jpeg,image/jpg"
          />
        </label>
      ) : null}

      {status === 'uploading' ? (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <Loader2 className="h-5 w-5 animate-spin text-emerald-500" />
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-slate-700">Uploading {fileName}...</p>
            <p className="text-xs text-slate-500">Securing on IPFS</p>
          </div>
        </div>
      ) : null}

      {status === 'success' ? (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 shadow-sm">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100">
            <File className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-emerald-900">{fileName}</p>
            <p className="flex items-center gap-1 text-xs text-emerald-700">
              <CheckCircle2 className="h-3 w-3" /> Ready to attach
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="rounded-full p-1.5 text-emerald-600 hover:bg-emerald-200/50 transition-colors"
          >
            <XCircle className="h-5 w-5" />
          </button>
        </div>
      ) : null}

      {status === 'error' && errorMsg ? (
        <p className="mt-2 text-xs text-rose-600">{errorMsg}</p>
      ) : null}
    </div>
  )
}
