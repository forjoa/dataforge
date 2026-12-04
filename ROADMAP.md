# ROADMAP — DataForge

DataForge is an open source platform for exploring datasets and solving data exercises in an integrated code playground. No backend, no auth, no database in early phases — just a fast, beautiful, client-side experience.

---

## v0.1 — MVP: The Core Loop

**Why this phase exists**: Before anything else, we need to validate the core user journey: discover an exercise, understand the dataset, write some code. Everything else is secondary until this loop works smoothly.

**What it includes**:
- Static exercise list with filters
- Individual playground with Monaco editor, exercise statement, and dataset preview
- 6 real exercises across Python and SQL
- B&W design system with Bebas Neue + Geist Mono

**Success criteria**:
- A user can open the app cold and start working on an exercise in under 30 seconds
- Zero TypeScript errors
- Zero console warnings in production build
- Shareable playground URLs

---

## v0.2 — Execution: Make the Code Run

**Why this phase exists**: A code editor without execution is a glorified text field. v0.2 adds in-browser execution via Pyodide (Python) and sql.js (SQL), turning DataForge from a reference tool into an interactive learning environment.

**What it includes**:
- Python execution via Pyodide (WebAssembly) — ✅ shipped in 0.2.0
- SQL execution — ✅ shipped in 0.8.0 with SQLite inside the Pyodide worker instead of sql.js (one runtime, the dataset is already loaded)
- Output panel with stdout, errors, and basic DataFrame rendering — ✅ text rendering shipped in 0.2.0
- Local progress persistence via localStorage — ✅ code saved per exercise in 0.3.0
- Advanced filters and full-text search

**Success criteria**:
- User can run a Python pandas script against the Titanic dataset in-browser
- User can run SQL queries against the NYC taxi dataset in-browser
- Progress survives a page refresh

---

## v0.3 — Depth: Richer Exercises and Dataset Exploration

**Why this phase exists**: Once execution works, users will want more exercises and deeper dataset exploration. v0.3 makes DataForge a serious learning resource, not just a toy.

**What it includes**:
- Exercise collections (EDA, data cleaning, ML basics, etc.)
- Progressive hint system
- Dataset inspector with column stats, null counts, and distributions
- Export solutions as .py, .ipynb, or .sql
- Kaggle API integration (user-provided key)

**Success criteria**:
- At least 30 exercises across 3 collections
- Dataset inspector works on any loaded dataset
- Export round-trips: exported .ipynb opens correctly in Jupyter

---

## v0.4 — Community: Open Contributions

**Why this phase exists**: The platform's long-term value is a community-curated library of exercises. v0.4 builds the infrastructure for contributors to add exercises via PR.

**What it includes**:
- Documented JSON exercise format
- CLI tool for local exercise development and testing
- Community tag system
- i18n (English + Spanish)
- AI-powered exercise generation and solution feedback

**Success criteria**:
- An external contributor can add a new exercise with zero communication with maintainers
- AI feedback is useful without revealing solutions

---

## v1.0 — Platform: Self-Hosted and Multi-Tenant

**Why this phase exists**: DataForge should be deployable by bootcamps and universities as a private instance with user accounts, progress tracking, and custom exercise sets.

**What it includes**:
- Optional backend (opt-in auth, cloud progress, leaderboard)
- Public API for consuming exercises
- R support via WebR
- Docker image for offline/self-hosted deployment
- Dataset upload (CSV, Parquet, JSON)
- Multi-tenant for private instances

**Success criteria**:
- A bootcamp can deploy a private DataForge instance with a custom exercise set in under 1 hour
- Public API is stable enough for third-party integrations
