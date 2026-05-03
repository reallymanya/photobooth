// Procedural HALD CLUT generation for film-stock emulation.
// Each LUT is generated as a 289×17 strip image (size-17 LUT) usable as
// a WebGL texture by the lutRenderer. Cached after first build.

const SIZE = 17

function clamp01(x: number): number {
  return Math.max(0, Math.min(1, x))
}
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}
function lum(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b
}
function tone(x: number, gamma: number, lift: number, gain: number): number {
  const lifted = clamp01(x + lift * (1 - x) * (1 - x))
  return clamp01(Math.pow(clamp01(lifted * gain), gamma))
}
function saturate(
  r: number,
  g: number,
  b: number,
  amt: number,
): [number, number, number] {
  const l = lum(r, g, b)
  return [lerp(l, r, amt), lerp(l, g, amt), lerp(l, b, amt)]
}

type Transform = (r: number, g: number, b: number) => [number, number, number]

function generateHaldCanvas(transform: Transform): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = SIZE * SIZE // 289
  canvas.height = SIZE       // 17
  const ctx = canvas.getContext('2d')!
  const imgData = ctx.createImageData(canvas.width, canvas.height)
  for (let bIdx = 0; bIdx < SIZE; bIdx++) {
    for (let g = 0; g < SIZE; g++) {
      for (let r = 0; r < SIZE; r++) {
        const rN = r / (SIZE - 1)
        const gN = g / (SIZE - 1)
        const bN = bIdx / (SIZE - 1)
        const [oR, oG, oB] = transform(rN, gN, bN)
        const x = bIdx * SIZE + r
        const y = g
        const i = (y * canvas.width + x) * 4
        imgData.data[i] = Math.round(clamp01(oR) * 255)
        imgData.data[i + 1] = Math.round(clamp01(oG) * 255)
        imgData.data[i + 2] = Math.round(clamp01(oB) * 255)
        imgData.data[i + 3] = 255
      }
    }
  }
  ctx.putImageData(imgData, 0, 0)
  return canvas
}

// ---------- Film-stock transforms ----------

const identity: Transform = (r, g, b) => [r, g, b]

// Kodak Portra 400 — warm skin, soft S-curve, gentle desaturation
const portra: Transform = (r, g, b) => {
  let nr = tone(r, 0.92, 0.04, 0.97)
  let ng = tone(g, 0.92, 0.03, 0.97)
  let nb = tone(b, 0.95, 0.02, 0.95)
  // skin warmth (red push in mid-tones)
  const l = lum(nr, ng, nb)
  const midMask = 1 - Math.min(1, Math.abs(l - 0.5) * 2.5)
  nr += midMask * 0.035
  ng += midMask * 0.012
  nb -= midMask * 0.022
  // overall warm cast
  nr += 0.012
  nb -= 0.012
  ;[nr, ng, nb] = saturate(nr, ng, nb, 0.94)
  return [nr, ng, nb]
}

// Cinestill 800T — strong tungsten warmth, magenta halation, cool shadows
const cinestill: Transform = (r, g, b) => {
  let nr = tone(r, 0.88, 0.02, 1.0)
  let ng = tone(g, 0.92, 0.02, 0.95)
  let nb = tone(b, 1.05, 0.01, 0.9)
  // warm cast
  nr += 0.05
  ng += 0.015
  nb -= 0.05
  // cool shadows
  const l = lum(nr, ng, nb)
  const shadowMask = Math.max(0, 1 - l * 2.5)
  nr -= shadowMask * 0.03
  nb += shadowMask * 0.02
  // pink-magenta highlight halation
  const hlMask = Math.max(0, l - 0.7) * 3.3
  nr += hlMask * 0.04
  nb += hlMask * 0.025
  ;[nr, ng, nb] = saturate(nr, ng, nb, 1.08)
  return [nr, ng, nb]
}

// Fuji Pro 400H — airy, lifted, soft pink, mild contrast
const fuji400h: Transform = (r, g, b) => {
  let nr = tone(r, 0.95, 0.06, 0.95)
  let ng = tone(g, 0.95, 0.05, 0.95)
  let nb = tone(b, 0.98, 0.04, 0.95)
  // pink/peach skin
  const l = lum(nr, ng, nb)
  const midMask = 1 - Math.min(1, Math.abs(l - 0.55) * 2.5)
  nr += midMask * 0.03
  nb += midMask * 0.012 // hint of magenta
  // greens shifted toward teal
  const greenness = Math.max(0, ng - Math.max(nr, nb))
  ng -= greenness * 0.06
  nb += greenness * 0.04
  // softer blacks
  nr = nr * 0.97 + 0.025
  ng = ng * 0.97 + 0.025
  nb = nb * 0.97 + 0.030
  ;[nr, ng, nb] = saturate(nr, ng, nb, 0.95)
  return [nr, ng, nb]
}

// Kodak Gold 200 — sunny, vibrant, warm
const gold: Transform = (r, g, b) => {
  let nr = tone(r, 0.95, 0.0, 1.05)
  let ng = tone(g, 0.95, 0.0, 1.0)
  let nb = tone(b, 1.0, 0.0, 0.95)
  nr += 0.025
  ng += 0.015
  nb -= 0.025
  ;[nr, ng, nb] = saturate(nr, ng, nb, 1.15)
  return [nr, ng, nb]
}

// Polaroid 600 — faded, lifted, slight cyan-magenta cast
const polaroid: Transform = (r, g, b) => {
  let nr = tone(r, 1.0, 0.08, 0.92)
  let ng = tone(g, 1.0, 0.07, 0.92)
  let nb = tone(b, 1.0, 0.10, 0.92)
  const l = lum(nr, ng, nb)
  // lifted shadows with slight cyan
  const shadowMask = Math.max(0, 1 - l * 2)
  nb += shadowMask * 0.02
  ng += shadowMask * 0.01
  // magenta highlights
  const hlMask = Math.max(0, l - 0.7) * 3.3
  nr += hlMask * 0.025
  nb += hlMask * 0.015
  ;[nr, ng, nb] = saturate(nr, ng, nb, 0.85)
  return [nr, ng, nb]
}

// Ilford HP5 — punchy B&W with skin-friendly luminance weighting
const hp5: Transform = (r, g, b) => {
  const l = 0.32 * r + 0.55 * g + 0.13 * b
  const punched = clamp01(0.5 + (l - 0.5) * 1.25 + 0.02)
  return [punched, punched, punched]
}

// CPM 35 — vintage 35mm point-and-shoot grit
// (warm contrast, magenta shadows, slight green roll-off, heavy grain via overlay)
const cpm35: Transform = (r, g, b) => {
  let nr = tone(r, 0.85, 0.05, 1.05)
  let ng = tone(g, 0.88, 0.05, 1.0)
  let nb = tone(b, 0.95, 0.03, 0.92)
  // overall warm cast
  nr += 0.03
  nb -= 0.025
  // magenta shadows + crushed greens for retro feel
  const l = lum(nr, ng, nb)
  const shadowMask = Math.max(0, 1 - l * 2.2)
  nr += shadowMask * 0.025
  nb += shadowMask * 0.018
  ng -= shadowMask * 0.015
  // mild contrast S-curve via gain
  const sCurve = (x: number) => clamp01(0.5 + Math.tanh((x - 0.5) * 1.6) * 0.55)
  nr = sCurve(nr); ng = sCurve(ng); nb = sCurve(nb)
  // slight saturation boost
  ;[nr, ng, nb] = saturate(nr, ng, nb, 1.1)
  return [nr, ng, nb]
}

// Kodak Tri-X 400 — gritty grainy B&W
const trix: Transform = (r, g, b) => {
  const l = 0.30 * r + 0.60 * g + 0.10 * b
  // strong S-curve for grit
  const punched = clamp01(0.5 + Math.tanh((l - 0.5) * 2.6) * 0.58)
  return [punched, punched, punched]
}

// ---------- Public API ----------

export type LutKey =
  | 'none'
  | 'portra'
  | 'cinestill'
  | 'fuji400h'
  | 'gold'
  | 'polaroid'
  | 'hp5'
  | 'cpm35'
  | 'trix'

const transforms: Record<LutKey, Transform> = {
  none: identity,
  portra,
  cinestill,
  fuji400h,
  gold,
  polaroid,
  hp5,
  cpm35,
  trix,
}

const cache = new Map<LutKey, HTMLCanvasElement>()

export function getLutCanvas(key: LutKey): HTMLCanvasElement {
  let c = cache.get(key)
  if (!c) {
    c = generateHaldCanvas(transforms[key])
    cache.set(key, c)
  }
  return c
}
