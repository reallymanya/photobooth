import { Volume2, VolumeX } from 'lucide-react'
import { useAudio } from '../hooks/useAudio'
import { useTheme } from '../hooks/useTheme'

export function MusicToggle() {
  const { isMuted, toggleMute, isReady } = useAudio()
  const { theme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleMute}
      disabled={!isReady}
      aria-label={isMuted ? 'Unmute music' : 'Mute music'}
      className={`fixed top-4 right-4 z-50 grid h-12 w-12 place-items-center rounded-full backdrop-blur-md shadow-cozy transition-transform hover:scale-105 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed ${
        isDark
          ? 'bg-[#1a0608]/80 text-[#FEF3E2] ring-1 ring-[#5b0a17]'
          : 'bg-white/80 text-brown-warm'
      }`}
    >
      {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
    </button>
  )
}
