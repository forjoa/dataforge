'use client'

import { useMemo } from 'react'
import type { ExerciseSummary, ExerciseFilters } from '@/lib/types'
import { getExerciseSummaries, filterExercises } from '@/lib/exercises'

interface UseExercisesReturn {
  exercises: ExerciseSummary[]
  filteredExercises: ExerciseSummary[]
  isLoading: boolean
  error: string | null
}

/**
 * Hook for loading and filtering the exercise list.
 * Reads the bundled exercise index once and applies filters reactively.
 */
export function useExercises(filters: ExerciseFilters): UseExercisesReturn {
  // The exercise index is bundled and read synchronously, so it is computed once
  // during render instead of in an effect (no empty first paint, no cascading render)
  const { exercises, error } = useMemo(() => {
    try {
      return { exercises: getExerciseSummaries(), error: null }
    } catch (err) {
      return {
        exercises: [] as ExerciseSummary[],
        error: err instanceof Error ? err.message : 'Failed to load exercises',
      }
    }
  }, [])

  const filteredExercises = useMemo(
    () => filterExercises(exercises, filters),
    [exercises, filters],
  )

  return { exercises, filteredExercises, isLoading: false, error }
}
