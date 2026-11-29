import { Prisma } from '@prisma/client'

/**
 * Extracts a clean, human-readable message from Errors, Prisma errors,
 * and plain error objects (such as Cloudinary API responses).
 */
export function getReadableErrorMessage(
  error: unknown,
  fallback = 'An unexpected error occurred.'
): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    switch (error.code) {
      case 'P2002':
        return 'A record with this unique identifier already exists.'
      case 'P2003':
        return 'Cannot complete operation because of a related record constraint.'
      case 'P2025':
        return 'The requested record no longer exists.'
      default:
        return `Database error (${error.code}): ${error.message}`
    }
  }

  if (error instanceof Prisma.PrismaClientValidationError) {
    return 'Database validation failed. Please check the submitted field types.'
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message
  }

  if (typeof error === 'object' && error !== null) {
    const record = error as Record<string, unknown>

    if (typeof record.message === 'string' && record.message.trim()) {
      const status =
        typeof record.http_code === 'number' ? ` (HTTP ${record.http_code})` : ''
      return `${record.message}${status}`
    }

    if (typeof record.error === 'object' && record.error !== null) {
      const nested = record.error as Record<string, unknown>
      if (typeof nested.message === 'string' && nested.message.trim()) {
        const status =
          typeof nested.http_code === 'number' ? ` (HTTP ${nested.http_code})` : ''
        return `${nested.message}${status}`
      }
    }
  }

  if (typeof error === 'string' && error.trim()) {
    return error
  }

  return fallback
}
