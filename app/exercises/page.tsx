'use client'

import { useState } from 'react'
import type { ExerciseFilters } from '@/lib/types'
import { useExercises } from '@/hooks/useExercises'
import { ExerciseList } from '@/components/exercise/ExerciseList'
import { ExerciseFiltersBar } from '@/components/exercise/ExerciseFilters'
import { Navbar } from '@/components/layout/Navbar'
import { PageHeader } from '@/components/layout/PageHeader'

/**
 * Exercise list page — the main entry point of the app.
 * Displays all exercises with live filtering.
 */
export default function ExercisesPage() {
  const [filters, setFilters] = useState<ExerciseFilters>({})
  const { filteredExercises, isLoading, error } = useExercises(filters)

  return (
    <>
      <Navbar />
      <main className="pt-12">
        <PageHeader
          title="Exercises"
          description="Explore real datasets and solve data challenges in your browser."
        />
        <ExerciseFiltersBar filters={filters} onChange={setFilters} />

        {isLoading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-36 animate-pulse border"
                style={{
                  borderRadius: 'var(--radius-lg)',
                  backgroundColor: 'var(--muted-bg)',
                  borderColor: 'var(--border)',
                }}
              />
            ))}
          </div>
        )}

        {error && (
          <div className="p-6">
            <div
              className="p-4 border text-xs"
              style={{ borderRadius: 'var(--radius)', borderColor: 'var(--border)' }}
            >
              <p className="font-bold tracking-ui uppercase mb-1">Failed to load exercises</p>
              <p className="opacity-60">{error}</p>
            </div>
          </div>
        )}

        {!isLoading && !error && <ExerciseList exercises={filteredExercises} />}
      </main>
    </>
  )
}
