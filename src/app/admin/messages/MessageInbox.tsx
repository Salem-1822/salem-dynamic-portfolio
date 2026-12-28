'use client'

import { useState } from 'react'
import {
  toggleMessageReadAction,
  deleteMessageAction,
  type MessageActionResult,
} from './actions'
import FeedbackBanner from '../_components/FeedbackBanner'
import { useAdminAction } from '../_components/useAdminAction'
import { ui } from '../_components/uiClasses'
import {
  Mail,
  MailOpen,
  Trash2,
  Clock,
  Reply,
  Inbox,
  Loader2,
} from 'lucide-react'
import type { Message } from '@prisma/client'

interface MessageInboxProps {
  messages: Message[]
}

type FilterMode = 'ALL' | 'UNREAD' | 'READ'

export default function MessageInbox({ messages }: MessageInboxProps) {
  const [filter, setFilter] = useState<FilterMode>('ALL')
  const [selectedId, setSelectedId] = useState<string | null>(
    messages[0]?.id ?? null
  )
  const [banner, setBanner] = useState<{
    type: 'success' | 'error'
    text: string
  } | null>(null)

  const handleFeedback = (res: MessageActionResult) => {
    if (res.success && res.message) {
      setBanner({ type: 'success', text: res.message })
      if (res.deletedId && res.deletedId === selectedId) {
        const remaining = messages.filter((m) => m.id !== res.deletedId)
        setSelectedId(remaining[0]?.id ?? null)
      }
    } else if (!res.success && res.error) {
      setBanner({ type: 'error', text: res.error })
    }
  }

  const [, toggleAction, isTogglePending] = useAdminAction(
    toggleMessageReadAction,
    handleFeedback
  )
  const [, deleteAction, isDeletePending] = useAdminAction(
    deleteMessageAction,
    handleFeedback
  )

  const unreadCount = messages.filter((m) => !m.isRead).length
  const readCount = messages.length - unreadCount

  const filteredMessages = messages.filter((m) => {
    if (filter === 'UNREAD') return !m.isRead
    if (filter === 'READ') return m.isRead
    return true
  })

  const selectedMessage =
    messages.find((m) => m.id === selectedId) ?? filteredMessages[0] ?? null

  return (
    <div className="space-y-6">
      {banner && (
        <FeedbackBanner
          type={banner.type}
          message={banner.text}
          onDismiss={() => setBanner(null)}
        />
      )}

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
              filter === 'ALL'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
            }`}
          >
            All ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setFilter('UNREAD')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border inline-flex items-center gap-1.5 ${
              filter === 'UNREAD'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
            }`}
          >
            <span>Unread ({unreadCount})</span>
            {unreadCount > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-400" />
            )}
          </button>
          <button
            type="button"
            onClick={() => setFilter('READ')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer border ${
              filter === 'READ'
                ? 'bg-blue-600 text-white border-blue-500'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-100 hover:bg-slate-800/70'
            }`}
          >
            Read ({readCount})
          </button>
        </div>

        <span
          className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium border self-start sm:self-auto ${
            unreadCount > 0
              ? 'bg-amber-500/10 border-amber-500/20 text-amber-300'
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          {unreadCount} Unread Inquiry{unreadCount === 1 ? '' : 's'}
        </span>
      </div>

      {/* Split-Pane Inbox */}
      {messages.length === 0 ? (
        <div className={`${ui.card} p-14 text-center space-y-2.5`}>
          <div className="w-11 h-11 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-500 mx-auto">
            <Inbox className="w-5 h-5" />
          </div>
          <p className="text-sm font-medium text-slate-200">Your inbox is empty</p>
          <p className="text-xs text-slate-500">
            Contact inquiries submitted from your public portfolio will appear here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Pane: Message List */}
          <div
            className={`${ui.card} lg:col-span-5 overflow-hidden divide-y divide-slate-800/60 max-h-[640px] overflow-y-auto`}
          >
            {filteredMessages.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No messages match this filter.
              </div>
            ) : (
              filteredMessages.map((msg) => {
                const isSelected = selectedMessage?.id === msg.id
                return (
                  <button
                    key={msg.id}
                    type="button"
                    onClick={() => setSelectedId(msg.id)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer block border-l-2 ${
                      isSelected
                        ? 'bg-blue-500/10 border-l-blue-500'
                        : 'border-l-transparent hover:bg-slate-900/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        {!msg.isRead ? (
                          <span
                            className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                            title="Unread"
                          />
                        ) : (
                          <MailOpen className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        )}
                        <span
                          className={`text-sm truncate ${
                            !msg.isRead
                              ? 'text-slate-100 font-semibold'
                              : 'text-slate-300 font-medium'
                          }`}
                        >
                          {msg.fullName}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <p
                      className={`truncate text-xs ${
                        !msg.isRead ? 'text-slate-200 font-medium' : 'text-slate-400'
                      }`}
                    >
                      {msg.subject}
                    </p>
                    <p className="truncate text-xs text-slate-500 mt-1">
                      {msg.content}
                    </p>
                  </button>
                )
              })
            )}
          </div>

          {/* Right Pane: Message Reader */}
          <div
            className={`${ui.card} lg:col-span-7 p-6 min-h-[400px] flex flex-col justify-between`}
          >
            {!selectedMessage ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500 py-16 gap-2">
                <Mail className="w-6 h-6" />
                <p className="text-sm">Select a message to read its contents</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-800/80 pb-5">
                  <div className="space-y-2 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${
                          selectedMessage.isRead
                            ? 'bg-slate-900 border-slate-800 text-slate-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-300'
                        }`}
                      >
                        {selectedMessage.isRead ? 'Read' : 'Unread'}
                      </span>
                      <span className="text-xs text-slate-500 inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(selectedMessage.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-slate-100 break-words">
                      {selectedMessage.subject}
                    </h2>

                    <div className="text-xs text-slate-400">
                      From{' '}
                      <span className="text-slate-200 font-medium">
                        {selectedMessage.fullName}
                      </span>{' '}
                      <span className="font-mono text-slate-500">
                        &lt;
                        <a
                          href={`mailto:${encodeURIComponent(selectedMessage.email)}`}
                          className="text-blue-400 hover:text-blue-300 hover:underline"
                        >
                          {selectedMessage.email}
                        </a>
                        &gt;
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <form action={toggleAction}>
                      <input type="hidden" name="id" value={selectedMessage.id} />
                      <input
                        type="hidden"
                        name="targetIsRead"
                        value={selectedMessage.isRead ? 'false' : 'true'}
                      />
                      <button
                        type="submit"
                        disabled={isTogglePending}
                        className={ui.secondaryBtn}
                      >
                        {isTogglePending ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : selectedMessage.isRead ? (
                          <Mail className="w-3.5 h-3.5" />
                        ) : (
                          <MailOpen className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {selectedMessage.isRead ? 'Mark Unread' : 'Mark Read'}
                        </span>
                      </button>
                    </form>

                    <a
                      href={`mailto:${encodeURIComponent(selectedMessage.email)}?subject=${encodeURIComponent(
                        `Re: ${selectedMessage.subject}`
                      )}`}
                      className={ui.primaryBtn}
                    >
                      <Reply className="w-3.5 h-3.5" />
                      <span>Reply</span>
                    </a>

                    <form action={deleteAction}>
                      <input type="hidden" name="id" value={selectedMessage.id} />
                      <button
                        type="submit"
                        disabled={isDeletePending}
                        className={ui.dangerIconBtn}
                        title="Delete Message"
                        onClick={(e) => {
                          if (
                            !confirm(
                              `Delete message from "${selectedMessage.fullName}" permanently?`
                            )
                          ) {
                            e.preventDefault()
                          }
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </form>
                  </div>
                </div>

                <div className="p-5 rounded-xl bg-slate-900/60 border border-slate-800/80 text-sm text-slate-200 leading-relaxed whitespace-pre-wrap break-words min-h-[220px]">
                  {selectedMessage.content}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
