import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'aws-saa-starred-v1'

export function useStarredItems() {
  const [starred, setStarred] = useState(() => new Set())

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setStarred(new Set(JSON.parse(raw)))
    } catch (e) {
      console.warn('Could not load starred items', e)
    }
  }, [])

  const persist = useCallback((next) => {
    setStarred(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]))
    } catch (e) {
      console.warn('Could not save starred items', e)
    }
  }, [])

  const toggleStar = useCallback(
    (key) => {
      const next = new Set(starred)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      persist(next)
    },
    [starred, persist]
  )

  const isStarred = useCallback((key) => starred.has(key), [starred])

  return { starred, toggleStar, isStarred, starCount: starred.size }
}
