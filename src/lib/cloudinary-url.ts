const CLOUDINARY_HOST = 'res.cloudinary.com'
const UPLOAD_SEGMENT = '/upload/'

export function isCloudinaryUrl(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'https:' && parsed.hostname === CLOUDINARY_HOST
  } catch {
    return false
  }
}

/**
 * Injects Cloudinary delivery transforms (`f_auto,q_auto,w_<width>,c_limit`)
 * onto res.cloudinary.com upload URLs when not already transformed.
 */
export function optimizeCloudinaryImageUrl(url: string, width = 800): string {
  if (!url || !isCloudinaryUrl(url)) {
    return url
  }

  try {
    const parsed = new URL(url)
    const markerIndex = parsed.pathname.indexOf(UPLOAD_SEGMENT)
    if (markerIndex === -1) {
      return url
    }

    const before = parsed.pathname.slice(0, markerIndex + UPLOAD_SEGMENT.length)
    const after = parsed.pathname.slice(markerIndex + UPLOAD_SEGMENT.length)
    const firstSegment = after.split('/')[0] ?? ''

    if (/(^|,)(f_auto|q_auto|w_\d+|c_[a-z]+)(,|$)/.test(firstSegment)) {
      return url
    }

    parsed.pathname = `${before}f_auto,q_auto,w_${width},c_limit/${after}`
    return parsed.toString()
  } catch {
    return url
  }
}
