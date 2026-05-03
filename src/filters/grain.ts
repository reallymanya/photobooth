let cachedGrain: HTMLImageElement | null = null
let cachedGrainPromise: Promise<HTMLImageElement> | null = null

export function loadGrain(): Promise<HTMLImageElement> {
  if (cachedGrain) return Promise.resolve(cachedGrain)
  if (cachedGrainPromise) return cachedGrainPromise
  cachedGrainPromise = new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      cachedGrain = img
      resolve(img)
    }
    img.onerror = reject
    img.src = '/grain.png'
  })
  return cachedGrainPromise
}

export function paintGrain(
  ctx: CanvasRenderingContext2D,
  grain: HTMLImageElement,
  width: number,
  height: number,
  opacity = 0.1,
) {
  ctx.save()
  ctx.globalAlpha = opacity
  ctx.globalCompositeOperation = 'source-over'
  // tile the grain over the area
  const tile = grain.width
  for (let y = 0; y < height; y += tile) {
    for (let x = 0; x < width; x += tile) {
      ctx.drawImage(grain, x, y)
    }
  }
  ctx.restore()
}
