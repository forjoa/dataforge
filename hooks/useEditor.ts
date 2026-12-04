'use client'

import { useState, useCallback, useEffect, useRef } from 'react'
import type { Language } from '@/lib/types'
import { loadSavedCode, saveCode } from '@/lib/progress'

/** Wait this long after the last keystroke before writing to localStorage */
const SAVE_DELAY_MS = 400

interface UseEditorReturn {
  code: string
  language: Language
  setCode: (code: string) => void
  setLanguage: (language: Language) => void
  resetCode: () => void
  /** True when this browser holds edits for the exercise (restored or typed this visit) */
  hasSavedCode: boolean
}

/**
 * Hook for managing code editor state: language switching, reset to starter code, and
 * keeping the learner's code in localStorage so a refresh never loses work.
 * @param exerciseId - Key for the saved code
 * @param starterCode - Starter code by language
 * @param defaultLanguage - Language shown first
 * @returns Editor state and actions
 */
export function useEditor(
  exerciseId: string,
  starterCode: Partial<Record<Language, string>>,
  defaultLanguage: Language,
): UseEditorReturn {
  const [language, setLanguageState] = useState<Language>(defaultLanguage)
  const [codeByLanguage, setCodeByLanguage] = useState<Partial<Record<Language, string>>>(
    starterCode,
  )
  const [hasSavedCode, setHasSavedCode] = useState(false)
  // Saving starts only after the saved code was read, so the starter code never overwrites it
  const restoredRef = useRef(false)

  // localStorage only exists in the browser: restore after mount to keep hydration consistent
  useEffect(() => {
    const saved = loadSavedCode(exerciseId)
    if (saved) {
      // One-time sync from localStorage after mount; reading it during render would make the
      // server HTML and the first client render differ
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCodeByLanguage({ ...starterCode, ...saved.code })
      setHasSavedCode(true)
    }
    restoredRef.current = true
    // Restore once per exercise; starterCode is static JSON for a given id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exerciseId])

  useEffect(() => {
    if (!restoredRef.current) return
    const timer = setTimeout(() => {
      saveCode(exerciseId, codeByLanguage, starterCode)
      setHasSavedCode(Object.entries(codeByLanguage).some(([lang, value]) => value !== starterCode[lang as Language]))
    }, SAVE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [exerciseId, codeByLanguage, starterCode])

  const code = codeByLanguage[language] ?? starterCode[language] ?? ''

  const setCode = useCallback(
    (newCode: string) => {
      setCodeByLanguage((prev) => ({ ...prev, [language]: newCode }))
    },
    [language],
  )

  const setLanguage = useCallback((newLanguage: Language) => {
    setLanguageState(newLanguage)
  }, [])

  const resetCode = useCallback(() => {
    setCodeByLanguage((prev) => ({
      ...prev,
      [language]: starterCode[language] ?? '',
    }))
  }, [language, starterCode])

  return { code, language, setCode, setLanguage, resetCode, hasSavedCode }
}
