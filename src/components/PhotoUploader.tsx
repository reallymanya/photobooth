import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, X, RotateCcw, ArrowRight } from 'lucide-react'
import { FilterCarousel } from './FilterCarousel'
import { type FilterKey } from '../filters/presets'
import { getLutCanvas } from '../filters/luts'
import { applyLutToCanvas } from '../filters/lutRenderer'
import { loadAndSquareCrop, validateFile } from '../hooks/useUpload'

const PREVIEW_PX = 360

function buildFilteredPreview(canvas: HTMLCanvasElement, filter: FilterKey): string {
  if (filter === 'none') return canvas.toDataURL('image/jpeg', 0.85)
  const scaled = document.createElement('canvas')
  scaled.width = scaled.height = PREVIEW_PX
  scaled.getContext('2d')!.drawImage(canvas, 0, 0, PREVIEW_PX, PREVIEW_PX)
  const dest = document.createElement('canvas')
  dest.width = dest.height = PREVIEW_PX
  const ok = applyLutToCanvas(scaled, getLutCanvas(filter), dest)
  return (ok ? dest : scaled).toDataURL('image/jpeg', 0.85)
}

type Slot = { canvas: HTMLCanvasElement; dataUrl: string } | null

type Props = {
  filter: FilterKey
  onFilterChange: (f: FilterKey) => void
  onContinue: (slots: HTMLCanvasElement[]) => void
  onCancel: () => void
}

export function PhotoUploader({ filter, onFilterChange, onContinue, onCancel }: Props) {
  const [slots, setSlots] = useState<Slot[]>([null, null, null, null])
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [pageDrag, setPageDrag] = useState(false)
  const dragDepth = useRef(0)
  const inputs = useRef<(HTMLInputElement | null)[]>([])

  const filledCount = slots.filter(Boolean).length

  const setSlot = (idx: number, canvas: HTMLCanvasElement | null) => {
    setSlots((prev) => {
      const next = [...prev]
      next[idx] = canvas ? { canvas, dataUrl: canvas.toDataURL('image/jpeg', 0.92) } : null
      return next
    })
  }

  const handleFiles = async (files: FileList | File[], targetIdx?: number) => {
    setError(null)
    setBusy(true)
    try {
      const list = Array.from(files)
      // figure out which slots to fill
      let indices: number[]
      if (typeof targetIdx === 'number') {
        indices = [targetIdx]
      } else {
        indices = []
        for (let i = 0; i < slots.length && indices.length < list.length; i++) {
          if (!slots[i]) indices.push(i)
        }
      }
      for (let i = 0; i < Math.min(list.length, indices.length); i++) {
        const file = list[i]
        const err = validateFile(file)
        if (err) {
          setError(err)
          continue
        }
        try {
          const canvas = await loadAndSquareCrop(file, 720)
          setSlot(indices[i], canvas)
        } catch {
          setError(`Couldn't read “${file.name}”.`)
        }
      }
    } finally {
      setBusy(false)
    }
  }

  // page-level drop
  useEffect(() => {
    const onDragEnter = (e: DragEvent) => {
      if (!e.dataTransfer?.types.includes('Files')) return
      e.preventDefault()
      dragDepth.current += 1
      setPageDrag(true)
    }
    const onDragLeave = () => {
      dragDepth.current -= 1
      if (dragDepth.current <= 0) {
        dragDepth.current = 0
        setPageDrag(false)
      }
    }
    const onDragOver = (e: DragEvent) => {
      if (e.dataTransfer?.types.includes('Files')) e.preventDefault()
    }
    const onDrop = (e: DragEvent) => {
      if (!e.dataTransfer?.files?.length) return
      e.preventDefault()
      dragDepth.current = 0
      setPageDrag(false)
      handleFiles(e.dataTransfer.files)
    }
    window.addEventListener('dragenter', onDragEnter)
    window.addEventListener('dragleave', onDragLeave)
    window.addEventListener('dragover', onDragOver)
    window.addEventListener('drop', onDrop)
    return () => {
      window.removeEventListener('dragenter', onDragEnter)
      window.removeEventListener('dragleave', onDragLeave)
      window.removeEventListener('dragover', onDragOver)
      window.removeEventListener('drop', onDrop)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slots])

  // re-render LUT-graded previews whenever filter or slot contents change
  const filteredPreviews = useMemo(
    () => slots.map((s) => (s ? buildFilteredPreview(s.canvas, filter) : null)),
    [slots, filter],
  )

  return (
    <div className="flex flex-col items-center gap-4 sm:gap-5 w-full max-w-2xl mx-auto px-3 sm:px-4">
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
        <div className="font-display italic text-base sm:text-xl text-brown-warm truncate">pick four</div>
        <div className="text-sm text-brown-warm/60 shrink-0">{filledCount}/4</div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full">
        {slots.map((slot, idx) => (
          <Slot
            key={idx}
            idx={idx}
            slot={slot}
            filteredSrc={filteredPreviews[idx]}
            inputRef={(el) => (inputs.current[idx] = el)}
            onPick={() => inputs.current[idx]?.click()}
            onFile={(f) => handleFiles([f], idx)}
            onClear={() => setSlot(idx, null)}
          />
        ))}
      </div>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            className="rounded-2xl bg-rose-soft/40 px-4 py-2 text-sm text-brown-warm shadow-soft"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <FilterCarousel
        value={filter}
        onChange={onFilterChange}
        thumbnailSrc={slots.find(Boolean)?.dataUrl}
      />

      <button
        type="button"
        disabled={filledCount < 4 || busy}
        onClick={() => onContinue(slots.map((s) => s!.canvas))}
        className="font-display italic flex items-center gap-2.5 rounded-full bg-[#5b0a17] px-7 sm:px-9 py-2.5 sm:py-3 text-cream tracking-[0.04em] text-[17px] sm:text-[19px] shadow-[0_8px_24px_rgba(91,10,23,0.35)] ring-1 ring-[#8a0e22] hover:scale-105 active:scale-95 transition disabled:opacity-40 disabled:cursor-not-allowed"
      >
        continue <ArrowRight size={16} />
      </button>

      <AnimatePresence>
        {pageDrag && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-30 grid place-items-center bg-cream/80 backdrop-blur-sm"
          >
            <div className="font-hand text-5xl text-brown-warm">Drop your photos ✨</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function Slot({
  idx,
  slot,
  filteredSrc,
  inputRef,
  onPick,
  onFile,
  onClear,
}: {
  idx: number
  slot: Slot
  filteredSrc: string | null
  inputRef: (el: HTMLInputElement | null) => void
  onPick: () => void
  onFile: (f: File) => void
  onClear: () => void
}) {
  const [hover, setHover] = useState(false)
  return (
    <div
      className={`group relative aspect-square rounded-2xl border-2 border-dashed transition ${
        slot ? 'border-transparent' : 'border-brown-warm/30 hover:border-brown-warm/60'
      } bg-white/70 shadow-soft overflow-hidden`}
      onDragEnter={() => setHover(true)}
      onDragLeave={() => setHover(false)}
      onDragOver={(e) => {
        e.preventDefault()
        e.stopPropagation()
      }}
      onDrop={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setHover(false)
        const f = e.dataTransfer.files?.[0]
        if (f) onFile(f)
      }}
    >
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) onFile(f)
          e.target.value = ''
        }}
      />
      {slot ? (
        <>
          <img
            src={filteredSrc || slot.dataUrl}
            alt={`Slot ${idx + 1}`}
            draggable={false}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 grid place-items-center gap-2 bg-black/40 opacity-0 transition group-hover:opacity-100">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onPick}
                aria-label="Replace photo"
                className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brown-warm hover:scale-105 transition"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                onClick={onClear}
                aria-label="Remove photo"
                className="grid h-9 w-9 place-items-center rounded-full bg-white/90 text-brown-warm hover:scale-105 transition"
              >
                <X size={16} />
              </button>
            </div>
          </div>
        </>
      ) : (
        <button
          type="button"
          onClick={onPick}
          className={`flex h-full w-full flex-col items-center justify-center gap-1 text-brown-warm/60 ${
            hover ? 'bg-rose-soft/30' : ''
          }`}
        >
          <Plus size={28} />
          <span className="text-xs font-medium">Add photo</span>
        </button>
      )}
    </div>
  )
}
