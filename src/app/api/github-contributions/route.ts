import { NextRequest, NextResponse } from 'next/server'

interface ContributionDay {
  date: string
  count: number
  level: 0 | 1 | 2 | 3 | 4
}

interface ContributionPayload {
  total: {
    lastYear?: number
    [year: string]: number | undefined
  }
  contributions: ContributionDay[]
}

const USERNAME_REGEX = /^[a-zA-Z0-9-]{1,39}$/
const CACHE_TTL_MS = 60 * 60 * 1000 // 1 hour

const responseCache = new Map<
  string,
  { data: ContributionPayload; expiresAt: number }
>()

export async function GET(request: NextRequest) {
  const rawAccount = request.nextUrl.searchParams.get('account') || 'Salem-1822'
  const account = rawAccount.trim()

  if (!USERNAME_REGEX.test(account)) {
    return NextResponse.json(
      { error: 'Invalid GitHub account name.' },
      { status: 400 }
    )
  }

  const now = Date.now()
  const cached = responseCache.get(account.toLowerCase())
  if (cached && cached.expiresAt > now) {
    return NextResponse.json(cached.data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  }

  try {
    const upstreamUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(
      account
    )}?y=last`

    const res = await fetch(upstreamUrl, {
      headers: {
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 3600 },
    })

    if (!res.ok) {
      return NextResponse.json(
        { error: 'GitHub contribution data is temporarily unavailable.' },
        { status: res.status === 404 ? 404 : 502 }
      )
    }

    const data = (await res.json()) as ContributionPayload
    if (!Array.isArray(data?.contributions)) {
      return NextResponse.json(
        { error: 'Unexpected contribution data format.' },
        { status: 502 }
      )
    }

    responseCache.set(account.toLowerCase(), {
      data,
      expiresAt: now + CACHE_TTL_MS,
    })

    return NextResponse.json(data, {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    })
  } catch (err) {
    console.error('[GITHUB_CONTRIBUTIONS_FETCH_ERROR]', err)
    return NextResponse.json(
      { error: 'Unable to reach GitHub contributions service.' },
      { status: 502 }
    )
  }
}
