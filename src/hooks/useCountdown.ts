import { useEffect, useRef, useState } from 'react'

export function useCountdown(seconds: number, onDone: () => void, active: boolean) {
  const [count, setCount] = useState(seconds)
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    if (!active) {
      setCount(seconds)
      return
    }
    setCount(seconds)
    let n = seconds
    const id = window.setInterval(() => {
      n -= 1
      if (n <= 0) {
        window.clearInterval(id)
        setCount(0)
        onDoneRef.current()
      } else {
        setCount(n)
      }
    }, 1000)
    return () => window.clearInterval(id)
  }, [active, seconds])

  return count
}
