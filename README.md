# DataForge

[![CI](https://github.com/forjoa/dataforge/actions/workflows/ci.yml/badge.svg)](https://github.com/forjoa/dataforge/actions/workflows/ci.yml)

An open source platform for exploring real datasets and solving data challenges in an integrated code playground — directly in the browser. No setup, no backend, no account required.

Pick an exercise, read the dataset, write your code.

---

## What it is

DataForge is a learning environment for data practitioners. Each exercise connects a real public dataset (from HuggingFace, Kaggle, UCI, and others) with a structured challenge and a code editor with syntax highlighting and starter code.

The current focus is Python and SQL. R and JavaScript support are on the roadmap.

Press **Run ▶** (or Ctrl/⌘ + Enter) and your Python runs right in the tab: [Pyodide](https://pyodide.org) loads pandas in a Web Worker, the exercise dataset arrives as `df` straight from the Hugging Face Parquet export, and the output panel shows prints, the value of a trailing expression, and tracebacks trimmed to your own code. Switch the editor to **SQL** and the same dataset is a SQLite table named `df` (`SELECT Sex, AVG(Survived) FROM df GROUP BY Sex`), run by the same worker.

![Running pandas code against the Titanic dataset](docs/run-python.png)

Every run also **grades each task**: a check per task looks at the variables your code defined (`survival_by_class`, `cv`, …) and reports *Pass*, *Not yet* (with the reason, e.g. "got 28, expected about 28.34") or *To do*. Checks are verified against the real datasets with reference solutions (`scripts/verify-checks.py`). Your code is saved in the browser as you type.

![Per-task checks after a run](docs/checks.png)

Everything runs client-side. There is no backend, no database, and no authentication in the current version. Exercises are static JSON files — which means anyone can contribute one via pull request.

**Current phase:** MVP v0.1 — exercise list, filters, and playground with dataset preview.

---

## Stack

- **Next.js 16** (App Router, TypeScript strict)
- **shadcn/ui** with a custom black-and-white theme
- **Tailwind CSS v4**
- **Monaco Editor** for code editing
- **Zod** for runtime validation of all external data
- **HuggingFace Datasets API** for dataset preview rows

---

## Getting started

### Prerequisites

- Node.js 18+
- npm, pnpm, or yarn

### Install

```bash
git clone https://github.com/forjoa/dataforge.git
cd dataforge
npm install
```

### Run in development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app redirects to `/exercises`.

### Build for production

```bash
npm run build
npm start
```

### Type check

```bash
npx tsc --noEmit
```

---

## Project structure

```
app/                    # Next.js App Router pages
  exercises/            # Exercise list page
  exercises/[id]/       # Individual playground
components/
  exercise/             # Exercise cards, filters, badges
  playground/           # Code editor, statement renderer, output panel
  dataset/              # Dataset preview table and metadata
  layout/               # Navbar, page header
hooks/                  # useExercises, useDataset, useEditor
lib/
  types.ts              # All domain types
  exercises.ts          # Exercise loading and filtering
  datasets.ts           # HuggingFace API integration
  constants.ts
data/exercises/         # Static JSON — one file per exercise + index.json
```

---

## Adding an exercise

Exercises are JSON files in `data/exercises/`. See [CONTRIBUTING.md](./CONTRIBUTING.md) for the full format and process.

---

## Roadmap

See [ROADMAP.md](./ROADMAP.md) for the full plan. Short version:

| Version | Focus |
|---------|-------|
| v0.1 | Exercise list + playground + dataset preview |
| v0.2 | In-browser execution — Python via Pyodide ✅, SQL via SQLite in Pyodide ✅ |
| v0.3 | Dataset inspector, hints, export |
| v0.4 | Community contributions, i18n, AI feedback |
| v1.0 | Optional backend, self-hosted, multi-tenant |

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
