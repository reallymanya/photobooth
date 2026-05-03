const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif']
const MAX_BYTES = 10 * 1024 * 1024

export type UploadError = string

export async function loadAndSquareCrop(
  file: File,
  size = 720,
): Promise<HTMLCanvasElement> {
  let blob: Blob = file
  const looksHeic =
    file.type === 'image/heic' ||
    file.type === 'image/heif' ||
    /\.heic$|\.heif$/i.test(file.name)

  if (looksHeic) {
    // dynamic import keeps heic2any out of the main bundle
    const mod = (await import('heic2any')).default as (opts: {
      blob: Blob
      toType?: string
      quality?: number
    }) => Promise<Blob | Blob[]>
    const out = await mod({ blob: file, toType: 'image/jpeg', quality: 0.92 })
    blob = Array.isArray(out) ? out[0] : out
  }

  const bitmap = await createImageBitmap(blob)
  const s = Math.min(bitmap.width, bitmap.height)
  const sx = (bitmap.width - s) / 2
  const sy = (bitmap.height - s) / 2
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')!
  ctx.drawImage(bitmap, sx, sy, s, s, 0, 0, size, size)
  bitmap.close()
  return canvas
}

export function validateFile(file: File): UploadError | null {
  const ok =
    ACCEPTED.includes(file.type) ||
    /\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)
  if (!ok) return `“${file.name}” isn't a supported image (try JPG, PNG, WEBP, or HEIC).`
  if (file.size > MAX_BYTES) return `“${file.name}” is over 10MB.`
  return null
}
