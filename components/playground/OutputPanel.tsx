/**
 * Output panel placeholder for v0.1.
 * Will display code execution results in v0.2 (Pyodide / sql.js).
 */
export function OutputPanel() {
  return (
    <div
      className="flex items-center justify-center h-32 border-t text-xs tracking-ui uppercase opacity-30"
      style={{ borderColor: 'var(--border)' }}
    >
      Output panel — available in v0.2
    </div>
  )
}
