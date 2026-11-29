import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import AdminSidebar from './AdminSidebar'

export const metadata = {
  title: 'Admin Console | Portfolio CMS',
  robots: {
    index: false,
    follow: false,
  },
}

async function AuthenticatedAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const admin = await getCurrentAdmin()

  // Stealth Security: If no active admin session, return 404 (not-found)
  if (!admin) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col md:flex-row font-sans antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      <AdminSidebar
        adminEmail={admin.email}
        adminRole={admin.role}
        adminId={admin.id}
      />
      <main className="flex-1 min-w-0 bg-[#09090b] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  )
}

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#09090b] text-zinc-400 text-sm flex items-center justify-center gap-3">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          <span>Loading admin workspace...</span>
        </div>
      }
    >
      <AuthenticatedAdminLayout>{children}</AuthenticatedAdminLayout>
    </Suspense>
  )
}
