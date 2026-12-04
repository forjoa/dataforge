'use client'

import { useEffect, useState } from 'react'
import type { Exercise } from '@/lib/types'
import { ExerciseStatement } from './ExerciseStatement'
import { CodeEditor } from './CodeEditor'
import { VerificationPanel } from './VerificationPanel'
import { OutputPanel } from './OutputPanel'
import { usePythonRunner } from '@/hooks/usePythonRunner'
import { notifyProgressChanged } from '@/hooks/useExerciseProgress'
import { recordPassedTasks } from '@/lib/progress'
import { DatasetCard } from '@/components/dataset/DatasetCard'
import { useEditor } from '@/hooks/useEditor'
import { DifficultyBadge, TagBadge } from '@/components/exercise/ExerciseBadge'

interface PlaygroundLayoutProps {
  exercise: Exercise
}

/**
 * Main playground layout — 40/60 split between statement panel and editor.
 * Left panel: exercise statement + dataset preview (collapsible).
 * Right panel: Monaco code editor with language tabs.
 */
export function PlaygroundLayout({ exercise }: PlaygroundLayoutProps) {
  const defaultLanguage = exercise.languages[0]
  const { code, language, setCode, setLanguage, resetCode, hasSavedCode } = useEditor(
    exercise.id,
    exercise.starterCode,
    defaultLanguage,
  )

  const runner = usePythonRunner(exercise.dataset, exercise.tests)
  const isRunning = runner.state.status === 'loading' || runner.state.status === 'running'

  // Remember passed tasks so the exercise list can show progress
  const checks = runner.state.checks
  useEffect(() => {
    if (!checks) return
    const passed = checks.filter((c) => c.status === 'pass').map((c) => c.id)
    if (recordPassedTasks(exercise.id, passed, checks.length)) notifyProgressChanged()
  }, [checks, exercise.id])

  // Track which left panel tab is active: statement or dataset
  const [leftTab, setLeftTab] = useState<'statement' | 'dataset'>('statement')
  const [verifyOpen, setVerifyOpen] = useState(false)

  return (
    <div className="flex flex-col md:flex-row h-[calc(100dvh-3rem)] mt-12">
      {/* Left panel — 40% on desktop; stacked on top (40% of the height) on phones */}
      <div
        className="h-[40%] md:h-auto w-full md:w-2/5 shrink-0 flex flex-col border-b md:border-b-0 md:border-r overflow-hidden"
        style={{ borderColor: 'var(--border)' }}
      >
        {/* Exercise header */}
        <div
          className="px-4 py-3 md:px-6 md:py-4 border-b shrink-0"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted-bg)' }}
        >
          <div className="flex items-start justify-between gap-3 mb-2">
            <h1 className="font-display text-2xl tracking-display leading-none">
              {exercise.title}
            </h1>
            <DifficultyBadge difficulty={exercise.difficulty} />
          </div>
          <div className="hidden md:flex flex-wrap gap-1 mt-2">
            {exercise.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
          </div>
        </div>

        {/* Tab switcher: Statement / Dataset */}
        <div className="flex shrink-0 border-b" style={{ borderColor: 'var(--border)' }}>
          {(['statement', 'dataset'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setLeftTab(tab)}
              className="flex-1 py-2 text-xs tracking-ui uppercase border-r transition-colors"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: leftTab === tab ? 'var(--foreground)' : 'transparent',
                color: leftTab === tab ? 'var(--background)' : 'var(--foreground)',
                fontFamily: 'var(--font-mono)',
              }}
              aria-label={`Show ${tab} panel`}
            >
              {tab === 'statement' ? 'Statement' : 'Dataset'}
            </button>
          ))}
        </div>

        {/* Panel content */}
        <div className="flex-1 overflow-hidden">
          {leftTab === 'statement' ? (
            <ExerciseStatement statement={exercise.statement} hints={exercise.hints} />
          ) : (
            <div className="h-full overflow-y-auto p-4">
              <DatasetCard dataset={exercise.dataset} />
            </div>
          )}
        </div>
      </div>

      {/* Right panel — 60% */}
      <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-hidden">
          <CodeEditor
            code={code}
            language={language}
            availableLanguages={exercise.languages}
            onChange={setCode}
            onLanguageChange={setLanguage}
            onReset={resetCode}
            onRun={
              language === 'python' || language === 'sql' ? () => runner.run(code, language) : undefined
            }
            isRunning={isRunning}
            hasSavedCode={hasSavedCode}
          />
        </div>
        <OutputPanel state={runner.state} onStop={runner.stop} onClear={runner.clear} />
        {exercise.tests && exercise.tests.length > 0 && (
          <VerificationPanel
            tests={exercise.tests}
            results={runner.state.checks}
            language={language}
            isOpen={verifyOpen}
            onToggle={() => setVerifyOpen((v) => !v)}
          />
        )}
      </div>
    </div>
  )
}
