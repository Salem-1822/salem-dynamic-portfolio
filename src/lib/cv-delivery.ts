import path from 'node:path'
import { NextResponse } from 'next/server'
import { getCloudinaryAttachmentUrl } from './cloudinary'

interface CvFileSource {
  fileUrl: string
  fileName: string
}

const CV_FETCH_TIMEOUT_MS = 10_000

function isAllowedCloudinaryUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'res.cloudinary.com'
    )
  } catch {
    return false
  }
}

function sanitizeDownloadFileName(rawName: string): string {
  const baseName = path.basename(rawName.replace(/\\/g, '/'))
  const stripped = Array.from(baseName)
    .filter((ch) => {
      const code = ch.charCodeAt(0)
      return code >= 32 && code !== 127 && !'"`;\\'.includes(ch)
    })
    .join('')
    .replace(/\.\.+/g, '.')
    .replace(/^\.+/, '')
    .trim()

  if (!stripped) return 'resume.pdf'
  return stripped.toLowerCase().endsWith('.pdf') ? stripped : `${stripped}.pdf`
}

/**
 * Fetches a CV PDF from Cloudinary and streams it as a same-origin PDF attachment,
 * falling back to Cloudinary's `fl_attachment` URL if the primary URL fails.
 */
export async function streamCvPdfResponse(cv: CvFileSource): Promise<NextResponse> {
  const candidates = [cv.fileUrl, getCloudinaryAttachmentUrl(cv.fileUrl)].filter(
    isAllowedCloudinaryUrl
  )

  if (candidates.length === 0) {
    console.error('[CV_PROXY_BLOCKED_ORIGIN]', { fileUrl: cv.fileUrl })
    return NextResponse.json(
      { error: 'Unable to retrieve CV document right now.' },
      { status: 502 }
    )
  }

  let timedOut = false

  for (const url of candidates) {
    try {
      const upstream = await fetch(url, {
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(CV_FETCH_TIMEOUT_MS),
      })

      if (upstream.ok && upstream.body) {
        const safeFileName = sanitizeDownloadFileName(cv.fileName)
        return new NextResponse(upstream.body, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'X-Content-Type-Options': 'nosniff',
            'Content-Disposition': `attachment; filename="${safeFileName}"; filename*=UTF-8''${encodeURIComponent(safeFileName)}`,
            'Cache-Control': 'no-store',
          },
        })
      }

      console.error('[CV_PROXY_FETCH_FAILED]', {
        url,
        status: upstream.status,
        cldError: upstream.headers.get('x-cld-error'),
      })
    } catch (error) {
      if (
        error instanceof Error &&
        (error.name === 'TimeoutError' || error.name === 'AbortError')
      ) {
        timedOut = true
      }
      console.error('[CV_PROXY_FETCH_EXCEPTION]', { url, error })
    }
  }

  return NextResponse.json(
    {
      error: timedOut
        ? 'CV download timed out while contacting storage. Please try again.'
        : 'Unable to retrieve CV document right now. Please try again later.',
    },
    { status: timedOut ? 504 : 502 }
  )
}
