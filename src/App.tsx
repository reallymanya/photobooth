import { useEffect, useReducer, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import type Konva from 'konva'
import { Analytics } from '@vercel/analytics/react'
import { Background } from './components/Background'
import { MusicToggle } from './components/MusicToggle'
import { ThemeToggle } from './components/ThemeToggle'
import { ModePicker } from './components/ModePicker'
import { CameraView } from './components/CameraView'
import { PhotoUploader } from './components/PhotoUploader'
import { PhotoStrip } from './components/PhotoStrip'
import { StickerEditor } from './components/StickerEditor'
import { LandingBooth } from './components/LandingBooth'
import { AudioProvider, useAudio } from './hooks/useAudio'
import { ThemeProvider } from './hooks/useTheme'
import { compositeStrip, STRIP_W, STRIP_H } from './utils/compositeStrip'
import { downloadCanvas, shareCanvas, timestampName } from './utils/downloadImage'
import type { FilterKey } from './filters/presets'

type Phase =
  | { kind: 'idle' }
  | { kind: 'mode' }
  | { kind: 'camera' }
  | { kind: 'upload' }
  | { kind: 'printing'; stripDataUrl: string }
  | { kind: 'editing'; stripDataUrl: string }
  | { kind: 'done' }

type Action =
  | { type: 'start' } // landing tap
  | { type: 'pickCamera' }
  | { type: 'pickUpload' }
  | { type: 'cancel' }
  | { type: 'printed'; stripDataUrl: string }
  | { type: 'edit' }
  | { type: 'reset' }

function reducer(_state: Phase, action: Action): Phase {
  switch (action.type) {
    case 'start':
      return { kind: 'mode' }
    case 'pickCamera':
      return { kind: 'camera' }
    case 'pickUpload':
      return { kind: 'upload' }
    case 'cancel':
      return { kind: 'mode' }
    case 'printed':
      return { kind: 'printing', stripDataUrl: action.stripDataUrl }
    case 'edit':
      return _state.kind === 'printing'
        ? { kind: 'editing', stripDataUrl: _state.stripDataUrl }
        : _state
    case 'reset':
      return { kind: 'mode' }
  }
}

function Inner() {
  const [phase, dispatch] = useReducer(reducer, { kind: 'idle' })
  const [filter, setFilter] = useState<FilterKey>('none')
  const { start: startAudio } = useAudio()
  const printingRef = useRef<{ photos: HTMLCanvasElement[] } | null>(null)

  // Build the strip from photos and dispatch into 'printing'
  const buildAndPrint = async (photos: HTMLCanvasElement[]) => {
    printingRef.current = { photos }
    const strip = await compositeStrip(photos, filter)
    const url = strip.toDataURL('image/png')
    dispatch({ type: 'printed', stripDataUrl: url })
  }

  const handleDownload = async (stage: Konva.Stage) => {
    // Render konva stage at full strip resolution by temporarily scaling.
    const dataUrl = stage.toDataURL({ pixelRatio: STRIP_W / stage.width() })
    const img = new Image()
    img.src = dataUrl
    await new Promise((r) => (img.onload = r))
    const canvas = document.createElement('canvas')
    canvas.width = STRIP_W
    canvas.height = STRIP_H
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(img, 0, 0, STRIP_W, STRIP_H)
    const filename = timestampName()
    const shared = await shareCanvas(canvas, filename)
    if (!shared) downloadCanvas(canvas, filename)
  }

  // tighter padding for screens that need every vertical pixel
  const compact = phase.kind === 'editing' || phase.kind === 'printing'
  return (
    <div
      className={`relative min-h-[100svh] flex flex-col items-center justify-center ${
        compact ? 'py-3 sm:py-4' : 'py-6 sm:py-12'
      }`}
    >
      <Background />
      <ThemeToggle />
      <MusicToggle />

      <AnimatePresence mode="wait">
        {phase.kind === 'idle' && (
          <motion.div
            key="idle"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="contents"
          >
            <LandingBooth
              onEnter={() => {
                startAudio()
                dispatch({ type: 'start' })
              }}
            />
          </motion.div>
        )}

        {phase.kind === 'mode' && (
          <motion.div
            key="mode"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
          >
            <ModePicker
              onPick={(m) => dispatch(m === 'camera' ? { type: 'pickCamera' } : { type: 'pickUpload' })}
            />
          </motion.div>
        )}

        {phase.kind === 'camera' && (
          <motion.div
            key="camera"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <CameraView
              filter={filter}
              onFilterChange={setFilter}
              onComplete={buildAndPrint}
              onCancel={() => dispatch({ type: 'cancel' })}
            />
          </motion.div>
        )}

        {phase.kind === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <PhotoUploader
              filter={filter}
              onFilterChange={setFilter}
              onContinue={buildAndPrint}
              onCancel={() => dispatch({ type: 'cancel' })}
            />
          </motion.div>
        )}

        {phase.kind === 'printing' && (
          <motion.div
            key="printing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <PhotoStrip
              stripDataUrl={phase.stripDataUrl}
              onComplete={() => dispatch({ type: 'edit' })}
            />
          </motion.div>
        )}

        {phase.kind === 'editing' && (
          <motion.div
            key="editing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full"
          >
            <StickerEditor
              stripDataUrl={phase.stripDataUrl}
              width={STRIP_W}
              height={STRIP_H}
              onDownload={handleDownload}
              onReset={() => dispatch({ type: 'reset' })}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function App() {
  // Preload grain so canvas overlay renders right
  useEffect(() => {
    const grain = new Image()
    grain.src = '/grain.png'
  }, [])
  return (
    <ThemeProvider>
      <AudioProvider>
        <Inner />
        <Analytics />
      </AudioProvider>
    </ThemeProvider>
  )
}
