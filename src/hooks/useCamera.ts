import { useCallback, useEffect, useRef, useState } from 'react'

type Facing = 'user' | 'environment'

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [facing, setFacing] = useState<Facing>('user')

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop())
    streamRef.current = null
    setReady(false)
  }, [])

  const start = useCallback(
    async (mode: Facing = facing) => {
      stop()
      setError(null)
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            width: { ideal: 720 },
            height: { ideal: 720 },
            facingMode: mode,
          },
          audio: false,
        })
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
          await videoRef.current.play().catch(() => {})
        }
        setReady(true)
      } catch (e: unknown) {
        const err = e as DOMException
        if (err.name === 'NotAllowedError') {
          setError('Camera permission denied. Enable camera access in your browser settings.')
        } else if (err.name === 'NotFoundError') {
          setError('No camera found on this device.')
        } else {
          setError(err.message || 'Could not start camera.')
        }
        setReady(false)
      }
    },
    [facing, stop],
  )

  const switchCamera = useCallback(async () => {
    const next: Facing = facing === 'user' ? 'environment' : 'user'
    setFacing(next)
    await start(next)
  }, [facing, start])

  useEffect(() => {
    return () => stop()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return { videoRef, error, ready, facing, start, stop, switchCamera }
}

import { getLutCanvas, type LutKey } from '../filters/luts'
import { applyLutToCanvas } from '../filters/lutRenderer'

/**
 * Capture a single square frame from a video element, square-cropped from
 * the center, mirrored if requested, and color-graded through the LUT.
 */
export function captureFrame(
  video: HTMLVideoElement,
  size: number,
  filter: LutKey,
  mirror: boolean,
): HTMLCanvasElement {
  // 1) draw the square crop into a clean canvas (no filter applied yet)
  const cropped = document.createElement('canvas')
  cropped.width = size
  cropped.height = size
  const ctx = cropped.getContext('2d')!
  const vw = video.videoWidth
  const vh = video.videoHeight
  const s = Math.min(vw, vh)
  const sx = (vw - s) / 2
  const sy = (vh - s) / 2
  ctx.save()
  if (mirror) {
    ctx.translate(size, 0)
    ctx.scale(-1, 1)
  }
  ctx.drawImage(video, sx, sy, s, s, 0, 0, size, size)
  ctx.restore()

  // 2) if the filter is "none" we're done
  if (filter === 'none') return cropped

  // 3) apply the LUT into a destination canvas
  const dest = document.createElement('canvas')
  dest.width = size
  dest.height = size
  const ok = applyLutToCanvas(cropped, getLutCanvas(filter), dest)
  return ok ? dest : cropped
}
