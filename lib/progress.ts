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

// ─── Passed tasks ─────────────────────────────────────────────────────────────

export const PROGRESS_STORAGE_KEY = 'dataforge/progress/v1'

const ProgressSchema = z.record(
  z.string(),
  z.object({ passed: z.array(z.string()), total: z.number().int().nonnegative() }),
)

/** Per exercise: the task ids ever passed in this browser, and how many tasks it has */
export type ExerciseProgress = z.infer<typeof ProgressSchema>

/**
 * Parse stored progress; anything malformed reads as no progress.
 * @param raw - The stored JSON string, or null
 * @returns Progress by exercise id
 */
export function parseProgress(raw: string | null): ExerciseProgress {
  if (!raw) return {}
  try {
    const parsed = ProgressSchema.safeParse(JSON.parse(raw))
    return parsed.success ? parsed.data : {}
  } catch {
    return {}
  }
}

/**
 * Add newly passed tasks to an exercise's progress. Tasks stay passed once passed: later
 * experiments that break an answer do not take progress away.
 * @param exerciseId - Exercise id
 * @param passedIds - Task ids that passed in this run
 * @param total - Tasks with checks in the exercise
 * @param storage - Defaults to localStorage
 * @returns The updated progress, or null when nothing changed or storage failed
 */
export function recordPassedTasks(
  exerciseId: string,
  passedIds: string[],
  total: number,
  storage: Pick<Storage, 'getItem' | 'setItem'> = localStorage,
): ExerciseProgress | null {
  try {
    const progress = parseProgress(storage.getItem(PROGRESS_STORAGE_KEY))
    const before = new Set(progress[exerciseId]?.passed ?? [])
    const after = new Set([...before, ...passedIds])
    if (after.size === before.size && progress[exerciseId]?.total === total) return null
    progress[exerciseId] = { passed: [...after].sort(), total }
    storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress))
    return progress
  } catch {
    return null
  }
}
