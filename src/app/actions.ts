'use server'

import { z } from 'zod'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getReadableErrorMessage } from '@/lib/errors'

const ContactSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Please enter your full name (at least 2 characters).')
    .max(100, 'Name must be 100 characters or fewer.'),
  email: z
    .string()
    .trim()
    .email('Please provide a valid email address.')
    .max(150, 'Email must be 150 characters or fewer.'),
  subject: z
    .string()
    .trim()
    .min(3, 'Subject must be at least 3 characters.')
    .max(150, 'Subject must be 150 characters or fewer.'),
  content: z
    .string()
    .trim()
    .min(10, 'Message must be at least 10 characters.')
    .max(4000, 'Message must be 4000 characters or fewer.'),
})

export type ContactActionResult = {
  success: boolean
  message?: string
  error?: string
  timestamp?: number
}

interface ContactRateEntry {
  count: number
  resetAt: number
}

const CONTACT_WINDOW_MS = 10 * 60 * 1000 // 10 minutes
const CONTACT_MAX_REQUESTS = 3
const contactRateLimitMap = new Map<string, ContactRateEntry>()

function checkContactRateLimit(ip: string): {
  allowed: boolean
  retryAfterMinutes?: number
} {
  const now = Date.now()

  // Prune stale records and bound map size to keep memory strictly capped
  if (contactRateLimitMap.size >= 500) {
    for (const [key, entry] of contactRateLimitMap.entries()) {
      if (now > entry.resetAt) {
        contactRateLimitMap.delete(key)
      }
    }

    while (contactRateLimitMap.size >= 1000) {
      const oldestKey = contactRateLimitMap.keys().next().value
      if (oldestKey === undefined) break
      contactRateLimitMap.delete(oldestKey)
    }
  }

  const existing = contactRateLimitMap.get(ip)
  if (!existing || now > existing.resetAt) {
    contactRateLimitMap.set(ip, {
      count: 1,
      resetAt: now + CONTACT_WINDOW_MS,
    })
    return { allowed: true }
  }

  if (existing.count >= CONTACT_MAX_REQUESTS) {
    const retryAfterMinutes = Math.max(
      1,
      Math.ceil((existing.resetAt - now) / 60000)
    )
    return { allowed: false, retryAfterMinutes }
  }

  existing.count += 1
  return { allowed: true }
}

export async function submitContactMessageAction(
  _prevState: ContactActionResult | null,
  formData: FormData
): Promise<ContactActionResult> {
  try {
    // Silent honeypot protection against automated spam bots
    const honeypot = formData.get('website')
    if (typeof honeypot === 'string' && honeypot.trim().length > 0) {
      return {
        success: true,
        message:
          'Message received. Thank you for reaching out — I will respond shortly.',
        timestamp: Date.now(),
      }
    }

    const headerStore = await headers()
    const clientIp =
      headerStore.get('x-forwarded-for')?.split(',')[0].trim() ||
      headerStore.get('x-real-ip') ||
      '127.0.0.1'

    const parsed = ContactSchema.safeParse({
      fullName: formData.get('fullName'),
      email: formData.get('email'),
      subject: formData.get('subject'),
      content: formData.get('content'),
    })

    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || 'Please check your form inputs.',
        timestamp: Date.now(),
      }
    }

    const rateLimit = checkContactRateLimit(clientIp)
    if (!rateLimit.allowed) {
      return {
        success: false,
        error: `Rate limit reached. Please wait approximately ${rateLimit.retryAfterMinutes} minute(s) before sending another message.`,
        timestamp: Date.now(),
      }
    }

    await prisma.message.create({
      data: {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        subject: parsed.data.subject,
        content: parsed.data.content,
      },
    })

    revalidatePath('/admin/messages')
    revalidatePath('/admin')

    return {
      success: true,
      message: 'Message received. Thank you for reaching out — I will respond shortly.',
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[CONTACT_MESSAGE_SUBMIT_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(
        err,
        'Unable to submit your message right now. Please try again later.',
        { isPublic: true }
      ),
      timestamp: Date.now(),
    }
  }
}
