import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'aws-saa-progress-v1'

// status: 'unseen' | 'reviewed' | 'weak'
export function useProgress() {
  const [progress, setProgress] = useState({})

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (raw) setProgress(JSON.parse(raw))
    } catch (e) {
      console.warn('Could not load saved progress', e)
    }
  }, [])

  const persist = useCallback((next) => {
    setProgress(next)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    } catch (e) {
      console.warn('Could not save progress', e)
    }
  }, [])

  const setStatus = useCallback(
    (topicId, status) => {
      persist({ ...progress, [topicId]: status })
    },
    [progress, persist]
  )

  const cycleStatus = useCallback(
    (topicId) => {
      const order = ['unseen', 'reviewed', 'weak']
      const current = progress[topicId] || 'unseen'
      const next = order[(order.indexOf(current) + 1) % order.length]
      setStatus(topicId, next)
    },
    [progress, setStatus]
  )

  const getStatus = useCallback((topicId) => progress[topicId] || 'unseen', [progress])

  const resetAll = useCallback(() => {
    persist({})
  }, [persist])

  const stats = useCallback(
    (topicIds) => {
      const counts = { unseen: 0, reviewed: 0, weak: 0 }
      topicIds.forEach((id) => {
        const s = progress[id] || 'unseen'
        counts[s]++
      })
      return counts
    },
    [progress]
  )

  return { progress, setStatus, cycleStatus, getStatus, resetAll, stats }
}
