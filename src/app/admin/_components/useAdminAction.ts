'use client'

import { useActionState } from 'react'

export interface AdminActionResult {
  success: boolean
  message?: string
  error?: string
}

/**
 * Wraps a Next.js Server Action with React 19 useActionState and invokes
 * onResult inside the action lifecycle rather than inside a cascading useEffect.
 */
export function useAdminAction<T extends AdminActionResult>(
  serverAction: (prevState: T | null, formData: FormData) => Promise<T>,
  onResult?: (result: T) => void
) {
  return useActionState<T | null, FormData>(async (prevState, formData) => {
    const result = await serverAction(prevState, formData)
    onResult?.(result)
    return result
  }, null)
}
