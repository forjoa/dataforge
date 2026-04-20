'use client'

import { useState, useCallback } from 'react'
import type { Language } from '@/lib/types'

interface UseEditorReturn {
  code: string
  language: Language
  setCode: (code: string) => void
  setLanguage: (language: Language) => void
  resetCode: () => void
}

/**
 * Hook for managing code editor state.
 * Handles language switching and code reset to starter code.
 */
export function useEditor(
  starterCode: Partial<Record<Language, string>>,
  defaultLanguage: Language,
): UseEditorReturn {
  const [language, setLanguageState] = useState<Language>(defaultLanguage)
  const [codeByLanguage, setCodeByLanguage] = useState<Partial<Record<Language, string>>>(
    starterCode,
  )

  const code = codeByLanguage[language] ?? starterCode[language] ?? ''

  const setCode = useCallback(
    (newCode: string) => {
      setCodeByLanguage((prev) => ({ ...prev, [language]: newCode }))
    },
    [language],
  )

  const setLanguage = useCallback(
    (newLanguage: Language) => {
      setLanguageState(newLanguage)
    },
    [],
  )

  const resetCode = useCallback(() => {
    setCodeByLanguage((prev) => ({
      ...prev,
      [language]: starterCode[language] ?? '',
    }))
  }, [language, starterCode])

  return { code, language, setCode, setLanguage, resetCode }
}
