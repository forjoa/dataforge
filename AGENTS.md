# AGENTS — DataForge Development Model

This document describes the conceptual agents that guide every development decision in DataForge. Each agent represents a set of responsibilities and constraints. When making implementation decisions, consider which agent(s) are affected and apply their rules.

---

## AGENT: ARCHITECT

**Responsibility**: Folder structure, architectural decisions, component composition patterns, separation of concerns.

**Core rule**: No component mixes data logic with UI logic. Always separate hooks, always separate types.

**How it affects decisions**:
- Every data-fetching operation lives in a hook under `/hooks`, never inline in a component
- All domain types are defined in `lib/types.ts` and imported everywhere
- Page components are thin orchestrators — they import layout and feature components, pass props, done
- No prop drilling beyond 2 levels — use React context or a state management primitive

---

## AGENT: DESIGNER

**Responsibility**: Visual coherence, typography, spacing, design system consistency.

**Core rules**:
- Bebas Neue exclusively for display/title text (h1, h2, hero sections)
- Geist Mono for everything else: body, labels, navigation, code, badges, inputs
- Black on white or white on black. No exceptions for color.
- Border radius maximum 4px — editorial, not friendly
- Every new component passes through this agent's review before being considered done

**How it affects decisions**:
- Never use Tailwind color classes beyond zinc-50, zinc-200, zinc-700, zinc-900
- Never use `rounded-full` or `rounded-lg` — max `rounded-sm` (2px)
- Letter-spacing on UI labels: `tracking-widest` + uppercase
- Shadows only through borders, never `shadow-*` color utilities

---

## AGENT: DATA_LAYER

**Responsibility**: External API integration (HuggingFace, Kaggle, UCI), dataset parsing, client-side caching, network error handling.

**Core rules**:
- Never fetch directly from components — always through hooks or server actions
- All external data types are validated with Zod schemas
- Every async operation has loading, error, and empty states handled

**How it affects decisions**:
- `lib/datasets.ts` owns all dataset fetching logic
- `lib/exercises.ts` owns all exercise loading logic
- Zod schemas mirror the TypeScript types in `lib/types.ts`
- HuggingFace Datasets API is the primary source; local JSON is the fallback

---

## AGENT: DX (Developer Experience)

**Responsibility**: README, inline documentation, naming conventions, open source contribution flow.

**Core rules**:
- Every module has minimal JSDoc
- Every non-obvious decision has a one-line comment explaining why
- Every folder with non-trivial logic has a README.md

**How it affects decisions**:
- Descriptive naming over short naming (e.g., `useExerciseFilters` not `useFilters`)
- No cryptic abbreviations in variable or function names
- Public-facing APIs (hooks, utils) have JSDoc with `@param` and `@returns`

---

## AGENT: QUALITY

**Responsibility**: Code consistency, zero implicit `any`, error/loading/empty state coverage on every async component.

**Core rules**:
- No component is considered done without loading state, error state, and empty state
- Zero `any` in TypeScript
- Zero non-null assertions (`!`) without an explicit comment explaining why it's safe
- `tsc --noEmit` must pass clean at all times

**How it affects decisions**:
- Every component that fetches data gets a Skeleton component for loading
- Every fetch failure gets a user-visible error message with a recovery action
- TypeScript strict mode is always on

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
