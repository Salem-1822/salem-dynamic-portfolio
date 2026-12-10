import crypto from 'node:crypto'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { prisma } from './prisma'
import type { Admin } from '@prisma/client'

export const SESSION_COOKIE_NAME = 'admin_session'
export const SESSION_MAX_AGE_SECONDS = 24 * 60 * 60 // 24 hours
const SESSION_TOKEN_HEX_REGEX = /^[0-9a-f]{64}$/i

export type SafeAdmin = Omit<Admin, 'passwordHash' | 'twoFactorSecret'>

/**
 * Generates a cryptographically secure 32-byte (64-character hex) session token.
 */
export function generateSessionToken(): string {
  return crypto.randomBytes(32).toString('hex')
}

/**
 * Generates a SHA-256 hash of the provided session token for secure storage.
 */
export function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Creates an admin session record in PostgreSQL and issues a secure HttpOnly cookie.
 */
export async function createAdminSession(
  adminId: string,
  ipAddress?: string | null,
  userAgent?: string | null
) {
  const token = generateSessionToken()
  const tokenHash = hashToken(token)
  const expiresAt = new Date(Date.now() + SESSION_MAX_AGE_SECONDS * 1000)

  const session = await prisma.adminSession.create({
    data: {
      adminId,
      tokenHash,
      ipAddress: ipAddress ?? null,
      userAgent: userAgent ?? null,
      expiresAt,
    },
  })

  const cookieStore = await cookies()
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    expires: expiresAt,
  })

  return { token, session }
}

/**
 * Validates an incoming 64-character hex session token against PostgreSQL.
 */
export async function validateSessionToken(
  token: string | undefined | null
): Promise<SafeAdmin | null> {
  if (!token || !SESSION_TOKEN_HEX_REGEX.test(token)) {
    return null
  }

  try {
    const tokenHash = hashToken(token)

    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: {
        admin: true,
      },
    })

    if (!session) {
      return null
    }

    if (session.expiresAt <= new Date()) {
      await prisma.adminSession
        .delete({
          where: { id: session.id },
        })
        .catch(() => {})
      return null
    }

    if (!session.admin || !session.admin.isActive) {
      return null
    }

    const {
      passwordHash: _passwordHash,
      twoFactorSecret: _twoFactorSecret,
      ...safeAdmin
    } = session.admin
    void _passwordHash
    void _twoFactorSecret
    return safeAdmin
  } catch (error) {
    console.error('[AUTH_LOOKUP_ERROR] Failed to retrieve current admin:', error)
    return null
  }
}

/**
 * Deletes expired admin session records from PostgreSQL.
 */
export async function pruneExpiredAdminSessions(): Promise<void> {
  try {
    await prisma.adminSession.deleteMany({
      where: {
        expiresAt: { lte: new Date() },
      },
    })
  } catch (error) {
    console.error('[AUTH_PRUNE_ERROR] Failed to prune expired sessions:', error)
  }
}

/**
 * Retrieves the currently authenticated admin based on the incoming session cookie.
 * Cached per server render request via React.cache to avoid redundant DB lookups.
 */
export const getCurrentAdmin = cache(async (): Promise<SafeAdmin | null> => {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)
  return validateSessionToken(sessionCookie?.value)
})

/**
 * Destroys the current admin session in the database and wipes the session cookie.
 */
export async function invalidateAdminSession(): Promise<void> {
  const cookieStore = await cookies()
  const sessionCookie = cookieStore.get(SESSION_COOKIE_NAME)

  if (sessionCookie?.value) {
    try {
      const tokenHash = hashToken(sessionCookie.value)
      await prisma.adminSession.deleteMany({
        where: { tokenHash },
      })
    } catch (error) {
      console.error('[AUTH_INVALIDATION_ERROR] Failed to invalidate admin session:', error)
    }
  }

  cookieStore.delete(SESSION_COOKIE_NAME)
}
