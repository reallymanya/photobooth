import { motion, AnimatePresence } from 'framer-motion'
import { ChevronUp, ChevronDown } from 'lucide-react'
import { useState } from 'react'

const STICKER_COUNT = 20
export const STICKER_SRCS = Array.from({ length: STICKER_COUNT }, (_, i) =>
  `/stickers/sticker-${String(i + 1).padStart(2, '0')}.svg`,
)

type Props = {
  onPick: (src: string) => void
}

export function StickerPicker({ onPick }: Props) {
  const [open, setOpen] = useState(true)
  return (
    <div className="fixed bottom-0 inset-x-0 z-30">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mx-auto mb-1 flex items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-xs font-medium text-brown-warm shadow-soft hover:scale-105 transition"
      >
        Stickers {open ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="bg-white/95 backdrop-blur-md border-t border-brown-warm/10 shadow-cozy"
          >
            <div className="mx-auto max-w-3xl px-4 py-3 overflow-x-auto no-scrollbar">
              <div className="flex gap-2 min-w-max">
                {STICKER_SRCS.map((src) => (
                  <button
                    key={src}
                    type="button"
                    onClick={() => onPick(src)}
                    className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-cream hover:bg-rose-soft/30 transition"
                  >
                    <img src={src} alt="" className="h-12 w-12 object-contain" draggable={false} />
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
