'use client'

import { useState, useRef, useEffect } from 'react'
import {
  Upload,
  FileText,
  Image as ImageIcon,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react'

interface FileDropzoneProps {
  name: string
  mode: 'pdf' | 'image'
  accept: string
  maxBytes?: number
  required?: boolean
  disabled?: boolean
  label: string
  hint: string
  onValidationError?: (message: string | null) => void
  onFileSelected?: (file: File | null) => void
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

const IMAGE_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])

export default function FileDropzone({
  name,
  mode,
  accept,
  maxBytes = 5 * 1024 * 1024,
  required = false,
  disabled = false,
  label,
  hint,
  onValidationError,
  onFileSelected,
}: FileDropzoneProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const validateAndApplyFile = (file: File | null) => {
    setLocalError(null)
    onValidationError?.(null)

    if (!file) {
      setSelectedFile(null)
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
        setPreviewUrl(null)
      }
      onFileSelected?.(null)
      return
    }

    if (mode === 'pdf') {
      const mime = (file.type || '').toLowerCase()
      const validPdf =
        mime === 'application/pdf' ||
        mime === 'application/x-pdf' ||
        (mime === '' && file.name.toLowerCase().endsWith('.pdf'))
      if (!validPdf) {
        const msg = 'Only PDF files (.pdf) are supported.'
        setLocalError(msg)
        onValidationError?.(msg)
        if (inputRef.current) inputRef.current.value = ''
        return
      }
    } else {
      const mime = (file.type || '').toLowerCase()
      const validImg =
        IMAGE_MIME_TYPES.has(mime) ||
        (mime === '' && /\.(jpe?g|png|webp|gif|avif)$/i.test(file.name))
      if (!validImg) {
        const msg = 'Unsupported image format. Use JPEG, PNG, WebP, GIF, or AVIF.'
        setLocalError(msg)
        onValidationError?.(msg)
        if (inputRef.current) inputRef.current.value = ''
        return
      }
    }

    if (file.size > maxBytes) {
      const msg = `File exceeds maximum size limit of ${formatFileSize(maxBytes)}.`
      setLocalError(msg)
      onValidationError?.(msg)
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setSelectedFile(file)
    onFileSelected?.(file)

    if (mode === 'image') {
      setPreviewUrl(URL.createObjectURL(file))
    } else {
      setPreviewUrl(null)
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    if (disabled) return

    const file = e.dataTransfer.files?.[0] ?? null
    if (file && inputRef.current) {
      const dt = new DataTransfer()
      dt.items.add(file)
      inputRef.current.files = dt.files
    }
    validateAndApplyFile(file)
  }

  const handleClear = () => {
    if (inputRef.current) {
      inputRef.current.value = ''
    }
    validateAndApplyFile(null)
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-mono font-medium uppercase tracking-wider text-slate-400">{label}</label>

      <div
        onDragOver={(e) => {
          e.preventDefault()
          if (!disabled) setIsDragging(true)
        }}
        onDragLeave={(e) => {
          e.preventDefault()
          setIsDragging(false)
        }}
        onDrop={handleDrop}
        onClick={() => {
          if (!disabled) inputRef.current?.click()
        }}
        className={`relative rounded-xl border-2 border-dashed p-5 transition-all cursor-pointer ${
          disabled
            ? 'opacity-60 cursor-not-allowed border-slate-800 bg-slate-900/40'
            : isDragging
              ? 'border-blue-500 bg-blue-500/10'
              : localError
                ? 'border-red-500/50 bg-red-500/5 hover:border-red-500/70'
                : selectedFile
                  ? 'border-emerald-500/40 bg-emerald-500/5 hover:border-emerald-500/60'
                  : 'border-slate-800 bg-slate-900/60 hover:border-slate-700 hover:bg-slate-900'
        }`}
      >
        <input
          ref={inputRef}
          name={name}
          type="file"
          accept={accept}
          required={required}
          disabled={disabled}
          onChange={(e) => validateAndApplyFile(e.target.files?.[0] ?? null)}
          className="sr-only"
        />

        {disabled ? (
          <div className="flex flex-col items-center justify-center py-3 text-center gap-2">
            <Loader2 className="w-6 h-6 text-blue-400 animate-spin" />
            <p className="text-sm font-medium text-slate-200">
              Uploading file to Cloudinary...
            </p>
          </div>
        ) : selectedFile ? (
          <div
            className="flex items-center justify-between gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 min-w-0">
              {mode === 'image' && previewUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewUrl}
                  alt="Selected preview"
                  className="w-14 h-14 rounded-lg object-cover border border-slate-700 shrink-0"
                />
              ) : (
                <div className="w-11 h-11 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400 shrink-0">
                  {mode === 'pdf' ? (
                    <FileText className="w-5 h-5" />
                  ) : (
                    <ImageIcon className="w-5 h-5" />
                  )}
                </div>
              )}

              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-100 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-emerald-400 mt-0.5">
                  Ready to upload &bull; {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors cursor-pointer"
              >
                Replace
              </button>
              <button
                type="button"
                onClick={handleClear}
                aria-label="Remove selected file"
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center text-center gap-2 py-2">
            <div className="w-10 h-10 rounded-xl bg-slate-800/80 border border-slate-700/70 flex items-center justify-center text-slate-300">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-200">
                <span className="text-blue-400">Click to upload</span> or drag and drop
              </p>
              <p className="text-xs text-slate-500 mt-0.5">{hint}</p>
            </div>
          </div>
        )}
      </div>

      {localError && (
        <p className="text-xs text-red-400 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{localError}</span>
        </p>
      )}
    </div>
  )
}
