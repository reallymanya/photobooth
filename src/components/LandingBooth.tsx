import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'

/**
 * Cinematic landing experience.
 *  • Curtains part automatically a beat after page load
 *  • Reveal: vintage camera + photo strips on a wooden counter
 *  • A glowing "Step Inside" CTA + tagline appear below the booth
 *  • Marquee "PHOTOBOOTH" stays on top throughout as the brand frame
 */
export function LandingBooth({ onEnter }: { onEnter: () => void }) {
  const [opened, setOpened] = useState(false)
  const [closing, setClosing] = useState(false)
  const [showCta, setShowCta] = useState(false)

  useEffect(() => {
    const t1 = setTimeout(() => setOpened(true), 900)
    // CTA appears just as the curtains finish parting
    const t2 = setTimeout(() => setShowCta(true), 3500)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [])

  const handleEnter = () => {
    if (!opened || closing) return
    setClosing(true)
    setTimeout(onEnter, 1100)
  }
  const curtainsOpen = opened && !closing

  return (
    <div className="fixed inset-0 overflow-hidden">
      {/* dark room — vignette + grain + spotlight */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, #2a0810 0%, #120508 60%, #050203 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.18] mix-blend-overlay"
        style={{ backgroundImage: 'url(/grain.png)', backgroundSize: '512px 512px' }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 70% 40% at 50% -5%, rgba(255,200,160,0.22), transparent 70%)',
        }}
      />
      <div
        className="absolute bottom-0 inset-x-0 h-[12%]"
        style={{ background: 'linear-gradient(to bottom, #1a0608, #050203)' }}
      />

      {/* booth (no longer clickable — CTA below handles entry) */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[3%] w-[94%] sm:w-[92%] max-w-[820px]"
        style={{ height: 'calc(100% - clamp(170px, 24vh, 220px))' }}
      >
        {/* outer black wood frame */}
        <div
          className="absolute inset-0 rounded-t-[24px] shadow-[0_30px_80px_rgba(0,0,0,0.7)] overflow-hidden"
          style={{
            background:
              'linear-gradient(to bottom, #1c0c0a 0%, #110706 60%, #0a0504 100%)',
          }}
        >
          {/* subtle vertical wood grain */}
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                'repeating-linear-gradient(to right, transparent 0px, transparent 28px, rgba(60,20,15,0.4) 29px, transparent 30px)',
            }}
          />
          <div className="absolute inset-2 rounded-t-[18px] ring-1 ring-[#3a0a14]/80" />
        </div>

        {/* sign panel — brand frame stays visible always */}
        <div className="absolute top-2.5 sm:top-4 inset-x-2.5 sm:inset-x-4 h-[15%] min-h-[60px] sm:min-h-[68px] rounded-md bg-[#080404] border-y-2 border-[#3a0a14] flex items-center justify-center px-4 sm:px-6 z-10 shadow-inner">
          {/* marquee bulbs */}
          <div className="absolute top-1.5 inset-x-3 sm:inset-x-4 flex justify-between pointer-events-none">
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={`t${i}`}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{
                  duration: 1.6,
                  delay: i * 0.09,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="h-[6px] w-[6px] rounded-full bg-[#FFE08A]"
                style={{ boxShadow: '0 0 6px 2px rgba(255, 224, 138, 0.85)' }}
              />
            ))}
          </div>
          <div className="absolute bottom-1.5 inset-x-3 sm:inset-x-4 flex justify-between pointer-events-none">
            {Array.from({ length: 14 }).map((_, i) => (
              <motion.span
                key={`b${i}`}
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{
                  duration: 1.6,
                  delay: i * 0.09 + 0.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                className="h-[6px] w-[6px] rounded-full bg-[#FFE08A]"
                style={{ boxShadow: '0 0 6px 2px rgba(255, 224, 138, 0.85)' }}
              />
            ))}
          </div>

          <h1
            className="font-display relative text-[#FEF3E2] text-[clamp(1.4rem,4.5vw,3rem)] tracking-[0.18em] uppercase font-bold leading-none select-none"
            style={{
              textShadow:
                '0 0 4px #FEF3E2, 0 0 12px #ff8a4f, 0 0 22px #c92e5c, 0 0 36px #c92e5c, 0 0 60px #c92e5c',
            }}
          >
            photobooth
          </h1>
        </div>

        {/* opening with interior + curtains */}
        <div
          className="absolute top-[calc(15%+22px)] sm:top-[calc(16%+28px)] inset-x-2.5 sm:inset-x-4 bottom-2.5 sm:bottom-3 rounded-md overflow-hidden border border-[#3a0a14]"
          style={{
            background:
              'radial-gradient(ellipse at center, #3a1010 0%, #0a0506 70%)',
          }}
        >
          {/* interior scene — visible after curtains open */}
          <BoothInterior />

          {/* curtain rod */}
          <div
            className="absolute top-0 inset-x-0 h-2 z-30"
            style={{ background: 'linear-gradient(to bottom, #5a3320, #1a0a06)' }}
          />

          {/* left curtain */}
          <motion.div
            className="absolute top-0 left-0 bottom-0 w-1/2 z-20 will-change-transform"
            initial={{ x: 0 }}
            animate={{ x: curtainsOpen ? '-105%' : 0 }}
            transition={{
              duration: closing ? 1.0 : 2.6,
              ease: closing ? 'easeIn' : [0.22, 1, 0.36, 1],
            }}
          >
            <CurtainPanel side="left" />
          </motion.div>

          {/* right curtain */}
          <motion.div
            className="absolute top-0 right-0 bottom-0 w-1/2 z-20 will-change-transform"
            initial={{ x: 0 }}
            animate={{ x: curtainsOpen ? '105%' : 0 }}
            transition={{
              duration: closing ? 1.0 : 2.6,
              ease: closing ? 'easeIn' : [0.22, 1, 0.36, 1],
            }}
          >
            <CurtainPanel side="right" />
          </motion.div>
        </div>
      </div>

      {/* CTA + tagline below booth */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: showCta && !closing ? 1 : 0, y: showCta && !closing ? 0 : 14 }}
        transition={{ duration: 0.7, ease: 'easeOut' }}
        className="absolute bottom-[4%] sm:bottom-[5%] inset-x-0 flex flex-col items-center gap-2 sm:gap-3 px-4 sm:px-6 text-center"
      >
        <motion.button
          type="button"
          onClick={handleEnter}
          disabled={!opened || closing}
          whileHover={{ scale: 1.04, y: -2 }}
          whileTap={{ scale: 0.97 }}
          animate={{
            boxShadow: [
              '0 0 24px rgba(255, 200, 130, 0.35), 0 0 48px rgba(201, 46, 92, 0.25)',
              '0 0 38px rgba(255, 200, 130, 0.6), 0 0 70px rgba(201, 46, 92, 0.45)',
              '0 0 24px rgba(255, 200, 130, 0.35), 0 0 48px rgba(201, 46, 92, 0.25)',
            ],
          }}
          transition={{
            boxShadow: { duration: 2.8, repeat: Infinity, ease: 'easeInOut' },
          }}
          className="font-display italic rounded-full bg-[#FEF3E2] px-7 sm:px-10 py-3 sm:py-3.5 text-[#7a2a3a] text-[16px] sm:text-[20px] tracking-[0.04em] ring-1 ring-[#c92e5c]/40 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          ✦ &nbsp; step inside &nbsp; ✦
        </motion.button>

        <p className="font-display italic text-[#FEF3E2]/85 text-[12px] sm:text-sm leading-relaxed tracking-[0.02em]">
          Four photos. One strip.
          <span className="text-[#FEF3E2]/60"> Pure nostalgia.</span>
        </p>
      </motion.div>
    </div>
  )
}

// ---------- Booth interior: counter + camera + photo strips ----------

function BoothInterior() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* back wall */}
      <div
        className="absolute inset-x-0 top-0 h-[58%]"
        style={{
          background:
            'linear-gradient(to bottom, #160808 0%, #2a1410 70%, #1f0c0a 100%)',
        }}
      />
      {/* paneling lines on back wall */}
      <div
        className="absolute inset-x-0 top-0 h-[58%] opacity-25"
        style={{
          background:
            'repeating-linear-gradient(to right, transparent 0px, transparent 60px, rgba(0,0,0,0.55) 61px, transparent 62px)',
        }}
      />

      {/* warm spotlight glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 60% at 50% 70%, rgba(255, 200, 140, 0.25), transparent 65%)',
        }}
      />

      {/* wooden counter */}
      <div
        className="absolute inset-x-0 bottom-0 h-[42%]"
        style={{
          background:
            'linear-gradient(to bottom, #6b4226 0%, #4f2c14 55%, #3a1c0c 100%)',
        }}
      >
        {/* wood plank seams */}
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background:
              'repeating-linear-gradient(to right, transparent 0px, transparent 90px, rgba(0,0,0,0.5) 91px, transparent 92px)',
          }}
        />
        {/* counter top edge highlight */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-b from-[#a06236] to-transparent" />
        {/* subtle grain on counter */}
        <div
          className="absolute inset-0 opacity-20 mix-blend-overlay"
          style={{
            backgroundImage: 'url(/grain.png)',
            backgroundSize: '256px 256px',
          }}
        />
      </div>

      {/* SVG: camera + strips + coin on counter */}
      <svg
        viewBox="0 0 600 400"
        preserveAspectRatio="xMidYMax meet"
        className="absolute inset-x-0 bottom-0 w-full h-full"
      >
        {/* shadows under items */}
        <ellipse cx="300" cy="305" rx="115" ry="7" fill="#000" opacity="0.4" />
        <ellipse cx="115" cy="298" rx="48" ry="5" fill="#000" opacity="0.32" />
        <ellipse cx="500" cy="288" rx="22" ry="3" fill="#000" opacity="0.28" />

        {/* photo strip stack */}
        <g transform="translate(60, 130) rotate(-12)">
          <PhotoStripSvg variant="warm" />
        </g>
        <g transform="translate(105, 152) rotate(7)">
          <PhotoStripSvg variant="cool" />
        </g>

        {/* vintage SLR camera */}
        <g transform="translate(220, 175)">
          <VintageCameraSvg />
        </g>

        {/* coin on the right */}
        <g transform="translate(500, 280)">
          <CoinSvg />
        </g>

        {/* tag / receipt on far left */}
        <g transform="translate(40, 305) rotate(-4)">
          <ReceiptSvg />
        </g>
      </svg>
    </div>
  )
}

function PhotoStripSvg({ variant = 'warm' }: { variant?: 'warm' | 'cool' }) {
  const tones =
    variant === 'warm'
      ? ['#3a2418', '#5a3a26', '#3a261a', '#2a180e']
      : ['#2a201c', '#4a3a30', '#382820', '#1a1410']
  const accent = variant === 'warm' ? '#c92e5c' : '#5b3a22'
  return (
    <g>
      <rect width="40" height="160" fill="#fef3e2" rx="2" />
      {tones.map((t, i) => (
        <rect key={i} x="3" y={3 + i * 38} width="34" height="34" fill={t} rx="1" />
      ))}
      {/* tiny silhouette in each cell */}
      {tones.map((_, i) => (
        <g key={`p${i}`} opacity="0.4">
          <circle cx="20" cy={3 + i * 38 + 12} r="5" fill="#8B6F5C" />
          <ellipse cx="20" cy={3 + i * 38 + 26} rx="9" ry="4" fill="#8B6F5C" />
        </g>
      ))}
      <text
        x="20"
        y="156"
        fontSize="6"
        fill={accent}
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
      >
        photobooth
      </text>
    </g>
  )
}

function VintageCameraSvg() {
  return (
    <g>
      {/* body */}
      <rect x="0" y="22" width="160" height="92" fill="#1a1410" rx="6" />
      {/* leatherette grips */}
      <rect x="6" y="30" width="42" height="78" fill="#0a0608" rx="3" />
      <rect x="112" y="30" width="42" height="78" fill="#0a0608" rx="3" />
      {/* leather stipple */}
      <g fill="#2a201c">
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 4 }).map((_, c) => (
            <circle key={`gl${r}-${c}`} cx={12 + c * 10} cy={36 + r * 14} r="1.1" />
          )),
        )}
        {Array.from({ length: 5 }).map((_, r) =>
          Array.from({ length: 4 }).map((_, c) => (
            <circle key={`gr${r}-${c}`} cx={118 + c * 10} cy={36 + r * 14} r="1.1" />
          )),
        )}
      </g>
      {/* metal top plate */}
      <rect x="0" y="22" width="160" height="20" fill="#a8a59f" rx="6" />
      <rect x="0" y="38" width="160" height="3" fill="#7a7770" />
      {/* viewfinder hump */}
      <rect x="64" y="6" width="32" height="16" fill="#a8a59f" rx="2" />
      <rect x="68" y="10" width="24" height="9" fill="#5a5750" rx="1" />
      {/* shutter button (red) */}
      <circle cx="138" cy="32" r="4" fill="#c92e5c" />
      <circle cx="138" cy="32" r="2" fill="#7a0c20" />
      {/* film advance lever */}
      <rect x="120" y="28" width="14" height="5" fill="#5a5750" rx="2" />
      {/* dial on left */}
      <circle cx="22" cy="32" r="5" fill="#5a5750" />
      <circle cx="22" cy="32" r="2" fill="#1a1410" />
      {/* brand plate */}
      <rect x="48" y="46" width="64" height="12" fill="#0a0608" rx="1" />
      <text
        x="80"
        y="55"
        fontSize="9"
        fontFamily="Caveat, cursive"
        fontWeight="700"
        fill="#FEF3E2"
        textAnchor="middle"
      >
        photobooth
      </text>
      {/* lens — multi-ring with reflections */}
      <circle cx="80" cy="82" r="30" fill="#0a0608" />
      <circle cx="80" cy="82" r="26" fill="#1a1410" stroke="#7a7770" strokeWidth="1" />
      <circle cx="80" cy="82" r="20" fill="#050308" />
      <circle cx="80" cy="82" r="15" fill="#0a1020" />
      <circle cx="80" cy="82" r="10" fill="#050810" />
      <ellipse
        cx="71"
        cy="74"
        rx="6"
        ry="3"
        fill="#5a7baa"
        opacity="0.65"
      />
      <circle cx="88" cy="90" r="2" fill="#a8c0e0" opacity="0.55" />
      {/* aperture markings */}
      <g fill="#7a7770">
        {Array.from({ length: 10 }).map((_, i) => {
          const a = (i * Math.PI * 2) / 10 - Math.PI / 2
          return (
            <circle
              key={i}
              cx={80 + Math.cos(a) * 23}
              cy={82 + Math.sin(a) * 23}
              r="0.8"
            />
          )
        })}
      </g>
    </g>
  )
}

function CoinSvg() {
  return (
    <g>
      <circle r="14" fill="#c4a050" stroke="#7a5e30" strokeWidth="0.6" />
      <circle r="11" fill="#a8884a" />
      <text
        fontSize="9"
        fontWeight="700"
        textAnchor="middle"
        y="3"
        fill="#5a3a18"
        fontFamily="Inter, sans-serif"
      >
        5¢
      </text>
      <ellipse cx="-4" cy="-5" rx="4" ry="2" fill="#fff" opacity="0.4" />
    </g>
  )
}

function ReceiptSvg() {
  return (
    <g>
      <rect width="42" height="22" fill="#fef3e2" rx="1" />
      <line x1="3" y1="6" x2="39" y2="6" stroke="#c92e5c" strokeWidth="0.5" />
      <text
        x="21"
        y="13"
        fontSize="5.5"
        fill="#c92e5c"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
        fontWeight="700"
      >
        ADMIT ONE
      </text>
      <text
        x="21"
        y="19"
        fontSize="4"
        fill="#8B6F5C"
        textAnchor="middle"
        fontFamily="Inter, sans-serif"
      >
        №042
      </text>
    </g>
  )
}

// ---------- Curtain ----------

function CurtainPanel({ side }: { side: 'left' | 'right' }) {
  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute inset-0 bg-[#5b0a17]" />
      <div
        className="absolute inset-0"
        style={{
          background: `repeating-linear-gradient(
            to right,
            #2a0510 0px,
            #5b0a17 14px,
            #8a0e22 22px,
            #b51530 28px,
            #8a0e22 34px,
            #5b0a17 42px,
            #2a0510 56px
          )`,
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.45) 0%, transparent 12%, transparent 85%, rgba(0,0,0,0.6) 100%)',
        }}
      />
      <div
        className="absolute inset-y-0 w-1/3"
        style={{
          [side === 'left' ? 'right' : 'left']: 0,
          background: `linear-gradient(to ${
            side === 'left' ? 'left' : 'right'
          }, rgba(0,0,0,0.55), transparent)`,
        }}
      />
      {/* gold tassel rope */}
      <div
        className="absolute top-[28%] h-14 w-[6px] rounded-full"
        style={{
          [side === 'left' ? 'right' : 'left']: '8px',
          background: 'linear-gradient(to bottom, #d4a05a, #8b6f30)',
          boxShadow: '0 2px 6px rgba(0,0,0,0.5)',
        }}
      />
      <div
        className="absolute top-[40%] h-3 w-3 rounded-full bg-[#d4a05a]"
        style={{
          [side === 'left' ? 'right' : 'left']: '4.5px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.45)',
        }}
      />
      <div className="absolute top-0 inset-x-0 h-2 bg-black/60" />
    </div>
  )
}
