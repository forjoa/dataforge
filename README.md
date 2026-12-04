# DataForge

[![CI](https://github.com/forjoa/dataforge/actions/workflows/ci.yml/badge.svg)](https://github.com/forjoa/dataforge/actions/workflows/ci.yml)

An open source platform for exploring real datasets and solving data challenges in an integrated code playground — directly in the browser. No setup, no backend, no account required.

Pick an exercise, read the dataset, write your code. **Try it: [dataforge-beta.vercel.app](https://dataforge-beta.vercel.app)**

---

## What it is

DataForge is a learning environment for data practitioners. Each exercise connects a real public dataset (from HuggingFace, Kaggle, UCI, and others) with a structured challenge and a code editor with syntax highlighting and starter code.

The current focus is Python and SQL. R and JavaScript support are on the roadmap.

Press **Run ▶** (or Ctrl/⌘ + Enter) and your Python runs right in the tab: [Pyodide](https://pyodide.org) loads pandas in a Web Worker, the exercise dataset arrives as `df` straight from the Hugging Face Parquet export, and the output panel shows prints, the value of a trailing expression, and tracebacks trimmed to your own code. Switch the editor to **SQL** and the same dataset is a SQLite table named `df` (`SELECT Sex, AVG(Survived) FROM df GROUP BY Sex`), run by the same worker.

![Running pandas code against the Titanic dataset](docs/run-python.png)

Every run also **grades each task**: a check per task looks at the variables your code defined (`survival_by_class`, `cv`, …) and reports *Pass*, *Not yet* (with the reason, e.g. "got 28, expected about 28.34") or *To do*. Checks are verified against the real datasets with reference solutions (`scripts/verify-checks.py`). Your code is saved in the browser as you type.

![Per-task checks after a run](docs/checks.png)

Everything runs client-side. There is no backend, no database, and no authentication in the current version. Exercises are static JSON files — which means anyone can contribute one via pull request.

It also works on phones (the playground stacks vertically), and your progress per exercise is kept in the browser.

## Exercises

| Exercise | Level | Dataset | Languages | Skills |
|---|---|---|---|---|
| [Titanic Survival Analysis](https://dataforge-beta.vercel.app/exercises/titanic-survival-analysis) | beginner | Titanic | Python + SQL | eda, filtering, groupby |
| [Iris Species Classification](https://dataforge-beta.vercel.app/exercises/iris-species-classification) | beginner | Iris | Python | statistics, eda |
| [Restaurant Tips: Percentages and Pivot Tables](https://dataforge-beta.vercel.app/exercises/restaurant-tips-pivot) | beginner | Restaurant Tips | Python + SQL | groupby, pivot-table, derived-columns |
| [Sentiment Distribution Analysis](https://dataforge-beta.vercel.app/exercises/sentiment-distribution) | intermediate | Sentiment140 | Python | nlp, distribution, value-counts |
| [Energy Consumption Time Series Resampling](https://dataforge-beta.vercel.app/exercises/energy-time-series-resampling) | intermediate | Hourly Electricity Demand (Brazil) | Python | time-series, resampling, aggregation |
| [Wine Quality GroupBy Analysis](https://dataforge-beta.vercel.app/exercises/wine-quality-groupby) | intermediate | Wine Quality | Python + SQL | groupby, aggregation, eda |
| [Penguins: Missing Data and Simpson's Paradox](https://dataforge-beta.vercel.app/exercises/penguins-missing-data) | intermediate | Palmer Penguins | Python + SQL | missing-data, groupby, correlation |
| [Cars: Cleaning a Messy Numeric Column](https://dataforge-beta.vercel.app/exercises/cars-cleaning-mpg) | intermediate | Auto MPG | Python + SQL | data-cleaning, imputation, groupby |
| [Telco Churn: Fixing Types and Segmenting Customers](https://dataforge-beta.vercel.app/exercises/telco-churn-segments) | intermediate | Telco Customer Churn | Python + SQL | data-cleaning, binning, business-analysis |
| [House Price Outlier Detection](https://dataforge-beta.vercel.app/exercises/house-price-outliers) | advanced | House Prices (Ames, Kaggle split) | Python | outliers, statistics, cleaning |

Every exercise has hints and per-task checks; the reference solutions live in [`scripts/solutions/`](./scripts/solutions) (try first!).

---

## Stack

- **Next.js 16** (App Router, TypeScript strict)
- **shadcn/ui** with a custom black-and-white theme
- **Tailwind CSS v4**
- **Monaco Editor** for code editing
- **Pyodide** (Python + pandas compiled to WebAssembly) in a Web Worker; SQL runs on SQLite inside the same worker
- **Zod** for runtime validation of all external data
- **HuggingFace Datasets API** for dataset preview rows and the Parquet files the code runs on
- **Vitest** (unit) and **Playwright** (end-to-end) in CI, plus `scripts/verify-checks.py` against the real data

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
| v0.3 | Dataset inspector, hints ✅, automatic grading ✅, saved code and progress ✅, export |
| v0.4 | Community contributions, i18n, AI feedback |
| v1.0 | Optional backend, self-hosted, multi-tenant |

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md).
