import { v2 as cloudinary, type UploadApiOptions } from 'cloudinary'
import { getReadableErrorMessage } from './errors'

export interface CloudinaryUploadOptions {
  folder: string
  resourceType?: 'image' | 'raw' | 'auto'
  accessMode?: 'public' | 'authenticated'
  publicId?: string
}

export interface CloudinaryUploadResult {
  secureUrl: string
  publicId: string
  bytes: number
}

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim()
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim()
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim()

  if (!cloudName || !apiKey || !apiSecret) {
    const missing = [
      !cloudName && 'CLOUDINARY_CLOUD_NAME',
      !apiKey && 'CLOUDINARY_API_KEY',
      !apiSecret && 'CLOUDINARY_API_SECRET',
    ]
      .filter(Boolean)
      .join(', ')

    console.error(`[CLOUDINARY_CONFIG_ERROR] Missing environment variables: ${missing}`)
    throw new Error(
      `Missing Cloudinary configuration (${missing}). Please verify your .env settings.`
    )
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  })
}

/**
 * Uploads a Buffer directly to Cloudinary using upload_stream.
 * Always rejects with a proper Error instance containing descriptive context.
 */
export async function uploadToCloudinary(
  buffer: Buffer,
  options: CloudinaryUploadOptions
): Promise<CloudinaryUploadResult> {
  configureCloudinary()

  const uploadOptions: UploadApiOptions = {
    folder: options.folder,
    resource_type: options.resourceType ?? 'auto',
    access_mode: options.accessMode ?? 'public',
    ...(options.publicId ? { public_id: options.publicId } : {}),
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) {
        const readable = getReadableErrorMessage(
          error,
          'Cloudinary upload failed without returning a result.'
        )
        console.error('[CLOUDINARY_UPLOAD_ERROR]', {
          folder: options.folder,
          resourceType: uploadOptions.resource_type,
          error,
        })
        reject(
          new Error(
            `Cloudinary upload failed: ${readable}. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in .env.`
          )
        )
        return
      }

      resolve({
        secureUrl: result.secure_url,
        publicId: result.public_id,
        bytes: result.bytes,
      })
    })

    stream.on('error', (streamErr) => {
      const readable = getReadableErrorMessage(streamErr, 'Upload stream failure.')
      console.error('[CLOUDINARY_STREAM_ERROR]', streamErr)
      reject(new Error(`Cloudinary stream error: ${readable}`))
    })

    stream.end(buffer)
  })
}

/**
 * Deletes an asset from Cloudinary by its publicId.
 * When resourceType is 'auto', tries deleting as 'image' and 'raw' to handle PDFs or images safely.
 */
export async function deleteFromCloudinary(
  publicId: string,
  resourceType: 'image' | 'raw' | 'auto' = 'image'
): Promise<void> {
  configureCloudinary()

  const typesToAttempt: Array<'image' | 'raw'> =
    resourceType === 'auto' ? ['image', 'raw'] : [resourceType]

  let lastError: unknown = null

  for (const type of typesToAttempt) {
    try {
      const response = await cloudinary.uploader.destroy(publicId, {
        resource_type: type,
        invalidate: true,
      })

      if (response?.result === 'ok') {
        return
      }

      if (response?.result === 'not found') {
        continue
      }
    } catch (error) {
      console.error('[CLOUDINARY_DELETE_ERROR]', { publicId, type, error })
      lastError = error
    }
  }

  if (lastError) {
    throw new Error(
      `Cloudinary deletion failed: ${getReadableErrorMessage(lastError, 'Unknown Cloudinary error')}`
    )
  }
}

/**
 * Converts a Cloudinary delivery URL into a forced-attachment URL using `fl_attachment`.
 */
export function getCloudinaryAttachmentUrl(secureUrl: string): string {
  if (!secureUrl.includes('/upload/')) {
    return secureUrl
  }
  return secureUrl.replace('/upload/', '/upload/fl_attachment/')
}
