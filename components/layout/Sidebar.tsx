'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface SidebarItem {
  label: string
  href: string
}

const items: SidebarItem[] = [
  { label: 'Exercises', href: '/exercises' },
]

/**
 * Left sidebar navigation. Minimal — grows as the app adds more sections.
 */
export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside
      className="w-48 shrink-0 border-r min-h-screen pt-12"
      style={{ borderColor: 'var(--border)' }}
    >
      <nav className="py-4">
        {items.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`
                block px-6 py-2 text-xs tracking-ui uppercase
                transition-colors
                ${isActive
                  ? 'bg-foreground text-background font-bold'
                  : 'opacity-60 hover:opacity-100'
                }
              `}
              style={
                isActive
                  ? { backgroundColor: 'var(--foreground)', color: 'var(--background)' }
                  : undefined
              }
            >
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
