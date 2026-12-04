import { describe, expect, it } from 'vitest'
import { getExerciseById, getExerciseSummaries } from './exercises'

// Zod strips unknown keys: every field the UI relies on must survive parsing
describe('exercise loading', () => {
  const summaries = getExerciseSummaries()

  it.each(summaries.map((s) => s.id))('%s parses with its tests, checks and dataset', (id) => {
    const exercise = getExerciseById(id)
    expect(exercise).not.toBeNull()
    expect(exercise?.tests?.length).toBeGreaterThan(0)
    expect(exercise?.tests?.every((t) => typeof t.check === 'string' && t.check.length > 0)).toBe(true)
    expect(exercise?.dataset.sourceId).toBeTruthy()
  })

  it('keeps sampleRows for datasets too large to download', () => {
    expect(getExerciseById('sentiment-distribution')?.dataset.sampleRows).toBe(5000)
  })
})
