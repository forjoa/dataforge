import Link from 'next/link'

/**
 * Top navigation bar — minimal, full-width, border-bottom separator.
 * Bebas Neue for the brand name, Geist Mono for nav links.
 */
export function Navbar() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 h-12 border-b flex items-center justify-between px-6"
      style={{ backgroundColor: 'var(--background)', borderColor: 'var(--border)' }}
    >
      <Link href="/exercises" className="font-display text-2xl tracking-display">
        DATAFORGE
      </Link>

      <nav className="flex items-center gap-6">
        <Link
          href="/exercises"
          className="text-xs tracking-ui uppercase opacity-60 hover:opacity-100 transition-opacity"
        >
          Exercises
        </Link>
        <a
          href="https://github.com/dataforge/dataforge"
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs tracking-ui uppercase opacity-60 hover:opacity-100 transition-opacity"
        >
          GitHub
        </a>
      </nav>
    </header>
  )
}
