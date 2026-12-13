import { useCallback, useEffect, useRef, useState } from 'react'

/** Manages a transient status/error message that auto-clears after `durationMs`. */
export function useTimedMessage(durationMs: number) {
  const timerRef = useRef<number | undefined>(undefined)
  const [message, setMessage] = useState('')

  useEffect(() => {
    return () => {
      window.clearTimeout(timerRef.current)
    }
  }, [])

  const setTimedMessage = useCallback(
    (nextMessage: string): void => {
      window.clearTimeout(timerRef.current)
      setMessage(nextMessage)
      if (!nextMessage) return
      timerRef.current = window.setTimeout(() => {
        setMessage('')
      }, durationMs)
    },
    [durationMs],
  )

  return [message, setTimedMessage] as const
}
