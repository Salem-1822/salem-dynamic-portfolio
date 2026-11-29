import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { streamCvPdfResponse } from '@/lib/cv-delivery'

export async function GET() {
  const activeCv = await prisma.cV.findFirst({
    where: { isActive: true },
    orderBy: { uploadedAt: 'desc' },
    select: {
      fileUrl: true,
      fileName: true,
    },
  })

  if (!activeCv) {
    return NextResponse.json(
      { error: 'No active CV is currently published.' },
      { status: 404 }
    )
  }

  return streamCvPdfResponse(activeCv)
}
