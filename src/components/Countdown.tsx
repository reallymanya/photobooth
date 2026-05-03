import { AnimatePresence, motion } from 'framer-motion'

export function Countdown({ value }: { value: number }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={value}
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 1.4, opacity: 0 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="absolute inset-0 grid place-items-center pointer-events-none"
      >
        <span className="font-hand text-[12rem] leading-none text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
          {value > 0 ? value : '✨'}
        </span>
      </motion.div>
    </AnimatePresence>
  )
}
