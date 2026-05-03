import { loadGrain, paintGrain } from '../filters/grain'
import { getLutCanvas, type LutKey } from '../filters/luts'
import { applyLutToCanvas } from '../filters/lutRenderer'
import { FILTERS } from '../filters/presets'

// Film-strip layout: black film stock with sprocket perforations down each edge,
// 4 photo cells stacked between, cream text footer.
export const STRIP_W = 540
export const STRIP_H = 2100
export const SIDE_PAD = 40 // sprocket region width on each side
export const TOP_PAD = 50
export const CELL = STRIP_W - 2 * SIDE_PAD // 460
export const GAP = 22
export const FOOTER_H = 80

const FILM_BG = '#141416'
const FILM_TEXT = '#FEF3E2'
const SPROCKET_W = 18
const SPROCKET_H = 16
const SPROCKET_R = 4

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.lineTo(x + w - r, y)
  ctx.quadraticCurveTo(x + w, y, x + w, y + r)
  ctx.lineTo(x + w, y + h - r)
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  ctx.lineTo(x + r, y + h)
  ctx.quadraticCurveTo(x, y + h, x, y + h - r)
  ctx.lineTo(x, y + r)
  ctx.quadraticCurveTo(x, y, x + r, y)
  ctx.closePath()
}

/**
 * Compose 4 photos into a film-strip canvas:
 *   • black film stock background
 *   • 4 cells of CELL×CELL stacked vertically with GAP between
 *   • sprocket perforations along left and right edges
 *   • cream-colored footer with date + "PHOTOBOOTH" wordmark
 * Filter is baked in. Grain overlays only the photo region.
 */
export async function compositeStrip(
  photos: HTMLCanvasElement[],
  filter: LutKey,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas')
  canvas.width = STRIP_W
  canvas.height = STRIP_H
  const ctx = canvas.getContext('2d')!

  // black film background
  ctx.fillStyle = FILM_BG
  ctx.fillRect(0, 0, STRIP_W, STRIP_H)

  // photo cells — apply LUT per photo via WebGL
  for (let i = 0; i < 4; i++) {
    const x = SIDE_PAD
    const y = TOP_PAD + i * (CELL + GAP)
    const photo = photos[i]
    if (!photo) {
      ctx.fillStyle = '#2a2a2a'
      ctx.fillRect(x, y, CELL, CELL)
      continue
    }
    if (filter === 'none') {
      ctx.drawImage(photo, x, y, CELL, CELL)
      continue
    }
    // downscale into a CELL-sized canvas first, then run the LUT pass
    const scaled = document.createElement('canvas')
    scaled.width = CELL
    scaled.height = CELL
    scaled.getContext('2d')!.drawImage(photo, 0, 0, CELL, CELL)
    const out = document.createElement('canvas')
    out.width = CELL
    out.height = CELL
    const ok = applyLutToCanvas(scaled, getLutCanvas(filter), out)
    ctx.drawImage(ok ? out : scaled, x, y, CELL, CELL)
  }

  // grain overlay over photo region — opacity driven by the chosen filter
  try {
    const grain = await loadGrain()
    const photoTop = TOP_PAD
    const photoBottom = TOP_PAD + 4 * CELL + 3 * GAP
    const grainAmount = FILTERS[filter].grain
    ctx.save()
    ctx.beginPath()
    ctx.rect(SIDE_PAD, photoTop, CELL, photoBottom - photoTop)
    ctx.clip()
    paintGrain(ctx, grain, STRIP_W, photoBottom, grainAmount)
    ctx.restore()
  } catch {
    /* grain optional */
  }

  // sprocket holes on each side
  const sprocketTop = TOP_PAD - 14
  const sprocketBottom = TOP_PAD + 4 * CELL + 3 * GAP + 14
  const sprocketRegionH = sprocketBottom - sprocketTop
  const spacing = 38
  const count = Math.floor(sprocketRegionH / spacing)
  const startY =
    sprocketTop +
    (sprocketRegionH - count * spacing) / 2 +
    spacing / 2 -
    SPROCKET_H / 2

  ctx.fillStyle = FILM_TEXT
  for (let i = 0; i < count; i++) {
    const y = startY + i * spacing
    const leftX = (SIDE_PAD - SPROCKET_W) / 2
    const rightX = STRIP_W - SIDE_PAD + (SIDE_PAD - SPROCKET_W) / 2
    roundRect(ctx, leftX, y, SPROCKET_W, SPROCKET_H, SPROCKET_R)
    ctx.fill()
    roundRect(ctx, rightX, y, SPROCKET_W, SPROCKET_H, SPROCKET_R)
    ctx.fill()
  }

  // small frame numbers along the strip (e.g. "12A", "13") — vintage detail
  ctx.fillStyle = '#FF6F61'
  ctx.font = '500 11px "Inter", system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'center'
  for (let i = 0; i < 4; i++) {
    const y = TOP_PAD + i * (CELL + GAP) - GAP / 2
    if (i > 0) {
      ctx.fillText(`${10 + i}A`, SIDE_PAD / 2, y)
      ctx.fillText(`${10 + i}A`, STRIP_W - SIDE_PAD / 2, y)
    }
  }

  // footer
  const footerY = STRIP_H - FOOTER_H
  ctx.fillStyle = FILM_TEXT
  ctx.textBaseline = 'middle'
  ctx.textAlign = 'left'
  ctx.font = '500 16px "Inter", system-ui, sans-serif'
  const date = new Date()
  const dateStr = date
    .toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
    .toUpperCase()
  ctx.fillText(dateStr, SIDE_PAD + 4, footerY + FOOTER_H / 2)

  ctx.font = '500 38px "Caveat", cursive'
  ctx.textAlign = 'right'
  ctx.fillText('photobooth', STRIP_W - SIDE_PAD - 4, footerY + FOOTER_H / 2 + 2)

  return canvas
}
