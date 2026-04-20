'use client'

import { useState, useEffect, useMemo } from 'react'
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
 * Fetches the exercise index once on mount and applies filters reactively.
 */
export function useExercises(filters: ExerciseFilters): UseExercisesReturn {
  const [exercises, setExercises] = useState<ExerciseSummary[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const data = getExerciseSummaries()
      setExercises(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load exercises')
    } finally {
      setIsLoading(false)
    }
  }, [])

  const filteredExercises = useMemo(
    () => filterExercises(exercises, filters),
    [exercises, filters],
  )

  return { exercises, filteredExercises, isLoading, error }
}
