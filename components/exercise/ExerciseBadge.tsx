import type { Difficulty, Language } from '@/lib/types'
import { DIFFICULTY_LABELS, LANGUAGE_LABELS } from '@/lib/constants'

interface DifficultyBadgeProps {
  difficulty: Difficulty
}

/**
 * Badge for exercise difficulty level.
 * Filled black for high difficulty, outlined for low.
 */
export function DifficultyBadge({ difficulty }: DifficultyBadgeProps) {
  const filled = difficulty === 'advanced' || difficulty === 'expert'

  return (
    <span
      className="inline-block px-2 py-0.5 text-xs tracking-ui uppercase border"
      style={{
        borderRadius: 'var(--radius)',
        backgroundColor: filled ? 'var(--foreground)' : 'transparent',
        color: filled ? 'var(--background)' : 'var(--foreground)',
        borderColor: 'var(--foreground)',
      }}
    >
      {DIFFICULTY_LABELS[difficulty]}
    </span>
  )
}

interface LanguageBadgeProps {
  language: Language
}

/**
 * Badge for a supported language. Always outlined style.
 */
export function LanguageBadge({ language }: LanguageBadgeProps) {
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs tracking-ui uppercase border"
      style={{
        borderRadius: 'var(--radius)',
        borderColor: 'var(--border-strong)',
        color: 'var(--foreground)',
      }}
    >
      {LANGUAGE_LABELS[language]}
    </span>
  )
}

interface TagBadgeProps {
  tag: string
}

/**
 * Badge for a topic tag. Muted style.
 */
export function TagBadge({ tag }: TagBadgeProps) {
  return (
    <span
      className="inline-block px-2 py-0.5 text-xs tracking-ui uppercase"
      style={{
        borderRadius: 'var(--radius)',
        backgroundColor: 'var(--muted-bg)',
        color: 'var(--muted)',
      }}
    >
      {tag}
    </span>
  )
}
