import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { STRIP_W, STRIP_H } from '../utils/compositeStrip'

type Props = {
  stripDataUrl: string
  onComplete?: () => void
}

/**
 * Vintage SLR camera at the top, photo strip emerging from a slot below.
 * Sized to fit the viewport so nothing scrolls.
 */
export function PhotoStrip({ stripDataUrl, onComplete }: Props) {
  const [stripH, setStripH] = useState(420)
  const [stripW, setStripW] = useState(STRIP_W * (420 / STRIP_H))

  useEffect(() => {
    function fit() {
      // reserve room: 110 (camera svg) + 60 (controls/header) + 40 (page padding)
      const RESERVED = 220
      const availH = Math.max(220, window.innerHeight - RESERVED)
      const availW = Math.min(window.innerWidth - 32, 260)
      // strip is portrait, scale by height first then clamp width
      const byH = availH
      const byW = (availW * STRIP_H) / STRIP_W
      const h = Math.min(byH, byW)
      setStripH(h)
      setStripW((STRIP_W * h) / STRIP_H)
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [])

  return (
    <div className="flex flex-col items-center px-4">
      {/* Camera */}
      <CameraIllustration width={Math.min(stripW + 50, 220)} />

      {/* Strip emerging from below the slot */}
      <div
        className="relative overflow-hidden -mt-2"
        style={{ width: stripW, height: stripH }}
      >
        <motion.img
          src={stripDataUrl}
          alt="Photo strip"
          initial={{ y: '-100%' }}
          animate={{
            y: 0,
            rotate: [-1.4, 1.4, -0.7, 0.4, 0],
          }}
          transition={{
            y: { duration: 2.2, ease: [0.25, 0.46, 0.45, 0.94] },
            rotate: { duration: 2.2, ease: 'easeOut', times: [0, 0.3, 0.6, 0.85, 1] },
          }}
          onAnimationComplete={onComplete}
          className="absolute inset-0 mx-auto h-full w-full rounded-md shadow-cozy"
          style={{ transformOrigin: 'top center' }}
        />
      </div>
    </div>
  )
}

function CameraIllustration({ width = 200 }: { width?: number }) {
  // Vintage SLR-style camera, drawn flat. 320x180 viewbox.
  return (
    <svg
      viewBox="0 0 320 180"
      width={width}
      height={width * (180 / 320)}
      style={{ display: 'block' }}
    >
      {/* body */}
      <rect x="20" y="40" width="280" height="110" rx="10" fill="#2c2724" />
      {/* leather grip texture (left + right strips) */}
      <rect x="30" y="50" width="58" height="90" rx="4" fill="#1a1614" />
      <rect x="232" y="50" width="58" height="90" rx="4" fill="#1a1614" />
      {/* leatherette dots (subtle) */}
      <g fill="#3a322d">
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 6 }).map((_, c) => (
            <circle key={`l${r}-${c}`} cx={36 + c * 9} cy={56 + r * 14} r="1.2" />
          )),
        )}
        {Array.from({ length: 6 }).map((_, r) =>
          Array.from({ length: 6 }).map((_, c) => (
            <circle key={`r${r}-${c}`} cx={238 + c * 9} cy={56 + r * 14} r="1.2" />
          )),
        )}
      </g>
      {/* metal top plate */}
      <rect x="20" y="40" width="280" height="22" rx="10" fill="#c5c2bd" />
      <rect x="20" y="58" width="280" height="4" fill="#9a978f" />
      {/* viewfinder hump */}
      <rect x="138" y="22" width="44" height="22" rx="4" fill="#c5c2bd" />
      <rect x="142" y="26" width="36" height="14" rx="2" fill="#8a8780" />
      {/* shutter button */}
      <circle cx="262" cy="51" r="6" fill="#e15f64" />
      <circle cx="262" cy="51" r="3" fill="#a83a3f" />
      {/* film advance lever stub */}
      <rect x="240" y="46" width="14" height="6" rx="2" fill="#7a7770" />
      {/* dial */}
      <circle cx="56" cy="51" r="7" fill="#7a7770" />
      <circle cx="56" cy="51" r="3" fill="#3a352f" />
      {/* brand plate */}
      <rect x="100" y="68" width="120" height="14" rx="2" fill="#1a1614" />
      <text
        x="160"
        y="78"
        textAnchor="middle"
        fontFamily='"Caveat", cursive'
        fontWeight="700"
        fontSize="13"
        fill="#FEF3E2"
      >
        photobooth
      </text>
      {/* lens outer ring */}
      <circle cx="160" cy="120" r="40" fill="#1a1614" />
      <circle cx="160" cy="120" r="36" fill="#2c2724" stroke="#9a978f" strokeWidth="1.2" />
      {/* lens glass */}
      <circle cx="160" cy="120" r="28" fill="#0d0d10" />
      <circle cx="160" cy="120" r="24" fill="#1a2030" />
      <circle cx="160" cy="120" r="18" fill="#0a1020" />
      {/* lens highlights */}
      <ellipse cx="150" cy="110" rx="8" ry="4" fill="#5b7baa" opacity="0.7" />
      <circle cx="172" cy="130" r="3" fill="#a8c0e0" opacity="0.6" />
      {/* aperture markings (small dots ringing the lens) */}
      <g fill="#8a8780">
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI * 2) / 12 - Math.PI / 2
          return <circle key={i} cx={160 + Math.cos(a) * 33} cy={120 + Math.sin(a) * 33} r="1" />
        })}
      </g>
      {/* slot at the bottom (where the strip emerges) */}
      <rect x="120" y="148" width="80" height="6" rx="3" fill="#0a0a0a" />
      <rect x="120" y="153" width="80" height="2" fill="#1a1614" />
    </svg>
  )
}
