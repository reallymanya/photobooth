import { motion } from 'framer-motion'
import { useTheme } from '../hooks/useTheme'

const warmBlobs = [
  { color: '#F4C2C2', size: 480, top: '-15%', left: '-10%', delay: 0 },
  { color: '#C5D5C5', size: 560, bottom: '-20%', right: '-15%', delay: 1.2 },
  { color: '#E2D5F0', size: 420, top: '40%', left: '60%', delay: 0.6 },
] as const

const darkBlobs = [
  { color: '#5b0a17', size: 560, top: '-20%', left: '-15%', delay: 0 },
  { color: '#3a060e', size: 600, bottom: '-25%', right: '-20%', delay: 1.5 },
  { color: '#7a0c20', size: 460, top: '40%', left: '60%', delay: 0.7 },
] as const

export function Background() {
  const { theme } = useTheme()
  const isDark = theme === 'dark'
  const blobs = isDark ? darkBlobs : warmBlobs

  return (
    <div
      className="fixed inset-0 -z-10 overflow-hidden"
      style={{ backgroundColor: isDark ? '#170609' : '#FEF3E2' }}
    >
      {/* dark vignette overlay */}
      {isDark && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse at center, #2a0810 0%, #170609 65%, #050203 100%)',
          }}
        />
      )}

      {blobs.map((b, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-3xl"
          style={{
            backgroundColor: b.color,
            width: b.size,
            height: b.size,
            top: 'top' in b ? b.top : undefined,
            bottom: 'bottom' in b ? b.bottom : undefined,
            left: 'left' in b ? b.left : undefined,
            right: 'right' in b ? b.right : undefined,
            opacity: isDark ? 0.45 : 0.5,
          }}
          animate={{
            x: [0, 30, -20, 10, 0],
            y: [0, -25, 20, -15, 0],
          }}
          transition={{
            duration: 22 + i * 4,
            ease: 'easeInOut',
            repeat: Infinity,
            delay: b.delay,
          }}
        />
      ))}

      {/* grain */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: 'url(/grain.png)',
          backgroundSize: '512px 512px',
          backgroundRepeat: 'repeat',
          opacity: isDark ? 0.12 : 0.06,
          mixBlendMode: isDark ? 'overlay' : 'multiply',
        }}
      />
    </div>
  )
}
