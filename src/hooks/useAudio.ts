import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'

// Long-form jazz/cafe loop. Single constant — swap to change track.
// Default: "Coffee Shop Jazz" style cafe loop. The video must be embeddable
// and at least a few minutes long. Loops via the `loop` + `playlist` params.
export const YOUTUBE_VIDEO_ID = 'Dx5qFachd3A'

type YT = {
  Player: new (
    el: HTMLElement,
    opts: {
      videoId: string
      playerVars?: Record<string, number | string>
      events?: {
        onReady?: (e: { target: YTPlayer }) => void
        onStateChange?: (e: { data: number; target: YTPlayer }) => void
        onError?: (e: { data: number }) => void
      },
      width?: number | string
      height?: number | string
    },
  ) => YTPlayer
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number }
}
type YTPlayer = {
  playVideo: () => void
  pauseVideo: () => void
  mute: () => void
  unMute: () => void
  isMuted: () => boolean
  setVolume: (v: number) => void
  loadVideoById: (id: string) => void
}
declare global {
  interface Window {
    YT?: YT
    onYouTubeIframeAPIReady?: () => void
  }
}

let apiPromise: Promise<YT> | null = null
function loadYouTubeApi(): Promise<YT> {
  if (apiPromise) return apiPromise
  apiPromise = new Promise<YT>((resolve) => {
    if (typeof window === 'undefined') return
    if (window.YT && window.YT.Player) return resolve(window.YT)
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve(window.YT!)
    }
    if (!document.querySelector('script[data-yt-iframe]')) {
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      s.async = true
      s.dataset.ytIframe = 'true'
      document.head.appendChild(s)
    }
  })
  return apiPromise
}

type AudioCtx = {
  isMuted: boolean
  isReady: boolean
  start: () => void // unmute + play (call from a user gesture)
  toggleMute: () => void
}
const Ctx = createContext<AudioCtx | null>(null)

export function AudioProvider({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const playerRef = useRef<YTPlayer | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const startedRef = useRef(false)

  useEffect(() => {
    if (!containerRef.current) return
    let cancelled = false
    loadYouTubeApi().then((YT) => {
      if (cancelled || !containerRef.current) return
      const player = new YT.Player(containerRef.current, {
        videoId: YOUTUBE_VIDEO_ID,
        width: '1',
        height: '1',
        playerVars: {
          autoplay: 0,
          loop: 1,
          playlist: YOUTUBE_VIDEO_ID,
          controls: 0,
          disablekb: 1,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
          fs: 0,
          iv_load_policy: 3,
        },
        events: {
          onReady: ({ target }) => {
            target.setVolume(30)
            target.mute()
            playerRef.current = target
            setIsReady(true)
          },
        },
      })
      playerRef.current = player
    })
    return () => {
      cancelled = true
    }
  }, [])

  const start = useCallback(() => {
    if (startedRef.current) return
    startedRef.current = true
    const p = playerRef.current
    if (!p) return
    try {
      p.unMute()
      p.setVolume(30)
      p.playVideo()
      setIsMuted(false)
    } catch {
      /* ignore */
    }
  }, [])

  const toggleMute = useCallback(() => {
    const p = playerRef.current
    if (!p) return
    if (p.isMuted()) {
      p.unMute()
      setIsMuted(false)
      // also resume playback in case it was paused
      p.playVideo()
    } else {
      p.mute()
      setIsMuted(true)
    }
  }, [])

  const value = useMemo<AudioCtx>(
    () => ({ isMuted, isReady, start, toggleMute }),
    [isMuted, isReady, start, toggleMute],
  )

  return createElement(
    Ctx.Provider,
    { value },
    createElement(
      'div',
      {
        style: {
          position: 'fixed',
          width: 1,
          height: 1,
          opacity: 0,
          pointerEvents: 'none',
          left: -10,
          top: -10,
          overflow: 'hidden',
        },
        'aria-hidden': true,
      },
      createElement('div', { ref: containerRef }),
    ),
    children,
  )
}

export function useAudio(): AudioCtx {
  const v = useContext(Ctx)
  if (!v) throw new Error('useAudio must be used inside <AudioProvider>')
  return v
}
