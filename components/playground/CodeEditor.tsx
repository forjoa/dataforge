'use client'

import dynamic from 'next/dynamic'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import type { Language } from '@/lib/types'
import { LANGUAGE_LABELS } from '@/lib/constants'
import { Toaster } from '@/components/ui/sonner'

// Monaco must be dynamically imported — it relies on browser APIs
const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
  loading: () => (
    <div
      className="h-full w-full flex items-center justify-center text-xs tracking-ui uppercase opacity-40"
      style={{ backgroundColor: 'var(--muted-bg)' }}
    >
      Loading editor...
    </div>
  ),
})

// Monaco language identifier map
const MONACO_LANGUAGE: Record<Language, string> = {
  python: 'python',
  sql: 'sql',
  r: 'r',
  javascript: 'javascript',
}

interface CodeEditorProps {
  code: string
  language: Language
  availableLanguages: Language[]
  onChange: (code: string) => void
  onLanguageChange: (language: Language) => void
  onReset: () => void
  /** Run the current code; omitted for languages that cannot run in the browser yet */
  onRun?: () => void
  /** Disables Run while a previous run is still loading or executing */
  isRunning?: boolean
  /** Shows that edits are kept in this browser, and makes Reset ask before discarding them */
  hasSavedCode?: boolean
}

/**
 * Monaco-based code editor with language switcher tabs and a Run button.
 * Run (or Ctrl/Cmd + Enter) executes Python in the browser; other languages show a notice.
 */
export function CodeEditor({
  code,
  language,
  availableLanguages,
  onChange,
  onLanguageChange,
  onReset,
  onRun,
  isRunning = false,
  hasSavedCode = false,
}: CodeEditorProps) {
  function handleReset() {
    // Edits are saved, so Reset is the only way to lose them: confirm first
    if (hasSavedCode && !window.confirm('Discard your code and restore the starter code?')) return
    onReset()
  }

  function handleRun() {
    if (onRun) {
      if (!isRunning) onRun()
      return
    }
    toast(`${LANGUAGE_LABELS[language]} can't run in the browser yet`, {
      description: 'Python runs in your browser today; SQL via sql.js is next on the roadmap.',
    })
  }

  // Monaco registers its keybinding once, so it calls whatever handleRun is current via a ref
  const runRef = useRef(handleRun)
  useEffect(() => {
    runRef.current = handleRun
  })

  return (
    <div className="flex flex-col h-full" style={{ borderLeft: '1px solid var(--border)' }}>
      {/* Toolbar: language tabs + actions */}
      <div
        className="flex items-center justify-between px-3 border-b shrink-0"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted-bg)', height: '40px' }}
      >
        {/* Language selector tabs */}
        <div className="flex items-center gap-0">
          {availableLanguages.map((lang) => (
            <button
              key={lang}
              onClick={() => onLanguageChange(lang)}
              className="px-3 h-full text-xs tracking-ui uppercase border-r transition-colors"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: lang === language ? 'var(--foreground)' : 'transparent',
                color: lang === language ? 'var(--background)' : 'var(--foreground)',
                height: '40px',
                fontFamily: 'var(--font-mono)',
              }}
              aria-label={`Switch to ${LANGUAGE_LABELS[lang]}`}
            >
              {LANGUAGE_LABELS[lang]}
            </button>
          ))}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          {hasSavedCode && (
            <span
              className="text-xs tracking-ui uppercase"
              style={{ color: 'var(--muted)' }}
              title="Your code is saved in this browser"
            >
              Saved locally
            </span>
          )}
          <button
            onClick={handleReset}
            className="px-3 py-1 text-xs tracking-ui uppercase border transition-colors hover:bg-foreground hover:text-background"
            style={{
              borderRadius: 'var(--radius)',
              borderColor: 'var(--border)',
              fontFamily: 'var(--font-mono)',
            }}
            aria-label="Reset code to starter code"
          >
            Reset
          </button>
          <button
            onClick={handleRun}
            className="px-3 py-1 text-xs tracking-ui uppercase border transition-colors"
            style={{
              borderRadius: 'var(--radius)',
              backgroundColor: 'var(--foreground)',
              color: 'var(--background)',
              borderColor: 'var(--foreground)',
              fontFamily: 'var(--font-mono)',
              opacity: isRunning ? 0.7 : 1,
            }}
            disabled={isRunning}
            aria-label="Run code (Ctrl or Cmd + Enter)"
            title="Run (Ctrl/⌘ + Enter)"
          >
            {isRunning ? 'Running…' : 'Run ▶'}
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-hidden">
        <MonacoEditor
          height="100%"
          language={MONACO_LANGUAGE[language]}
          value={code}
          onChange={(value) => onChange(value ?? '')}
          options={{
            fontSize: 13,
            fontFamily: 'Geist Mono, monospace',
            lineHeight: 1.6,
            minimap: { enabled: false },
            scrollbar: { verticalScrollbarSize: 6, horizontalScrollbarSize: 6 },
            padding: { top: 16, bottom: 16 },
            renderLineHighlight: 'line',
            cursorBlinking: 'smooth',
            tabSize: 4,
            wordWrap: 'off',
          }}
          theme="dataforge-light"
          onMount={(editor, monaco) => {
            editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current())
          }}
          beforeMount={(monaco) => {
            // Define custom black-and-white theme
            monaco.editor.defineTheme('dataforge-light', {
              base: 'vs',
              inherit: true,
              rules: [
                { token: 'comment', foreground: '737373', fontStyle: 'italic' },
                { token: 'keyword', foreground: '0a0a0a', fontStyle: 'bold' },
                { token: 'string', foreground: '404040' },
                { token: 'number', foreground: '0a0a0a' },
                { token: 'type', foreground: '0a0a0a' },
                { token: 'function', foreground: '0a0a0a', fontStyle: 'bold' },
              ],
              colors: {
                'editor.background': '#fafafa',
                'editor.foreground': '#0a0a0a',
                'editor.lineHighlightBackground': '#f0f0f0',
                'editor.selectionBackground': '#d4d4d4',
                // #737373 on #fafafa is 4.6:1, enough for WCAG AA
                'editorLineNumber.foreground': '#737373',
                'editorLineNumber.dimmedForeground': '#737373',
                'editorLineNumber.activeForeground': '#0a0a0a',
                'editorCursor.foreground': '#0a0a0a',
                'editor.inactiveSelectionBackground': '#e8e8e8',
              },
            })
          }}
        />
      </div>

      <Toaster />
    </div>
  )
}
