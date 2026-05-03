import { useEffect, useMemo, useRef, useState } from 'react'
import { FILTER_ORDER, FILTERS, type FilterKey } from '../filters/presets'
import { getLutCanvas } from '../filters/luts'
import { applyLutToCanvas } from '../filters/lutRenderer'

const THUMB_PX = 96

type Props = {
  value: FilterKey
  onChange: (k: FilterKey) => void
  /** Optional source image to use as the filter preview. Falls back to a
   *  procedural skin-tone sample. Pass a data URL or a canvas element. */
  thumbnailSrc?: string
  thumbnailCanvas?: HTMLCanvasElement
  disabled?: boolean
}

let cachedSample: HTMLCanvasElement | null = null
function getSampleImage(): HTMLCanvasElement {
  if (cachedSample) return cachedSample
  const c = document.createElement('canvas')
  c.width = c.height = THUMB_PX
  const ctx = c.getContext('2d')!

  // sky / wall gradient
  const bg = ctx.createLinearGradient(0, 0, 0, THUMB_PX)
  bg.addColorStop(0, '#E8C9A8')
  bg.addColorStop(1, '#A57755')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, THUMB_PX, THUMB_PX)

  // hair shadow
  ctx.fillStyle = '#3a2218'
  ctx.beginPath()
  ctx.ellipse(THUMB_PX / 2, THUMB_PX * 0.32, THUMB_PX * 0.36, THUMB_PX * 0.22, 0, 0, Math.PI)
  ctx.fill()

  // face oval
  const face = ctx.createRadialGradient(
    THUMB_PX * 0.5,
    THUMB_PX * 0.42,
    4,
    THUMB_PX * 0.5,
    THUMB_PX * 0.5,
    THUMB_PX * 0.42,
  )
  face.addColorStop(0, '#FFD8BE')
  face.addColorStop(0.6, '#E8B097')
  face.addColorStop(1, '#A57755')
  ctx.fillStyle = face
  ctx.beginPath()
  ctx.ellipse(THUMB_PX / 2, THUMB_PX * 0.55, THUMB_PX * 0.3, THUMB_PX * 0.36, 0, 0, Math.PI * 2)
  ctx.fill()

  // hint of lips
  ctx.fillStyle = '#a8395a'
  ctx.beginPath()
  ctx.ellipse(THUMB_PX / 2, THUMB_PX * 0.7, THUMB_PX * 0.08, THUMB_PX * 0.025, 0, 0, Math.PI * 2)
  ctx.fill()

  cachedSample = c
  return c
}

function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = url
  })
}

export function FilterCarousel({ value, onChange, thumbnailSrc, thumbnailCanvas, disabled }: Props) {
  const [thumbs, setThumbs] = useState<Record<string, string>>({})
  const versionRef = useRef(0)

  // base canvas to use for thumbnail generation
  const sourcePromise = useMemo(async (): Promise<HTMLCanvasElement> => {
    if (thumbnailCanvas) {
      const c = document.createElement('canvas')
      c.width = c.height = THUMB_PX
      c.getContext('2d')!.drawImage(thumbnailCanvas, 0, 0, THUMB_PX, THUMB_PX)
      return c
    }
    if (thumbnailSrc) {
      try {
        const img = await loadImageFromUrl(thumbnailSrc)
        const c = document.createElement('canvas')
        c.width = c.height = THUMB_PX
        // square-crop center
        const s = Math.min(img.width, img.height)
        const sx = (img.width - s) / 2
        const sy = (img.height - s) / 2
        c.getContext('2d')!.drawImage(img, sx, sy, s, s, 0, 0, THUMB_PX, THUMB_PX)
        return c
      } catch {
        return getSampleImage()
      }
    }
    return getSampleImage()
  }, [thumbnailSrc, thumbnailCanvas])

  useEffect(() => {
    let cancelled = false
    const v = ++versionRef.current
    sourcePromise.then((source) => {
      if (cancelled || v !== versionRef.current) return
      const out: Record<string, string> = {}
      for (const key of FILTER_ORDER) {
        if (key === 'none') {
          out[key] = source.toDataURL('image/jpeg', 0.85)
          continue
        }
        const dest = document.createElement('canvas')
        dest.width = dest.height = THUMB_PX
        const ok = applyLutToCanvas(source, getLutCanvas(key), dest)
        out[key] = (ok ? dest : source).toDataURL('image/jpeg', 0.85)
      }
      setThumbs(out)
    })
    return () => {
      cancelled = true
    }
  }, [sourcePromise])

  return (
    <div
      className={`w-full overflow-x-auto no-scrollbar ${disabled ? 'opacity-60 pointer-events-none' : ''}`}
    >
      <div className="flex gap-2 px-1 py-1 min-w-max">
        {FILTER_ORDER.map((key) => {
          const active = value === key
          const thumb = thumbs[key]
          return (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key)}
              className={`flex flex-col items-center gap-1 rounded-2xl p-1.5 transition ${
                active ? 'bg-brown-warm text-cream' : 'bg-white/70 text-brown-warm hover:bg-white'
              }`}
            >
              <div className="h-14 w-14 overflow-hidden rounded-xl bg-brown-warm/10">
                {thumb && (
                  <img
                    src={thumb}
                    alt=""
                    draggable={false}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
              </div>
              <span className="text-[11px] font-medium leading-tight">{FILTERS[key].label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
