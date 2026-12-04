import type { ExerciseSummary } from '@/lib/types'
import { ExerciseCard } from './ExerciseCard'
import { useExerciseProgress } from '@/hooks/useExerciseProgress'

interface ExerciseListProps {
  exercises: ExerciseSummary[]
}

/**
 * Grid of ExerciseCards. Renders empty state if no exercises match filters.
 */
export function ExerciseList({ exercises }: ExerciseListProps) {
  const progress = useExerciseProgress()

  if (exercises.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 opacity-40">
        <p className="text-xs tracking-ui uppercase">No exercises match your filters</p>
        <p className="text-xs mt-1 opacity-60">Try removing some filters</p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-6">
      {exercises.map((exercise) => (
        <ExerciseCard key={exercise.id} exercise={exercise} progress={progress[exercise.id]} />
      ))}
    </div>
  )
}
