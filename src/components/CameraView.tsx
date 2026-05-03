import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Maximize2, Minimize2, RefreshCw, X } from 'lucide-react'
import { useCamera, captureFrame } from '../hooks/useCamera'
import { useCountdown } from '../hooks/useCountdown'
import { Countdown } from './Countdown'
import { FilterCarousel } from './FilterCarousel'
import { FILTERS, type FilterKey } from '../filters/presets'
import { getLutCanvas } from '../filters/luts'
import { applyLutToCanvas, isLutSupported } from '../filters/lutRenderer'

const TOTAL_SHOTS = 4
const BREATHER_MS = 1500
const PREVIEW_SIZE = 640

type Props = {
  filter: FilterKey
  onFilterChange: (f: FilterKey) => void
  onComplete: (shots: HTMLCanvasElement[]) => void
  onCancel: () => void
}

export function CameraView({ filter, onFilterChange, onComplete, onCancel }: Props) {
  const { videoRef, error, ready, facing, start, switchCamera } = useCamera()
  const [phase, setPhase] = useState<'idle' | 'countdown' | 'flash' | 'breather'>('idle')
  const [shotCount, setShotCount] = useState(0)
  const [shots, setShots] = useState<HTMLCanvasElement[]>([])
  const [expanded, setExpanded] = useState(false)

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const lutAvailable = useRef(isLutSupported())

  useEffect(() => {
    start()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // page-level fullscreen support (separate from the in-square expand mode)
  const [isFs, setIsFs] = useState(
    typeof document !== 'undefined' && !!document.fullscreenElement,
  )
  const fsSupported =
    typeof document !== 'undefined' &&
    !!document.documentElement.requestFullscreen
  useEffect(() => {
    if (!fsSupported) return
    const onChange = () => setIsFs(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [fsSupported])
  const toggleFs = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen()
      else await document.documentElement.requestFullscreen()
    } catch {
      /* ignore */
    }
  }
  useEffect(() => {
    return () => {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
      setExpanded(false)
    }
  }, [])

  const mirror = facing === 'user'
  const showPreviewCanvas = lutAvailable.current && filter !== 'none'

  useEffect(() => {
    if (!showPreviewCanvas) return
    let raf = 0
    let stopped = false
    const tick = () => {
      if (stopped) return
      const video = videoRef.current
      const canvas = previewCanvasRef.current
      if (video && canvas && video.readyState >= 2 && video.videoWidth > 0) {
        if (canvas.width !== PREVIEW_SIZE || canvas.height !== PREVIEW_SIZE) {
          canvas.width = PREVIEW_SIZE
          canvas.height = PREVIEW_SIZE
        }
        applyLutToCanvas(video, getLutCanvas(filter), canvas)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      stopped = true
      cancelAnimationFrame(raf)
    }
  }, [showPreviewCanvas, filter, mirror, videoRef])

  const beginShot = () => setPhase('countdown')

  const handleCountdownDone = () => {
    if (!videoRef.current) return
    const cv = captureFrame(videoRef.current, 720, filter, mirror)
    const next = [...shots, cv]
    setShots(next)
    setShotCount((c) => c + 1)
    setPhase('flash')
    window.setTimeout(() => {
      if (next.length >= TOTAL_SHOTS) {
        // exit expanded automatically before transitioning out
        setExpanded(false)
        onComplete(next)
        return
      }
      setPhase('breather')
      window.setTimeout(() => setPhase('countdown'), BREATHER_MS)
    }, 350)
  }

  const countingDown = phase === 'countdown'
  const count = useCountdown(3, handleCountdownDone, countingDown)

  // ---------- shared inner content (video + canvas + overlays) ----------
  // Same JSX rendered inside whichever container is active. The video/canvas
  // refs stay mounted across mode switches so the camera stream isn't lost.
  const innerContent = (
    <>
      <video
        ref={videoRef}
        playsInline
        muted
        autoPlay
        style={{
          transform: mirror ? 'scaleX(-1)' : undefined,
          visibility: showPreviewCanvas ? 'hidden' : 'visible',
        }}
        className="h-full w-full object-cover bg-black"
      />
      <canvas
        ref={previewCanvasRef}
        style={{
          display: showPreviewCanvas ? 'block' : 'none',
          transform: mirror ? 'scaleX(-1)' : undefined,
        }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      {showPreviewCanvas && FILTERS[filter].grain > 0 && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: 'url(/grain.png)',
            backgroundSize: '512px 512px',
            backgroundRepeat: 'repeat',
            opacity: FILTERS[filter].grain,
            mixBlendMode: 'overlay',
          }}
        />
      )}
      <AnimatePresence>
        {phase === 'flash' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.85 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 bg-white pointer-events-none"
          />
        )}
      </AnimatePresence>
      {countingDown && <Countdown value={count} />}
      {error && (
        <div className="absolute inset-0 grid place-items-center bg-black/60 p-6 text-center text-white">
          <div>
            <p className="text-sm">{error}</p>
            <button
              type="button"
              onClick={() => start()}
              className="mt-3 rounded-full bg-white/90 px-4 py-1.5 text-sm font-medium text-brown-warm"
            >
              Try again
            </button>
          </div>
        </div>
      )}
      {/* Expand / shrink toggle — sits on the camera square in both modes */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        aria-label={expanded ? 'Exit expanded view' : 'Expand camera'}
        title={expanded ? 'Shrink' : 'Expand'}
        className="absolute top-3 right-3 z-50 grid h-10 w-10 place-items-center rounded-full bg-black/45 text-white backdrop-blur-md hover:bg-black/65 hover:scale-105 active:scale-95 transition"
      >
        {expanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
      </button>
    </>
  )

  return (
    <>
      {/* Normal layout — collapses out of view when expanded */}
      <div
        className={`flex flex-col items-center gap-4 sm:gap-5 w-full max-w-xl mx-auto px-3 sm:px-4 ${
          expanded ? 'invisible h-0 overflow-hidden pointer-events-none' : ''
        }`}
      >
        <div className="flex items-center justify-between w-full gap-2">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Back"
            className="flex items-center gap-1 sm:gap-1.5 text-sm font-medium text-brown-warm/70 hover:text-brown-warm transition shrink-0"
          >
            <X size={18} />
            <span className="hidden sm:inline">Back</span>
          </button>
          <div className="font-display italic text-base sm:text-xl text-brown-warm truncate min-w-0">
            {phase === 'idle' ? 'smile' : `shot ${shotCount + 1} / ${TOTAL_SHOTS}`}
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {fsSupported && (
              <button
                type="button"
                onClick={toggleFs}
                aria-label={isFs ? 'Exit fullscreen' : 'Enter fullscreen'}
                title={isFs ? 'Exit fullscreen' : 'Fullscreen'}
                className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-white/80 shadow-soft text-brown-warm hover:scale-105 transition"
              >
                {isFs ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
              </button>
            )}
            <button
              type="button"
              onClick={switchCamera}
              aria-label="Switch camera"
              className="grid h-9 w-9 sm:h-10 sm:w-10 place-items-center rounded-full bg-white/80 shadow-soft text-brown-warm hover:scale-105 transition"
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {/* Camera square — only renders content when NOT expanded (content
            lives in the expanded overlay below to keep <video> singleton) */}
        <div className="relative aspect-square w-full overflow-hidden rounded-3xl bg-brown-warm/10 shadow-cozy ring-4 ring-white">
          {!expanded && innerContent}
        </div>

        <div className="flex gap-2">
          {Array.from({ length: TOTAL_SHOTS }).map((_, i) => (
            <span
              key={i}
              className={`h-2 w-2 rounded-full transition ${
                i < shots.length ? 'bg-[#c92e5c]' : 'bg-brown-warm/20'
              }`}
            />
          ))}
        </div>

        <FilterCarousel
          value={filter}
          onChange={onFilterChange}
          disabled={phase !== 'idle' && phase !== 'breather'}
        />

        <motion.button
          type="button"
          onClick={beginShot}
          disabled={!ready || phase !== 'idle'}
          whileHover={{ scale: 1.03, y: -1 }}
          whileTap={{ scale: 0.97 }}
          className="font-display italic flex items-center gap-2.5 rounded-full bg-[#5b0a17] px-7 sm:px-9 py-2.5 sm:py-3 text-cream tracking-[0.04em] text-[17px] sm:text-[19px] shadow-[0_8px_24px_rgba(91,10,23,0.35)] ring-1 ring-[#8a0e22] disabled:opacity-40 disabled:cursor-not-allowed transition-shadow hover:shadow-[0_10px_30px_rgba(91,10,23,0.5)]"
        >
          <Camera size={16} strokeWidth={1.6} />
          <span>begin</span>
        </motion.button>

        {FILTERS[filter].subtitle && (
          <p className="text-[10px] sm:text-[11px] tracking-[0.2em] uppercase text-brown-warm/55 -mt-1 text-center">
            {FILTERS[filter].label} · {FILTERS[filter].subtitle}
          </p>
        )}
      </div>

      {/* Expanded overlay — fullscreen black backdrop with floating UI */}
      {expanded && (
        <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
          {/* Counter top-left */}
          <div className="absolute top-5 left-5 z-50 flex flex-col gap-2 pointer-events-none">
            <div className="font-display italic text-cream text-xl drop-shadow-[0_2px_8px_rgba(0,0,0,0.6)]">
              {phase === 'idle' ? 'smile' : `shot ${shotCount + 1} of ${TOTAL_SHOTS}`}
            </div>
            <div className="flex gap-1.5">
              {Array.from({ length: TOTAL_SHOTS }).map((_, i) => (
                <span
                  key={i}
                  className={`h-2 w-2 rounded-full ${
                    i < shots.length ? 'bg-[#ff6f8c]' : 'bg-white/30'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Centered square preview */}
          <div
            className="relative overflow-hidden"
            style={{
              aspectRatio: '1 / 1',
              height: 'min(86vh, 100vw)',
              maxHeight: '100vh',
              maxWidth: '100vw',
            }}
          >
            {innerContent}
          </div>

          {/* Floating begin */}
          <motion.button
            type="button"
            onClick={beginShot}
            disabled={!ready || phase !== 'idle'}
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 z-50 font-display italic flex items-center gap-2.5 rounded-full bg-[#5b0a17] px-10 py-3.5 text-cream tracking-[0.04em] text-[20px] shadow-[0_12px_36px_rgba(91,10,23,0.6)] ring-1 ring-[#8a0e22] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Camera size={16} strokeWidth={1.6} />
            <span>begin</span>
          </motion.button>
        </div>
      )}
    </>
  )
}
