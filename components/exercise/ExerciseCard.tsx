import Link from 'next/link'
import type { ExerciseSummary } from '@/lib/types'
import { DifficultyBadge, LanguageBadge, TagBadge } from './ExerciseBadge'
import { DATASET_SOURCE_LABELS } from '@/lib/constants'

interface ExerciseCardProps {
  exercise: ExerciseSummary
}

/**
 * Card for a single exercise in the exercise list.
 * Displays title, description, difficulty, languages, dataset source, and top tags.
 */
export function ExerciseCard({ exercise }: ExerciseCardProps) {
  return (
    <Link
      href={`/exercises/${exercise.slug}`}
      className="block border p-5 transition-colors group hover:border-foreground"
      style={{
        borderRadius: 'var(--radius-lg)',
        borderColor: 'var(--card-border)',
        backgroundColor: 'var(--card-bg)',
      }}
    >
      {/* Header: title + difficulty */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <h3
          className="text-sm font-bold tracking-ui uppercase leading-tight group-hover:underline"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {exercise.title}
        </h3>
        <DifficultyBadge difficulty={exercise.difficulty} />
      </div>

      {/* Description */}
      <p className="text-xs opacity-60 leading-relaxed mb-4 line-clamp-2">
        {exercise.description}
      </p>

      {/* Footer: dataset source, languages, tags */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Dataset source — muted label */}
        <span className="text-xs tracking-ui uppercase opacity-40 mr-1">
          {DATASET_SOURCE_LABELS[exercise.datasetSource]} ·
        </span>

        {exercise.languages.map((lang) => (
          <LanguageBadge key={lang} language={lang} />
        ))}

        {exercise.tags.slice(0, 3).map((tag) => (
          <TagBadge key={tag} tag={tag} />
        ))}
      </div>
    </Link>
  )
}
