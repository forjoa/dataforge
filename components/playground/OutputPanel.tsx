import type { RunState } from '@/lib/types'

interface OutputPanelProps {
  state: RunState
  onStop: () => void
  onClear: () => void
}

function statusLabel(state: RunState): string {
  switch (state.status) {
    case 'idle':
      return 'Ready'
    case 'loading':
    case 'running':
      return `${state.stage ?? 'Running'}…`
    case 'success':
      return state.durationMs === null ? 'Done' : `Done in ${(state.durationMs / 1000).toFixed(2)} s`
    case 'error':
      return 'Error'
  }
}

/**
 * Output of the in-browser Python run: progress while Python and the dataset load,
 * printed output, the value of a trailing expression, and tracebacks.
 */
export function OutputPanel({ state, onStop, onClear }: OutputPanelProps) {
  const busy = state.status === 'loading' || state.status === 'running'
  const empty = state.status === 'idle'

  return (
    <section
      className="flex flex-col h-40 md:h-64 shrink-0 border-t"
      style={{ borderColor: 'var(--border-strong)' }}
      aria-label="Code output"
    >
      <div
        className="flex items-center justify-between px-3 border-b shrink-0"
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--muted-bg)', height: '32px' }}
      >
        <div className="flex items-center gap-3 text-xs tracking-ui uppercase">
          <span>Output</span>
          <span aria-live="polite" style={{ color: 'var(--muted)' }}>
            {busy && <span className="inline-block animate-pulse mr-1" aria-hidden>■</span>}
            {statusLabel(state)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {busy ? (
            <button
              onClick={onStop}
              className="px-2 py-0.5 text-xs tracking-ui uppercase border hover:bg-foreground hover:text-background"
              style={{ borderRadius: 'var(--radius)', borderColor: 'var(--border-strong)' }}
              aria-label="Stop running code"
            >
              Stop
            </button>
          ) : (
            !empty && (
              <button
                onClick={onClear}
                className="px-2 py-0.5 text-xs tracking-ui uppercase border hover:bg-foreground hover:text-background"
                style={{ borderRadius: 'var(--radius)', borderColor: 'var(--border)' }}
                aria-label="Clear output"
              >
                Clear
              </button>
            )
          )}
        </div>
      </div>

      <div className="flex-1 overflow-auto px-4 py-3 text-xs leading-relaxed">
        {empty ? (
          <p style={{ color: 'var(--muted)' }}>
            Press Run ▶ or Ctrl/⌘ + Enter. Your code runs in this tab with Python and pandas; the
            dataset is ready as <code>df</code>. The first run downloads Python, so it takes a few
            seconds.
          </p>
        ) : (
          <>
            {state.stdout && <pre className="whitespace-pre font-mono">{state.stdout}</pre>}
            {busy && !state.stdout && (
              <p style={{ color: 'var(--muted)' }}>{state.stage ?? 'Running'}…</p>
            )}
            {state.status === 'success' && !state.stdout && (
              <p style={{ color: 'var(--muted)' }}>
                No output. Use <code>print()</code>, or end with an expression to see its value.
              </p>
            )}
            {state.error && (
              <div
                role="alert"
                className="mt-2 border-l-2 pl-3"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                <p className="font-bold uppercase tracking-ui mb-1">Error</p>
                <pre className="whitespace-pre-wrap font-mono">{state.error}</pre>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  )
}
