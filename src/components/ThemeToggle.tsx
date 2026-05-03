import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../hooks/useTheme'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? 'Switch to warm theme' : 'Switch to dark theme'}
      title={isDark ? 'Warm interior' : 'Dark interior'}
      className={`fixed top-4 right-20 z-50 grid h-12 w-12 place-items-center rounded-full backdrop-blur-md shadow-cozy transition-transform hover:scale-105 active:scale-95 ${
        isDark
          ? 'bg-[#1a0608]/80 text-[#FEF3E2] ring-1 ring-[#5b0a17]'
          : 'bg-white/80 text-brown-warm'
      }`}
    >
      {isDark ? <Sun size={20} /> : <Moon size={20} />}
    </button>
  )
}
