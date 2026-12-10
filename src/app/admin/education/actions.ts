'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { getCurrentAdmin } from '@/lib/auth'
import { logAdminAction } from '@/lib/audit'
import { getReadableErrorMessage } from '@/lib/errors'
import { invalidatePortfolioContextCache } from '@/lib/portfolio-context'

const EducationSchema = z.object({
  id: z.string().optional(),
  institution: z.string().trim().min(1, 'Institution is required'),
  degree: z.string().trim().min(1, 'Degree is required'),
  fieldOfStudy: z.string().trim().min(1, 'Field of study is required'),
  description: z.string().trim().optional(),
  startDate: z.string().min(1, 'Start date is required'),
  endDate: z.string().optional(),
  isCurrent: z.boolean().default(false),
  displayOrder: z.coerce.number().finite().int().default(0),
})

export type EducationActionResult = {
  success: boolean
  message?: string
  error?: string
  timestamp?: number
}

export async function createEducationAction(
  _prevState: EducationActionResult | null,
  formData: FormData
): Promise<EducationActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const isCurrent =
    formData.get('isCurrent') === 'true' || formData.get('isCurrent') === 'on'
  const rawOrder = formData.get('displayOrder')
  const rawInput = {
    institution: formData.get('institution'),
    degree: formData.get('degree'),
    fieldOfStudy: formData.get('fieldOfStudy'),
    description: formData.get('description') || undefined,
    startDate: formData.get('startDate'),
    endDate: isCurrent ? undefined : formData.get('endDate') || undefined,
    isCurrent,
    displayOrder:
      typeof rawOrder === 'string' && rawOrder.trim() !== '' ? rawOrder : 0,
  }

  const parsed = EducationSchema.safeParse(rawInput)
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message || 'Validation error',
      timestamp: Date.now(),
    }
  }

  try {
    const education = await prisma.education.create({
      data: {
        institution: parsed.data.institution,
        degree: parsed.data.degree,
        fieldOfStudy: parsed.data.fieldOfStudy,
        description: parsed.data.description || null,
        startDate: new Date(parsed.data.startDate),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
        isCurrent: parsed.data.isCurrent,
        displayOrder: parsed.data.displayOrder,
      },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'CREATE_EDUCATION',
      entityType: 'Education',
      entityId: education.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/education')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: 'Education entry created successfully.',
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[EDUCATION_CREATE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to create education entry.'),
      timestamp: Date.now(),
    }
  }
}

export async function updateEducationAction(
  _prevState: EducationActionResult | null,
  formData: FormData
): Promise<EducationActionResult> {
  const admin = await getCurrentAdmin()
  if (!admin) {
    return {
      success: false,
      error: 'Unauthorized: Session invalid or expired.',
      timestamp: Date.now(),
    }
  }

  const isCurrent =
    formData.get('isCurrent') === 'true' || formData.get('isCurrent') === 'on'
  const rawOrder = formData.get('displayOrder')
  const rawInput = {
    id: formData.get('id'),
    institution: formData.get('institution'),
    degree: formData.get('degree'),
    fieldOfStudy: formData.get('fieldOfStudy'),
    description: formData.get('description') || undefined,
    startDate: formData.get('startDate'),
    endDate: isCurrent ? undefined : formData.get('endDate') || undefined,
    isCurrent,
    displayOrder:
      typeof rawOrder === 'string' && rawOrder.trim() !== '' ? rawOrder : 0,
  }

  const parsed = EducationSchema.safeParse(rawInput)
  if (!parsed.success || !parsed.data.id) {
    return {
      success: false,
      error: !parsed.success ? parsed.error.issues[0]?.message : 'Missing ID',
      timestamp: Date.now(),
    }
  }

  try {
    const education = await prisma.education.update({
      where: { id: parsed.data.id },
      data: {
        institution: parsed.data.institution,
        degree: parsed.data.degree,
        fieldOfStudy: parsed.data.fieldOfStudy,
        description: parsed.data.description || null,
        startDate: new Date(parsed.data.startDate),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
        isCurrent: parsed.data.isCurrent,
        displayOrder: parsed.data.displayOrder,
      },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'UPDATE_EDUCATION',
      entityType: 'Education',
      entityId: education.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/education')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: 'Education entry updated successfully.',
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[EDUCATION_UPDATE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to update education entry.'),
      timestamp: Date.now(),
    }
  }
}

export async function deleteEducationAction(
  _prevState: EducationActionResult | null,
  formData: FormData
): Promise<EducationActionResult> {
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
    return {
      success: false,
      error: 'Missing education ID',
      timestamp: Date.now(),
    }
  }

  try {
    const education = await prisma.education.delete({
      where: { id },
    })

    await logAdminAction({
      adminId: admin.id,
      action: 'DELETE_EDUCATION',
      entityType: 'Education',
      entityId: education.id,
    })

    invalidatePortfolioContextCache()
    revalidatePath('/admin/education')
    revalidatePath('/admin')
    revalidatePath('/')

    return {
      success: true,
      message: 'Education entry deleted.',
      timestamp: Date.now(),
    }
  } catch (err: unknown) {
    console.error('[EDUCATION_DELETE_ERROR]', err)
    return {
      success: false,
      error: getReadableErrorMessage(err, 'Failed to delete education entry.'),
      timestamp: Date.now(),
    }
  }
}
