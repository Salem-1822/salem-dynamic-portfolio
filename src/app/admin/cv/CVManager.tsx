'use client'

import { useState } from 'react'
import {
  uploadCVAction,
  activateCVAction,
  deleteCVAction,
  type CVActionResult,
} from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import FileDropzone from '../_components/FileDropzone'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import {
  Upload,
  FileText,
  Loader2,
  Trash2,
  Eye,
  Download,
  ExternalLink,
  Check,
  ShieldCheck,
} from 'lucide-react'
import type { CV } from '@prisma/client'

type CVWithAdmin = CV & {
  admin: {
    email: string
  }
}

interface CVManagerProps {
  cvs: CVWithAdmin[]
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${kb.toFixed(1)} KB`
  return `${(kb / 1024).toFixed(2)} MB`
}

export default function CVManager({ cvs }: CVManagerProps) {
  const [hasSelectedFile, setHasSelectedFile] = useState(false)
  const [dropzoneError, setDropzoneError] = useState<string | null>(null)
  const [dropzoneKey, setDropzoneKey] = useState(0)
  const [showInlinePreview, setShowInlinePreview] = useState(false)
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (res: CVActionResult, resetFile = false) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
      if (resetFile) {
        setHasSelectedFile(false)
        setDropzoneError(null)
        setDropzoneKey((k) => k + 1)
      }
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  }

  const [, uploadAction, isUploadPending] = useAdminAction(
    uploadCVAction,
    (res) => handleFeedback(res, true)
  )
  const [, activateAction, isActivatePending] = useAdminAction(
    activateCVAction,
    (res) => handleFeedback(res)
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteCVAction,
    (res) => handleFeedback(res)
  )

  const activeCV = cvs.find((cv) => cv.isActive) ?? null

  return (
    <div className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Active CV Spotlight */}
      <div className={`${ui.card} p-6 space-y-5`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-emerald-400">
              <ShieldCheck className="w-4 h-4" />
              <span>Active Public Resume</span>
            </div>

            {activeCV ? (
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h2 className="text-base font-semibold text-slate-100 truncate">
                    {activeCV.fileName}
                  </h2>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  {formatBytes(activeCV.fileSize)} &bull; Uploaded{' '}
                  {new Date(activeCV.uploadedAt).toLocaleString()} &bull; By{' '}
                  {activeCV.admin.email}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-400">
                No active CV selected. Upload a PDF document below or activate an archived version.
              </p>
            )}
          </div>

          {activeCV && (
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowInlinePreview(!showInlinePreview)}
                className={ui.secondaryBtn}
              >
                <Eye className="w-4 h-4" />
                <span>{showInlinePreview ? 'Hide Preview' : 'Preview PDF'}</span>
              </button>

              <a
                href={activeCV.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={ui.secondaryBtn}
              >
                <ExternalLink className="w-4 h-4" />
                <span>Open</span>
              </a>

              <a
                href={`/api/admin/cv/${activeCV.id}/download`}
                download={activeCV.fileName}
                className={ui.primaryBtn}
              >
                <Download className="w-4 h-4" />
                <span>Download</span>
              </a>
            </div>
          )}
        </div>

        {activeCV && showInlinePreview && (
          <div className="pt-4 border-t border-slate-800/80 space-y-2.5">
            <div className="rounded-xl overflow-hidden border border-slate-800 bg-slate-950 h-[560px]">
              <iframe
                src={activeCV.fileUrl}
                title={`Preview ${activeCV.fileName}`}
                className="w-full h-full"
              />
            </div>
            <p className="text-xs text-slate-500 flex items-center justify-between gap-2">
              <span>Inline preview loaded from Cloudinary secure URL.</span>
              <a
                href={activeCV.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline"
              >
                Open PDF in new tab
              </a>
            </p>
          </div>
        )}
      </div>

      {/* Upload Dropzone Card */}
      <div className={`${ui.card} p-6 space-y-5`}>
        <div className="border-b border-slate-800/80 pb-3">
          <h3 className="text-sm font-semibold text-slate-100">
            Upload New Resume (PDF)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Streamed directly to Cloudinary folder{' '}
            <code className="font-mono text-blue-400">portfolio/cv</code> with public PDF delivery. Max size 5MB.
          </p>
        </div>

        <form action={uploadAction} className="space-y-4">
          <FileDropzone
            key={dropzoneKey}
            name="cvFile"
            mode="pdf"
            accept="application/pdf,.pdf"
            maxBytes={5 * 1024 * 1024}
            required
            disabled={isUploadPending}
            label="PDF Document *"
            hint="PDF files only (application/pdf) up to 5MB"
            onValidationError={setDropzoneError}
            onFileSelected={(file) => setHasSelectedFile(Boolean(file))}
          />

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isUploadPending || !!dropzoneError || !hasSelectedFile}
              className={ui.primaryBtn}
            >
              {isUploadPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Uploading PDF...</span>
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4" />
                  <span>Upload CV</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Uploaded CVs Version History */}
      <div className={`${ui.card} overflow-hidden`}>
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-100">
            Version History ({cvs.length})
          </h3>
          <span className="text-xs text-slate-500">Cloudinary Archive</span>
        </div>

        <div className="divide-y divide-slate-800/60">
          {cvs.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              No CV documents uploaded yet.
            </div>
          ) : (
            cvs.map((cv) => (
              <div
                key={cv.id}
                className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-900/40 transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                      cv.isActive
                        ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                        : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <FileText className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-slate-100 text-sm truncate max-w-xs">
                        {cv.fileName}
                      </span>
                      {cv.isActive ? (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                          Active
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-900 border border-slate-800 text-slate-400">
                          Archived
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {formatBytes(cv.fileSize)} &bull; Uploaded{' '}
                      {new Date(cv.uploadedAt).toLocaleString()} &bull; {cv.admin.email}
                    </p>
                    <p className="text-[11px] font-mono text-slate-500 truncate mt-0.5">
                      {cv.publicId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {!cv.isActive && (
                    <form action={activateAction}>
                      <input type="hidden" name="id" value={cv.id} />
                      <button
                        type="submit"
                        disabled={isActivatePending}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-blue-500/10 border border-blue-500/20 text-blue-400 hover:bg-blue-600 hover:text-white transition-colors disabled:opacity-50 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Set Active</span>
                      </button>
                    </form>
                  )}

                  <a
                    href={cv.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-800 bg-slate-900 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                    title="View PDF"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>View</span>
                  </a>

                  <a
                    href={`/api/admin/cv/${cv.id}/download`}
                    download={cv.fileName}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-800 bg-slate-900 text-slate-300 hover:text-slate-100 hover:bg-slate-800 transition-colors"
                    title="Download PDF"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>

                  <form action={deleteAction}>
                    <input type="hidden" name="id" value={cv.id} />
                    <button
                      type="submit"
                      disabled={isDeletePending}
                      className={ui.dangerIconBtn}
                      title="Delete CV"
                      onClick={(e) => {
                        if (
                          !confirm(
                            `Delete "${cv.fileName}" permanently from Cloudinary and database?`
                          )
                        ) {
                          e.preventDefault()
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
