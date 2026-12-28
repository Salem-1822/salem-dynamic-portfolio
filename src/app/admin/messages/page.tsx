import { Suspense } from 'react'
import { notFound } from 'next/navigation'
import { getCurrentAdmin } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import MessageInbox from './MessageInbox'
import AdminPageHeader from '../_components/AdminPageHeader'
import { Mail } from 'lucide-react'

async function MessagesLoader() {
  const admin = await getCurrentAdmin()
  if (!admin) {
    notFound()
  }

  const messages = await prisma.message.findMany({
    orderBy: { createdAt: 'desc' },
  })

  const unreadCount = messages.filter((m) => !m.isRead).length

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Messages"
        description="Review incoming portfolio inquiries, manage read states, and respond directly."
        icon={Mail}
        badge={
          unreadCount > 0 ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/15 border border-amber-500/30 text-amber-300">
              {unreadCount} new
            </span>
          ) : undefined
        }
      />
      <MessageInbox messages={messages} />
    </div>
  )
}

export default function MessagesAdminPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-sm text-slate-500">Loading message inbox...</div>
      }
    >
      <MessagesLoader />
    </Suspense>
  )
}
