'use client'

import type { ExerciseFilters, Difficulty, Language } from '@/lib/types'
import { DIFFICULTY_LABELS, LANGUAGE_LABELS } from '@/lib/constants'

interface ExerciseFiltersProps {
  filters: ExerciseFilters
  onChange: (filters: ExerciseFilters) => void
}

const DIFFICULTIES: Difficulty[] = ['beginner', 'intermediate', 'advanced', 'expert']
const LANGUAGES: Language[] = ['python', 'sql', 'r', 'javascript']

/**
 * Filter bar for the exercise list.
 * Allows filtering by difficulty and language.
 * Calls onChange on every interaction — parent owns the filter state.
 */
export function ExerciseFiltersBar({ filters, onChange }: ExerciseFiltersProps) {
  function toggleDifficulty(difficulty: Difficulty) {
    const current = filters.difficulty ?? []
    const next = current.includes(difficulty)
      ? current.filter((d) => d !== difficulty)
      : [...current, difficulty]
    onChange({ ...filters, difficulty: next.length > 0 ? next : undefined })
  }

  function setLanguage(language: Language) {
    onChange({
      ...filters,
      language: filters.language === language ? undefined : language,
    })
  }

  function handleSearch(e: React.ChangeEvent<HTMLInputElement>) {
    onChange({ ...filters, search: e.target.value || undefined })
  }

  return (
    <div
      className="border-b px-6 py-4 flex flex-wrap items-center gap-4"
      style={{ borderColor: 'var(--border)' }}
    >
      {/* Search */}
      <input
        type="text"
        placeholder="SEARCH EXERCISES..."
        value={filters.search ?? ''}
        onChange={handleSearch}
        className="h-8 px-3 text-xs tracking-ui uppercase border bg-transparent outline-none placeholder:opacity-30 focus:border-foreground transition-colors w-full sm:w-48"
        style={{
          borderRadius: 'var(--radius)',
          borderColor: 'var(--border)',
          fontFamily: 'var(--font-mono)',
        }}
      />

      {/* Difficulty toggles */}
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-xs tracking-ui uppercase opacity-70 mr-1">Difficulty:</span>
        {DIFFICULTIES.map((d) => {
          const active = filters.difficulty?.includes(d)
          return (
            <button
              key={d}
              onClick={() => toggleDifficulty(d)}
              className="px-2 py-1 text-xs tracking-ui uppercase border transition-colors"
              style={{
                borderRadius: 'var(--radius)',
                backgroundColor: active ? 'var(--foreground)' : 'transparent',
                color: active ? 'var(--background)' : 'var(--foreground)',
                borderColor: active ? 'var(--foreground)' : 'var(--border)',
              }}
            >
              {DIFFICULTY_LABELS[d]}
            </button>
          )
        })}
      </div>

      {/* Language filter */}
      <div className="flex flex-wrap items-center gap-1">
        <span className="text-xs tracking-ui uppercase opacity-70 mr-1">Language:</span>
        {LANGUAGES.map((lang) => {
          const active = filters.language === lang
          return (
            <button
              key={lang}
              onClick={() => setLanguage(lang)}
              className="px-2 py-1 text-xs tracking-ui uppercase border transition-colors"
              style={{
                borderRadius: 'var(--radius)',
                backgroundColor: active ? 'var(--foreground)' : 'transparent',
                color: active ? 'var(--background)' : 'var(--foreground)',
                borderColor: active ? 'var(--foreground)' : 'var(--border)',
              }}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
