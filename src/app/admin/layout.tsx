import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import AdminSidebar from './AdminSidebar'
import AdminTransitionProvider from './_components/AdminTransitionProvider'

export const instant = false

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const admin = await getCurrentAdmin()

  // Stealth Security: If no active admin session, return 404 immediately before streaming shell
  if (!admin) {
    notFound()
  }

  return (
    <AdminTransitionProvider>
      <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col md:flex-row font-sans antialiased selection:bg-blue-600 selection:text-white [color-scheme:dark]">
        <AdminSidebar
          adminEmail={admin.email}
          adminRole={admin.role}
        />
        <main className="flex-1 min-w-0 bg-[#090D16] px-4 py-6 sm:px-8 sm:py-8 lg:px-10">
          <div className="max-w-6xl mx-auto">{children}</div>
        </main>
      </div>
    </AdminTransitionProvider>
  )
}
