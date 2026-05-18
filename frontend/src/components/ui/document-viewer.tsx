import { X, ExternalLink, Loader2 } from 'lucide-react'
import { useEffect, useState } from 'react'

type DocumentViewerProps = {
  cid: string | null
  open: boolean
  onClose: () => void
}

export function DocumentViewer({ cid, open, onClose }: DocumentViewerProps) {
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (open) {
      setLoading(true)
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  if (!open || !cid) return null

  // Using a public IPFS gateway. For production, you'd use a dedicated gateway.
  const url = `https://gateway.pinata.cloud/ipfs/${cid}`

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative flex h-full max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-slate-900/10">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Document Viewer</h2>
            <p className="mt-1 font-mono text-[11px] text-slate-500">IPFS CID: {cid}</p>
          </div>
          <div className="flex items-center gap-2">
            <a 
              href={url} 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Open in new tab</span>
            </a>
            <button
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="relative flex-1 bg-slate-100">
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
              <p className="text-sm font-medium text-slate-600">Retrieving securely from IPFS...</p>
            </div>
          )}
          <iframe
            src={url}
            className="h-full w-full border-none"
            title="Document Viewer"
            onLoad={() => setLoading(false)}
          />
        </div>
      </div>
    </div>
  )
}
