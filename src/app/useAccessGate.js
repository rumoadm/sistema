import { useEffect, useState } from 'react'
import { getAccessMode, subscribeAccessMode } from '../lib/accessGate'

export function useAccessGate() {
  const [mode, setMode] = useState(getAccessMode)

  useEffect(() => {
    function sync() {
      setMode(getAccessMode())
    }
    const unsub = subscribeAccessMode(setMode)
    window.addEventListener('rumo-access-change', sync)
    return () => {
      unsub()
      window.removeEventListener('rumo-access-change', sync)
    }
  }, [])

  return mode
}
