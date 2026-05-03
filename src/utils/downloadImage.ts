export function downloadCanvas(canvas: HTMLCanvasElement, filename: string) {
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }, 'image/png')
}

export async function shareCanvas(canvas: HTMLCanvasElement, filename: string) {
  if (typeof navigator === 'undefined' || !('share' in navigator)) return false
  return new Promise<boolean>((resolve) => {
    canvas.toBlob(async (blob) => {
      if (!blob) return resolve(false)
      const file = new File([blob], filename, { type: 'image/png' })
      const data: ShareData & { files?: File[] } = { files: [file], title: 'Photobooth strip' }
      // some browsers require canShare()
      const navAny = navigator as Navigator & { canShare?: (d: ShareData) => boolean }
      if (navAny.canShare && !navAny.canShare(data)) return resolve(false)
      try {
        await navigator.share(data)
        resolve(true)
      } catch {
        resolve(false)
      }
    }, 'image/png')
  })
}

export function timestampName(): string {
  const d = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `photobooth-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}.png`
}
