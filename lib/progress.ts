import { z } from 'zod'
import type { Language } from './types'

/**
 * Local progress: the code a learner wrote for each exercise, kept in this browser only
 * (localStorage), so a refresh or a closed tab never loses work.
 */

const STORAGE_PREFIX = 'dataforge/code/v1/'

const SavedCodeSchema = z.object({
  code: z.record(z.string(), z.string()),
  savedAt: z.string(),
})

export type SavedCode = { code: Partial<Record<Language, string>>; savedAt: string }

type ReadableStorage = Pick<Storage, 'getItem'>
type WritableStorage = Pick<Storage, 'setItem' | 'removeItem'>

function storageKey(exerciseId: string): string {
  return STORAGE_PREFIX + exerciseId
}

/**
 * Read the code saved for an exercise; corrupt or foreign data reads as nothing saved.
 * @param exerciseId - Exercise id
 * @param storage - Defaults to localStorage
 * @returns The saved code, or null
 */
export function loadSavedCode(exerciseId: string, storage: ReadableStorage = localStorage): SavedCode | null {
  try {
    const raw = storage.getItem(storageKey(exerciseId))
    if (!raw) return null
    const parsed = SavedCodeSchema.safeParse(JSON.parse(raw))
    return parsed.success ? (parsed.data as SavedCode) : null
  } catch {
    return null
  }
}

/**
 * Save the code for an exercise. Languages whose code equals the starter code are not stored,
 * and when nothing differs the entry is removed, so "Reset" really forgets.
 * @param exerciseId - Exercise id
 * @param code - Current code by language
 * @param starterCode - The exercise's starter code
 * @param storage - Defaults to localStorage
 * @returns false when the browser refuses to store it (quota, private mode)
 */
export function saveCode(
  exerciseId: string,
  code: Partial<Record<Language, string>>,
  starterCode: Partial<Record<Language, string>>,
  storage: WritableStorage = localStorage,
  now: Date = new Date(),
): boolean {
  const changed = Object.fromEntries(
    Object.entries(code).filter(([language, value]) => value !== starterCode[language as Language]),
  )
  try {
    if (Object.keys(changed).length === 0) storage.removeItem(storageKey(exerciseId))
    else storage.setItem(storageKey(exerciseId), JSON.stringify({ code: changed, savedAt: now.toISOString() }))
    return true
  } catch {
    return false
  }
}
