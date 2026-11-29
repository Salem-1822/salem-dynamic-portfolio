import { NextResponse } from 'next/server'
import { getCloudinaryAttachmentUrl } from './cloudinary'

interface CvFileSource {
  fileUrl: string
  fileName: string
}

/**
 * Fetches a CV PDF from Cloudinary and streams it as a same-origin PDF attachment,
 * falling back to Cloudinary's `fl_attachment` URL if the primary URL fails.
 */
export async function streamCvPdfResponse(cv: CvFileSource): Promise<NextResponse> {
  const candidates = [cv.fileUrl, getCloudinaryAttachmentUrl(cv.fileUrl)]
  let lastStatus = 502
  let lastCldError: string | null = null

  for (const url of candidates) {
    try {
      const upstream = await fetch(url, { cache: 'no-store' })
      if (upstream.ok && upstream.body) {
        const safeFileName = cv.fileName.replace(/["\r\n]/g, '') || 'resume.pdf'
        return new NextResponse(upstream.body, {
          status: 200,
          headers: {
            'Content-Type': 'application/pdf',
            'Content-Disposition': `attachment; filename="${safeFileName}"; filename*=UTF-8''${encodeURIComponent(safeFileName)}`,
            'Cache-Control': 'no-store',
          },
        })
      }

      lastStatus = upstream.status
      lastCldError = upstream.headers.get('x-cld-error')
      console.error('[CV_PROXY_FETCH_FAILED]', {
        url,
        status: upstream.status,
        cldError: lastCldError,
      })
    } catch (error) {
      console.error('[CV_PROXY_FETCH_EXCEPTION]', { url, error })
    }
  }

  return NextResponse.json(
    {
      error: lastCldError
        ? `Unable to retrieve CV from Cloudinary (${lastStatus}): ${lastCldError}`
        : `Unable to retrieve CV document from storage (status ${lastStatus}).`,
    },
    { status: lastStatus >= 400 && lastStatus < 600 ? lastStatus : 502 }
  )
}
