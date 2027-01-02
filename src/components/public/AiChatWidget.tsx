'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Bot, RotateCcw, Send, Sparkles, X } from 'lucide-react'

interface ChatMessage {
  id: string
  role: 'user' | 'model'
  text: string
  isError?: boolean
}

const QUICK_PROMPTS = [
  "What is Salem's tech stack?",
  'Tell me about HotelBooking',
  'Is Salem available for Full-Stack roles?',
] as const

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'model',
  text: "Hi! I'm Salem's AI Portfolio Assistant. Ask me about his skills, projects, experience, education, or availability in English, French, or Arabic/Darija.",
}

export default function AiChatWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const messagesEndRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, isLoading, isOpen])

  const hasUserMessages = messages.some((m) => m.role === 'user')

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim()
    if (!trimmed || isLoading) return

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map(({ role, text }) => ({ role, text: text.slice(0, 1000) }))

    setMessages((prev) => [
      ...prev,
      {
        id: `user-${prev.length}`,
        role: 'user',
        text: trimmed,
      },
    ])
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed.slice(0, 500),
          history: historyPayload,
        }),
      })

      const data = (await response.json().catch(() => null)) as {
        reply?: string
        error?: string
      } | null

      if (!response.ok) {
        const fallbackText =
          data?.reply ||
          data?.error ||
          'Something went wrong. Please try again shortly or reach out to Salem at salemzaafrou@gmail.com.'

        setMessages((prev) => [
          ...prev,
          {
            id: `err-${prev.length}`,
            role: 'model',
            text: fallbackText,
            isError: true,
          },
        ])
        return
      }

      const replyText =
        data?.reply?.trim() ||
        'I could not generate a response right now. Feel free to email Salem at salemzaafrou@gmail.com.'

      setMessages((prev) => [
        ...prev,
        {
          id: `model-${prev.length}`,
          role: 'model',
          text: replyText,
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `neterr-${prev.length}`,
          role: 'model',
          text: 'Network error while reaching the assistant. Please check your connection and try again, or contact Salem directly at salemzaafrou@gmail.com.',
          isError: true,
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void sendMessage(input)
  }

  const handleOpenToggle = () => {
    const nextOpen = !isOpen
    setIsOpen(nextOpen)
    if (nextOpen) {
      window.setTimeout(() => {
        inputRef.current?.focus()
      }, 60)
    }
  }

  const handleReset = () => {
    if (isLoading) return
    setMessages([WELCOME_MESSAGE])
    setInput('')
    inputRef.current?.focus()
  }
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  return (
    <>
      {/* Expandable Light / Midnight-Slate Chat Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Salem AI Portfolio Assistant"
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:right-6 sm:w-[400px] z-50 flex flex-col max-h-[min(540px,calc(100dvh-6.5rem))] rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-2xl overflow-hidden transition-colors duration-300"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-slate-200/80 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/95">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 dark:from-blue-500 dark:to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Bot className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  Salem AI Assistant
                </p>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                  <span>Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {hasUserMessages && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  title="New conversation"
                  aria-label="Reset conversation"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close AI chat"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5 bg-white dark:bg-[#0B1120]">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'
                  }`}
              >
                <div
                  className={`max-w-[86%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm shadow-xs'
                      : msg.isError
                        ? 'bg-amber-50 dark:bg-amber-950/50 border border-amber-200/80 dark:border-amber-500/30 text-amber-900 dark:text-amber-200 rounded-bl-sm'
                        : 'bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700 text-slate-800 dark:text-slate-100 rounded-bl-sm'
                    }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}

            {/* Suggested Quick Prompts */}
            {!hasUserMessages && !isLoading && (
              <div className="pt-1 space-y-2">
                <p className="text-[11px] font-mono uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  Suggested questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => void sendMessage(prompt)}
                      className="px-3 py-1.5 rounded-full text-xs font-medium bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-500/30 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors text-left cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex justify-start">
                <div
                  aria-label="Assistant is typing"
                  className="inline-flex items-center gap-1.5 px-4 py-3 rounded-2xl rounded-bl-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 animate-bounce [animation-delay:-0.25s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 animate-bounce [animation-delay:-0.12s]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400 animate-bounce" />
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900"
          >
            <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-800/70 px-3 py-1.5 focus-within:border-blue-600 dark:focus-within:border-blue-500 focus-within:bg-white dark:focus-within:bg-slate-800 focus-within:ring-2 focus-within:ring-blue-600/15 dark:focus-within:ring-blue-500/20 transition-all">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={500}
                disabled={isLoading}
                placeholder="Ask about Salem's skills, projects..."
                aria-label="Ask AI about Salem"
                className="flex-1 bg-transparent py-1.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={isLoading || input.trim().length === 0}
                aria-label="Send message"
                className="w-8 h-8 rounded-lg bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Floating Pill Toggle Button */}
      <button
        type="button"
        onClick={handleOpenToggle}
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close AI assistant' : 'Ask AI about Salem'}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40 inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 min-h-[44px] rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs sm:text-sm font-semibold shadow-lg shadow-blue-600/25 hover:shadow-xl hover:scale-[1.02] active:scale-[0.99] transition-all cursor-pointer"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4" />
            <span className="sm:hidden">Close</span>
            <span className="hidden sm:inline">Close Chat</span>
          </>
        ) : (
          <>
            <Sparkles className="w-4 h-4" />
            <span className="sm:hidden">Ask AI</span>
            <span className="hidden sm:inline">Ask AI about Salem</span>
          </>
        )}
      </button>
    </>
  )
}
