import { Prisma } from '@prisma/client'

export interface ReadableErrorOptions {
  /** Set to true on unauthenticated public endpoints to guarantee zero internal exception disclosure. */
  isPublic?: boolean
}

function isLikelyInternalDetail(message: string): boolean {
  return (
    /\n\s+at\s/.test(message) ||
    /Invalid `prisma\.|PrismaClient|postgres(ql)?:\/\/|ECONN|ETIMEDOUT|ENOTFOUND|ENETUNREACH|process\.env|CLOUDINARY_/i.test(
      message
    )
  )
}

/**
 * Extracts a clean, human-readable message from Errors, Prisma errors,
 * and plain error objects while blocking raw Prisma error codes, stack traces,
 * and database/environment internals.
 */
export function getReadableErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.',
  options: ReadableErrorOptions = {}
): string {
  if (options.isPublic) {
    return fallback
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return 'A record with this unique identifier already exists.'
      case 'P2003':
        return 'Cannot complete operation because of a related record constraint.'
      case 'P2025':
        return 'The requested record no longer exists.'
      default:
        return fallback
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return 'Database validation failed. Please check the submitted field types.'
  }

  if (error instanceof Error && error.message.trim()) {
    return isLikelyInternalDetail(error.message) ? fallback : error.message
  }

  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>

    if (typeof record.message === 'string' && record.message.trim()) {
      const msg = isLikelyInternalDetail(record.message)
        ? fallback
        : record.message
      const status =
        msg !== fallback && typeof record.http_code === 'number'
          ? ` (HTTP ${record.http_code})`
          : ''
      return `${msg}${status}`
    }

    if (typeof record.error === 'object' && record.error !== null) {
      const nested = record.error as Record<string, unknown>
      if (typeof nested.message === 'string' && nested.message.trim()) {
        const msg = isLikelyInternalDetail(nested.message)
          ? fallback
          : nested.message
        const status =
          msg !== fallback && typeof nested.http_code === 'number'
            ? ` (HTTP ${nested.http_code})`
            : ''
        return `${msg}${status}`
      }
    }
  }

  if (typeof error === 'string' && error.trim()) {
    return isLikelyInternalDetail(error) ? fallback : error
  }

  return fallback
}
