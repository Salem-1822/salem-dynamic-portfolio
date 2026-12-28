import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import CVManager from './CVManager'
import AdminPageHeader from '../_components/AdminPageHeader'
import { FileText } from 'lucide-react'

async function CVLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const cvs = await prisma.cV.findMany({
    orderBy: [{ isActive: 'desc' }, { uploadedAt: 'desc' }],
    include: {
      admin: {
        select: {
          email: true,
        },
      },
    },
  })

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="CV Manager"
        description="Upload PDF resumes to Cloudinary, activate the live version, preview, and manage archives."
        icon={FileText}
      />
      <CVManager cvs={cvs} />
    </div>
  )
}

export default function CVAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading CV archive...</div>
      }
    >
      <CVLoader />
    </Suspense>
  )
}
