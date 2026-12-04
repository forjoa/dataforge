'use client'

import { useSyncExternalStore } from 'react'
import { PROGRESS_STORAGE_KEY, parseProgress, type ExerciseProgress } from '@/lib/progress'

const PROGRESS_EVENT = 'dataforge:progress'

function subscribe(onChange: () => void): () => void {
  // "storage" fires for other tabs; the custom event for this one
  window.addEventListener('storage', onChange)
  window.addEventListener(PROGRESS_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(PROGRESS_EVENT, onChange)
  }
}

let cachedRaw: string | null = null
let cachedProgress: ExerciseProgress = {}

function getSnapshot(): ExerciseProgress {
  const raw = localStorage.getItem(PROGRESS_STORAGE_KEY)
  // Same string → same object, as useSyncExternalStore requires
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cachedProgress = parseProgress(raw)
  }
  return cachedProgress
}

const EMPTY: ExerciseProgress = {}

/** Tell subscribers in this tab that progress changed. */
export function notifyProgressChanged(): void {
  window.dispatchEvent(new Event(PROGRESS_EVENT))
}

/**
 * Tasks passed per exercise in this browser. Empty during server rendering and until the
 * page hydrates, so the server HTML never depends on localStorage.
 * @returns Progress by exercise id
 */
export function useExerciseProgress(): ExerciseProgress {
  return useSyncExternalStore(subscribe, getSnapshot, () => EMPTY)
}
