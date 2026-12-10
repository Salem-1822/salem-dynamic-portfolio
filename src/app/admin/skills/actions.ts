'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'
import { logAdminAction } from '@/lib/audit'
import { getReadableErrorMessage } from '@/lib/errors'
import { invalidatePortfolioContextCache } from '@/lib/portfolio-context'
import { SkillCategory } from '@prisma/client'

const SkillSchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1, 'Skill name is required'),
  category: z.nativeEnum(SkillCategory, {
    message: 'Invalid category',
  }),
  level: z.coerce.number().finite().int().min(1).max(100).optional().nullable(),
  icon: z.string().trim().optional().nullable(),
  displayOrder: z.coerce.number().finite().int().default(0),
})

export type SkillActionResult = {
  success: boolean
  message?: string
  error?: string
  timestamp?: number
}

function parseOptionalNumber(entry: FormDataEntryValue | null): number | null {
  if (typeof entry !== 'string' || entry.trim() === '') return null
  return Number(entry)
}

export async function createSkillAction(
  _prevState: SkillActionResult | null,
  formData: FormData
): Promise<SkillActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const rawOrder = formData.get('displayOrder')
  const rawInput = {
    name: formData.get('name'),
    category: formData.get('category'),
    level: parseOptionalNumber(formData.get('level')),
    icon: formData.get('icon') || null,
    displayOrder:
      typeof rawOrder === 'string' && rawOrder.trim() !== '' ? rawOrder : 0,
  }

  const parsed = SkillSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Validation error',
      timestamp: Date.now(),
    }
  }

  try {
    const skill = await prisma.skill.create({
      data: {
        name: parsed.data.name,
        category: parsed.data.category,
        level: parsed.data.level ?? null,
        icon: parsed.data.icon || null,
        displayOrder: parsed.data.displayOrder,
      },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'CREATE_SKILL',
      entityType: 'Skill',
      entityId: skill.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/skills')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Skill "${skill.name}" created successfully.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[SKILL_CREATE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to create skill.'),
      timestamp: Date.now(),
    }
  }
}

export async function updateSkillAction(
  _prevState: SkillActionResult | null,
  formData: FormData
): Promise<SkillActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const rawOrder = formData.get('displayOrder')
  const rawInput = {
    id: formData.get('id'),
    name: formData.get('name'),
    category: formData.get('category'),
    level: parseOptionalNumber(formData.get('level')),
    icon: formData.get('icon') || null,
    displayOrder:
      typeof rawOrder === 'string' && rawOrder.trim() !== '' ? rawOrder : 0,
  }

  const parsed = SkillSchema.safeParse(rawInput)
  if (!parsed.success || !parsed.data.id) {
    return {
      success: false,
      error: !parsed.success
        ? parsed.error.issues[0]?.message
        : 'Missing skill ID',
      timestamp: Date.now(),
    }
  }

  try {
    const skill = await prisma.skill.update({
      where: { id: parsed.data.id },
      data: {
        name: parsed.data.name,
        category: parsed.data.category,
        level: parsed.data.level ?? null,
        icon: parsed.data.icon || null,
        displayOrder: parsed.data.displayOrder,
      },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'UPDATE_SKILL',
      entityType: 'Skill',
      entityId: skill.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/skills')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Skill "${skill.name}" updated successfully.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[SKILL_UPDATE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to update skill.'),
      timestamp: Date.now(),
    }
  }
}

export async function deleteSkillAction(
  _prevState: SkillActionResult | null,
  formData: FormData
): Promise<SkillActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const id = formData.get('id')?.toString()
  if (!id) {
    return { success: false, error: 'Missing skill ID', timestamp: Date.now() }
  }

  try {
    const skill = await prisma.skill.delete({
      where: { id },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'DELETE_SKILL',
      entityType: 'Skill',
      entityId: skill.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/skills')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: `Skill "${skill.name}" deleted successfully.`,
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[SKILL_DELETE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to delete skill.'),
      timestamp: Date.now(),
    }
  }
}
