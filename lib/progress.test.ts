import { describe, expect, it } from 'vitest'
import { loadSavedCode, saveCode } from './progress'

function memoryStorage() {
  const store = new Map<string, string>()
  return {
    store,
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  }
}

const starter = { python: '# starter' }

describe('saved code', () => {
  it('round-trips edited code', () => {
    const storage = memoryStorage()
    expect(saveCode('titanic', { python: 'print(1)' }, starter, storage, new Date('2026-12-04T00:00:00Z'))).toBe(true)
    expect(loadSavedCode('titanic', storage)).toEqual({
      code: { python: 'print(1)' },
      savedAt: '2026-12-04T00:00:00.000Z',
    })
  })

  it('forgets an exercise once its code is back to the starter code', () => {
    const storage = memoryStorage()
    saveCode('titanic', { python: 'print(1)' }, starter, storage)
    saveCode('titanic', { python: '# starter' }, starter, storage)
    expect(storage.store.size).toBe(0)
    expect(loadSavedCode('titanic', storage)).toBeNull()
  })

  it('ignores corrupt data and reports a full quota instead of throwing', () => {
    const storage = memoryStorage()
    storage.store.set('dataforge/code/v1/titanic', '{nope')
    expect(loadSavedCode('titanic', storage)).toBeNull()
    storage.store.set('dataforge/code/v1/titanic', JSON.stringify({ code: { python: 3 } }))
    expect(loadSavedCode('titanic', storage)).toBeNull()
    const full = {
      setItem: () => {
        throw new DOMException('quota', 'QuotaExceededError')
      },
      removeItem: () => {},
    }
    expect(saveCode('titanic', { python: 'x' }, starter, full)).toBe(false)
  })
})

describe('passed tasks', () => {
  it('accumulates passes and never takes them away', async () => {
    const { recordPassedTasks, parseProgress, PROGRESS_STORAGE_KEY } = await import('./progress')
    const storage = memoryStorage()
    recordPassedTasks('titanic', ['task-1'], 5, storage)
    recordPassedTasks('titanic', ['task-3', 'task-1'], 5, storage)
    expect(recordPassedTasks('titanic', [], 5, storage)).toBeNull()
    expect(parseProgress(storage.getItem(PROGRESS_STORAGE_KEY))).toEqual({
      titanic: { passed: ['task-1', 'task-3'], total: 5 },
    })
  })

  it('treats malformed progress as none', async () => {
    const { parseProgress } = await import('./progress')
    expect(parseProgress('{"titanic": {"passed": 3}}')).toEqual({})
    expect(parseProgress('nope')).toEqual({})
    expect(parseProgress(null)).toEqual({})
  })
})
