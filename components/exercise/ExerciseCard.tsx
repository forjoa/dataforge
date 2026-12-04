import Link from 'next/link'
import type { ExerciseSummary } from '@/lib/types'
import { DifficultyBadge, LanguageBadge, TagBadge } from './ExerciseBadge'
import { DATASET_SOURCE_LABELS } from '@/lib/constants'

interface ExerciseCardProps {
  exercise: ExerciseSummary
  /** Tasks passed in this browser, if the learner has started the exercise */
  progress?: { passed: string[]; total: number }
}

/**
 * Card for a single exercise in the exercise list.
 * Displays title, description, difficulty, languages, dataset source, and top tags.
 */
export function ExerciseCard({ exercise, progress }: ExerciseCardProps) {
  const done = progress !== undefined && progress.total > 0 && progress.passed.length >= progress.total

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
        <h2
          className="text-sm font-bold tracking-ui uppercase leading-tight group-hover:underline"
          style={{ fontFamily: 'var(--font-mono)' }}
        >
          {exercise.title}
        </h2>
        <DifficultyBadge difficulty={exercise.difficulty} />
      </div>

      {/* Description */}
      <p className="text-xs opacity-60 leading-relaxed mb-4 line-clamp-2">
        {exercise.description}
      </p>

      {/* Footer: dataset source, languages, tags */}
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Dataset source — muted label */}
        <span className="text-xs tracking-ui uppercase opacity-70 mr-1">
          {DATASET_SOURCE_LABELS[exercise.datasetSource]} ·
        </span>

        {exercise.languages.map((lang) => (
          <LanguageBadge key={lang} language={lang} />
        ))}

        {exercise.tags.slice(0, 3).map((tag) => (
          <TagBadge key={tag} tag={tag} />
        ))}

        {progress && progress.passed.length > 0 && (
          <span
            className="ml-auto px-1.5 py-0.5 text-xs tracking-ui uppercase border"
            style={{
              borderRadius: 'var(--radius)',
              borderColor: 'var(--border-strong)',
              backgroundColor: done ? 'var(--foreground)' : 'transparent',
              color: done ? 'var(--background)' : 'var(--foreground)',
            }}
            aria-label={`${progress.passed.length} of ${progress.total} tasks passed`}
          >
            {done ? '✓ Done' : `${progress.passed.length}/${progress.total}`}
          </span>
        )}
      </div>
    </Link>
  )
}
