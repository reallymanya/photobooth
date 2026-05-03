import { motion } from 'framer-motion'
import { Camera, Upload } from 'lucide-react'

type Props = {
  onPick: (mode: 'camera' | 'upload') => void
}

export function ModePicker({ onPick }: Props) {
  return (
    <div className="relative w-full max-w-3xl flex flex-col items-center gap-7 px-6 text-center">
      <DecorationLeft />
      <DecorationRight />

      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="z-10 flex flex-col items-center gap-2"
      >
        <span className="text-[10px] tracking-[0.4em] uppercase text-brown-warm/60">
          ✦ &nbsp; welcome in &nbsp; ✦
        </span>
        <h1 className="font-display italic text-[clamp(2.2rem,6vw,3rem)] leading-[1.05] text-brown-warm">
          ready when you are
        </h1>
        <p className="text-brown-warm/70 text-sm sm:text-base max-w-md mt-1">
          take a fresh strip on camera, or pick four favorites
        </p>
      </motion.div>

      <div className="z-10 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full max-w-2xl">
        <Card
          icon={<Camera size={42} />}
          title="Take Photos"
          subtitle="Live webcam, 4-shot countdown"
          onClick={() => onPick('camera')}
          delay={0.1}
        />
        <Card
          icon={<Upload size={42} />}
          title="Upload Photos"
          subtitle="Drop four photos from your device"
          onClick={() => onPick('upload')}
          delay={0.2}
        />
      </div>
    </div>
  )
}

function Card({
  icon,
  title,
  subtitle,
  onClick,
  delay,
}: {
  icon: React.ReactNode
  title: string
  subtitle: string
  onClick: () => void
  delay: number
}) {
  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: 'easeOut' }}
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      className="flex flex-col items-center gap-3 rounded-3xl bg-white/85 px-8 py-10 text-brown-warm shadow-cozy ring-1 ring-rose-soft/30 transition"
    >
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-cream text-brown-warm">
        {icon}
      </div>
      <div className="font-display italic text-2xl">{title}</div>
      <div className="text-xs text-brown-warm/70">{subtitle}</div>
    </motion.button>
  )
}

function DecorationLeft() {
  return (
    <motion.div
      initial={{ opacity: 0, x: -30, rotate: -16 }}
      animate={{ opacity: 0.9, x: 0, rotate: -12 }}
      transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
      className="hidden md:block absolute -left-2 top-1/2 -translate-y-1/2 pointer-events-none"
    >
      <FilmstripIllustration />
    </motion.div>
  )
}

function DecorationRight() {
  return (
    <motion.div
      initial={{ opacity: 0, x: 30, rotate: 12 }}
      animate={{ opacity: 0.9, x: 0, rotate: 8 }}
      transition={{ duration: 0.7, delay: 0.4, ease: 'easeOut' }}
      className="hidden md:block absolute -right-4 top-1/2 -translate-y-1/2 pointer-events-none"
    >
      <CameraIllustration />
    </motion.div>
  )
}

function FilmstripIllustration() {
  return (
    <svg width="92" height="240" viewBox="0 0 92 240" aria-hidden="true">
      {/* film strip body */}
      <rect width="92" height="240" rx="3" fill="#1c1310" />
      {/* sprocket holes */}
      {Array.from({ length: 14 }).map((_, i) => (
        <g key={i} fill="#FEF3E2">
          <rect x="5" y={8 + i * 16.6} width="10" height="9" rx="2" />
          <rect x="77" y={8 + i * 16.6} width="10" height="9" rx="2" />
        </g>
      ))}
      {/* photo cells */}
      {[18, 78, 138, 198].map((y, i) => (
        <g key={i}>
          <rect x="20" y={y} width="52" height="52" rx="2" fill="#fef3e2" opacity="0.9" />
          {/* tiny silhouette inside */}
          <circle cx={46} cy={y + 22} r="9" fill="#8B6F5C" opacity="0.35" />
          <ellipse cx={46} cy={y + 46} rx="14" ry="6" fill="#8B6F5C" opacity="0.35" />
        </g>
      ))}
      {/* frame number */}
      <text
        x={46}
        y={6}
        fill="#c92e5c"
        fontSize="6"
        fontFamily="Inter, sans-serif"
        textAnchor="middle"
      >
        12A
      </text>
    </svg>
  )
}

function CameraIllustration() {
  return (
    <svg width="140" height="120" viewBox="0 0 140 120" aria-hidden="true">
      <g fill="none" stroke="#8B6F5C" strokeWidth="1.6" strokeLinejoin="round">
        {/* viewfinder hump */}
        <rect x="48" y="14" width="38" height="14" rx="2" />
        {/* body */}
        <rect x="14" y="28" width="112" height="74" rx="6" />
        {/* lens outer */}
        <circle cx="70" cy="68" r="26" />
        <circle cx="70" cy="68" r="20" />
        <circle cx="70" cy="68" r="11" />
        {/* shutter button */}
        <circle cx="116" cy="38" r="3.5" fill="#c92e5c" stroke="#8B6F5C" />
        {/* tiny dial */}
        <circle cx="26" cy="38" r="3.5" />
        {/* brand */}
        <line x1="48" y1="42" x2="92" y2="42" />
      </g>
      <circle cx="70" cy="68" r="5" fill="#8B6F5C" opacity="0.4" />
      {/* light ray accents */}
      <g stroke="#c92e5c" strokeWidth="1" opacity="0.5">
        <line x1="105" y1="50" x2="115" y2="40" />
        <line x1="108" y1="58" x2="120" y2="56" />
      </g>
    </svg>
  )
}
