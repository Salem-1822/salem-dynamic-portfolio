'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { ProjectStatus } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'
import { logAdminAction } from '@/lib/audit'
import { uploadToCloudinary } from '@/lib/cloudinary'
import { getReadableErrorMessage } from '@/lib/errors'
import { invalidatePortfolioContextCache } from '@/lib/portfolio-context'

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
])
const ALLOWED_IMAGE_EXTENSIONS = /\.(jpe?g|png|webp|gif|avif)$/i
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024 // 5 MB

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function normalizeOptionalUrl(entry: FormDataEntryValue | null): string | undefined {
  if (typeof entry !== 'string') return undefined
  const trimmed = entry.trim()
  if (!trimmed) return undefined
  if (trimmed.startsWith('//') || trimmed.startsWith('/')) return trimmed
  if (
    !/^[a-zA-Z][a-zA-Z\d+\-.]*:/.test(trimmed) &&
    !trimmed.includes(':') &&
    trimmed.includes('.')
  ) {
    return `https://${trimmed}`
  }
  return trimmed
}

const optionalUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true
      if (val.startsWith('//') || val.startsWith('/')) return false
      try {
        const u = new URL(val)
        return u.protocol === 'http:' || u.protocol === 'https:'
      } catch {
        return false
      }
    },
    { message: 'Please provide a valid http(s) URL.' }
  )
  .optional()

const ProjectSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1, 'Project title is required'),
  slug: z.string().trim().optional(),
  description: z.string().trim().min(1, 'Project description is required'),
  imageUrl: optionalUrlSchema,
  githubUrl: optionalUrlSchema,
  liveUrl: optionalUrlSchema,
  featured: z.boolean().default(false),
  status: z.nativeEnum(ProjectStatus, {
    message: 'Invalid project status',
  }),
  displayOrder: z.coerce.number().finite().int().default(0),
})

export type ProjectActionResult = {
  success: boolean
  message?: string
  error?: string
  timestamp?: number
}

function isAllowedImageFile(file: File): boolean {
  const mime = (file.type || '').toLowerCase()
  if (ALLOWED_IMAGE_TYPES.has(mime)) return true
  return mime === '' && ALLOWED_IMAGE_EXTENSIONS.test(file.name)
}

function hasValidImageMagicBytes(buffer: Buffer): boolean {
  // JPEG: FF D8 FF
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return true
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return true
  }

  // WebP: "RIFF" .... "WEBP"
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true
  }

  // GIF: "GIF87a" or "GIF89a"
  if (buffer.length >= 6) {
    const header = buffer.subarray(0, 6).toString('ascii')
    if (header === 'GIF87a' || header === 'GIF89a') {
      return true
    }
  }

  // AVIF: .... "ftyp" ("avif" | "avis")
  if (
    buffer.length >= 12 &&
    buffer.subarray(4, 8).toString('ascii') === 'ftyp'
  ) {
    const brand = buffer.subarray(8, 12).toString('ascii')
    if (brand === 'avif' || brand === 'avis') {
      return true
    }
  }

  return false
}

async function resolveCoverImage(
  formData: FormData,
  fallbackUrl: string | undefined
): Promise<{ url: string | null; error?: string }> {
  const fileEntry = formData.get('coverImage')

  if (fileEntry instanceof File && fileEntry.size > 0) {
    if (!isAllowedImageFile(fileEntry)) {
      return {
        url: null,
        error: 'Unsupported image format. Allowed types: JPEG, PNG, WebP, GIF, AVIF.',
      }
    }

    if (fileEntry.size > MAX_IMAGE_SIZE_BYTES) {
      return {
        url: null,
        error: 'Cover image exceeds maximum size of 5MB.',
      }
    }

    const arrayBuffer = await fileEntry.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    if (!hasValidImageMagicBytes(buffer)) {
      return {
        url: null,
        error: 'Invalid image file signature. Upload a valid JPEG, PNG, or WebP image.',
      }
    }

    const uploaded = await uploadToCloudinary(buffer, {
      folder: 'portfolio/projects',
      resourceType: 'image',
    })

    return { url: uploaded.secureUrl }
  }

  return { url: fallbackUrl || null }
}

async function filterValidSkillIds(rawSkillIds: FormDataEntryValue[]): Promise<string[]> {
  const uniqueIds = Array.from(
    new Set(rawSkillIds.map((id) => id.toString().trim()).filter(Boolean))
  )
  if (uniqueIds.length === 0) return []

  const existingSkills = await prisma.skill.findMany({
    where: { id: { in: uniqueIds } },
    select: { id: true },
  })
  return existingSkills.map((s) => s.id)
}

export async function createProjectAction(
  _prevState: ProjectActionResult | null,
  formData: FormData
): Promise<ProjectActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const featured =
    formData.get('featured') === 'true' || formData.get('featured') === 'on'

  const rawDisplayOrder = formData.get('displayOrder')
  const rawInput = {
    title: formData.get('title'),
    slug: formData.get('slug') || undefined,
    description: formData.get('description'),
    imageUrl: normalizeOptionalUrl(formData.get('imageUrl')),
    githubUrl: normalizeOptionalUrl(formData.get('githubUrl')),
    liveUrl: normalizeOptionalUrl(formData.get('liveUrl')),
    featured,
    status: formData.get('status') || ProjectStatus.COMPLETED,
    displayOrder:
      typeof rawDisplayOrder === 'string' && rawDisplayOrder.trim() !== ''
        ? rawDisplayOrder
        : 0,
  }

  const parsed = ProjectSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Validation error.',
      timestamp: Date.now(),
    }
  }

  const resolvedSlug = slugify(parsed.data.slug || parsed.data.title)
  if (!resolvedSlug) {
    return {
      success: false,
      error: 'Unable to generate a valid slug. Please provide an alphanumeric title or slug.',
      timestamp: Date.now(),
    }
  }

  try {
    const existingSlug = await prisma.project.findUnique({
      where: { slug: resolvedSlug },
      select: { id: true },
    })

    if (existingSlug) {
      return {
        success: false,
        error: `A project with slug "${resolvedSlug}" already exists.`,
        timestamp: Date.now(),
      }
    }

    const coverResult = await resolveCoverImage(formData, parsed.data.imageUrl)
    if (coverResult.error) {
      return {
        success: false,
        error: coverResult.error,
        timestamp: Date.now(),
      }
    }

    const skillIds = await filterValidSkillIds(formData.getAll('skillIds'))

    const project = await prisma.$transaction(async (tx) => {
      const created = await tx.project.create({
        data: {
          title: parsed.data.title,
          slug: resolvedSlug,
          description: parsed.data.description,
          imageUrl: coverResult.url,
          githubUrl: parsed.data.githubUrl || null,
          liveUrl: parsed.data.liveUrl || null,
          featured: Boolean(parsed.data.featured),
          status: parsed.data.status,
          displayOrder: Number(parsed.data.displayOrder) || 0,
        },
      })

      if (skillIds.length > 0) {
        await tx.projectSkill.createMany({
          data: skillIds.map((skillId) => ({
            projectId: created.id,
            skillId,
          })),
        })
      }

      return created
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'CREATE_PROJECT',
      entityType: 'Project',
      entityId: project.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/projects')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Project "${project.title}" created successfully.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[PROJECT_CREATE_ACTION_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to create project.'),
      timestamp: Date.now(),
    }
  }
}

export async function updateProjectAction(
  _prevState: ProjectActionResult | null,
  formData: FormData
): Promise<ProjectActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const featured =
    formData.get('featured') === 'true' || formData.get('featured') === 'on'

  const rawDisplayOrder = formData.get('displayOrder')
  const rawInput = {
    id: formData.get('id'),
    title: formData.get('title'),
    slug: formData.get('slug') || undefined,
    description: formData.get('description'),
    imageUrl: normalizeOptionalUrl(formData.get('imageUrl')),
    githubUrl: normalizeOptionalUrl(formData.get('githubUrl')),
    liveUrl: normalizeOptionalUrl(formData.get('liveUrl')),
    featured,
    status: formData.get('status') || ProjectStatus.COMPLETED,
    displayOrder:
      typeof rawDisplayOrder === 'string' && rawDisplayOrder.trim() !== ''
        ? rawDisplayOrder
        : 0,
  }

  const parsed = ProjectSchema.safeParse(rawInput)
  if (!parsed.success || !parsed.data.id) {
    return {
      success: false,
      error: !parsed.success
        ? parsed.error.issues[0]?.message || 'Validation error.'
        : 'Missing project ID.',
      timestamp: Date.now(),
    }
  }

  const projectId = parsed.data.id
  const resolvedSlug = slugify(parsed.data.slug || parsed.data.title)
  if (!resolvedSlug) {
    return {
      success: false,
      error: 'Unable to generate a valid slug. Please provide an alphanumeric title or slug.',
      timestamp: Date.now(),
    }
  }

  try {
    const conflictingSlug = await prisma.project.findFirst({
      where: {
        slug: resolvedSlug,
        NOT: { id: projectId },
      },
      select: { id: true },
    })

    if (conflictingSlug) {
      return {
        success: false,
        error: `Another project already uses the slug "${resolvedSlug}".`,
        timestamp: Date.now(),
      }
    }

    const coverResult = await resolveCoverImage(formData, parsed.data.imageUrl)
    if (coverResult.error) {
      return {
        success: false,
        error: coverResult.error,
        timestamp: Date.now(),
      }
    }

    const skillIds = await filterValidSkillIds(formData.getAll('skillIds'))

    const project = await prisma.$transaction(async (tx) => {
      const updated = await tx.project.update({
        where: { id: projectId },
        data: {
          title: parsed.data.title,
          slug: resolvedSlug,
          description: parsed.data.description,
          imageUrl: coverResult.url,
          githubUrl: parsed.data.githubUrl || null,
          liveUrl: parsed.data.liveUrl || null,
          featured: Boolean(parsed.data.featured),
          status: parsed.data.status,
          displayOrder: Number(parsed.data.displayOrder) || 0,
        },
      })

      await tx.projectSkill.deleteMany({
        where: { projectId },
      })

      if (skillIds.length > 0) {
        await tx.projectSkill.createMany({
          data: skillIds.map((skillId) => ({
            projectId,
            skillId,
          })),
        })
      }

      return updated
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'UPDATE_PROJECT',
      entityType: 'Project',
      entityId: project.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/projects')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Project "${project.title}" updated successfully.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[PROJECT_UPDATE_ACTION_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to update project.'),
      timestamp: Date.now(),
    }
  }
}

export async function deleteProjectAction(
  _prevState: ProjectActionResult | null,
  formData: FormData
): Promise<ProjectActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const id = formData.get('id')?.toString().trim()
  if (!id) {
    return { success: false, error: 'Missing project ID.', timestamp: Date.now() }
  }

  try {
    const project = await prisma.project.delete({
      where: { id },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'DELETE_PROJECT',
      entityType: 'Project',
      entityId: project.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/projects')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Project "${project.title}" deleted.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[PROJECT_DELETE_ACTION_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to delete project.'),
      timestamp: Date.now(),
    }
  }
}
