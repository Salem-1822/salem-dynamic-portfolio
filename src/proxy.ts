import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { validateSessionToken } from '@/lib/auth'

/**
 * Proxy for Stealth Route Protection (Next.js 16 Node.js proxy convention).
 * Any unauthenticated, malformed, expired, or forged session on /admin/* or /api/admin/*
 * is rewritten to /not-found with HTTP 404 before rendering any layout shell or DB loader.
 */
export async function proxy(request: NextRequest) {
  const sessionCookie = request.cookies.get('admin_session')

  if (!sessionCookie?.value || !/^[0-9a-f]{64}$/i.test(sessionCookie.value)) {
    return NextResponse.rewrite(new URL('/not-found', request.url), {
      status: 404,
    })
  }

  const admin = await validateSessionToken(sessionCookie.value)
  if (!admin) {
    return NextResponse.rewrite(new URL('/not-found', request.url), {
      status: 404,
    })
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
