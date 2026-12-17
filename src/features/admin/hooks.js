import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { errorText } from './data'
import { PRESETS, rangeFor, todayBR } from './period'

export function usePeriod() {
  const [params, setParams] = useSearchParams()
  const preset = PRESETS.some((item) => item.id === params.get('periodo')) ? params.get('periodo') : '7d'
  const from = params.get('de') || todayBR()
  const to = params.get('ate') || todayBR()
  const custom = { from, to }
  const [now, setNow] = useState(() => new Date())
  const range = useMemo(() => rangeFor(preset, { from, to }, now), [preset, from, to, now])

  function choose(next, dates = custom) {
    setNow(new Date())
    const search = new URLSearchParams(params)
    search.set('periodo', next)
    if (next === 'custom') {
      search.set('de', dates.from)
      search.set('ate', dates.to)
    } else {
      search.delete('de')
      search.delete('ate')
    }
    setParams(search, { replace: true })
  }

  return { preset, custom, range, choose }
}

export function useLoad(key, loader) {
  const [state, setState] = useState({ key: null, data: null, error: '' })
  const latest = useRef(loader)

  useEffect(() => {
    latest.current = loader
  })

  useEffect(() => {
    let live = true
    latest
      .current()
      .then((data) => live && setState({ key, data, error: '' }))
      .catch((error) => live && setState({ key, data: null, error: errorText(error) }))
    return () => {
      live = false
    }
  }, [key])

  return state.key === key ? state : { key, data: null, error: '' }
}

export function percent(part, total) {
  if (!total) return '—'
  return `${Math.round((part / total) * 100)}%`
}
