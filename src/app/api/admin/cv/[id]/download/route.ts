import { NextResponse, type NextRequest } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'
import { streamCvPdfResponse } from '@/lib/cv-delivery'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return NextResponse.json({ error: 'Not Found' }, { status: 404 })
  }

  const { id } = await context.params
  const cv = await prisma.cV.findUnique({
    where: { id },
    select: {
      fileUrl: true,
      fileName: true,
    },
  })

  if (!cv) {
    return NextResponse.json({ error: 'CV not found.' }, { status: 404 })
  }

  return streamCvPdfResponse(cv)
}
