# Changelog

All notable changes to DataForge are documented here.
Versioning follows [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH.

- **MAJOR**: breaking changes to the exercise format, API, or core architecture
- **MINOR**: new features, new exercises, new pages, new components
- **PATCH**: bug fixes, style corrections, copy edits, dependency updates

---

## [0.9.1] — 2026-12-04

### Changed
- README: live demo link, a table of all 10 exercises (level, dataset, languages, skills), the in-browser Python/SQL runtime and the test setup in the stack, and the roadmap marked with what has shipped; removed the stale "MVP v0.1" status line
- CONTRIBUTING: the exercise guide now covers checks and their helpers, SQL starters, hints, registering in `lib/exercises.ts`, reference solutions with `scripts/verify-checks.py`, and Parquet/size limits; the old starter template read a CSV even though `df` is pre-loaded

## [0.9.0] — 2026-12-04

### Added
- Exercise **Cars: Cleaning a Messy Numeric Column** (Auto MPG, intermediate): a numeric column stored as text with `'?'` for unknowns, group-wise median imputation, decoding category codes, and the jump in fuel economy after the 1979 oil crisis
- Exercise **Telco Churn: Fixing Types and Segmenting Customers** (IBM Telco churn, intermediate): blank values hidden in a text column, churn rates by contract and by tenure band with `pd.cut`, and the monthly revenue lost
- Both have Python and SQL starters, progressive hints, and automatic checks verified against the real data with reference solutions (`scripts/solutions/`); the imputation check tells per-group filling apart from the overall median or dropping rows
- The link-preview card now says 10 exercises

## [0.8.2] — 2026-12-04

### Added
- Link previews: an Open Graph card (black on white, like the app) and per-exercise titles and descriptions when an exercise link is shared

## [0.8.1] — 2026-12-04

### Fixed
- The filters offered R, JavaScript and Expert, which match no exercise (clicking them showed an empty list); only options with exercises are shown, languages with their count
- Phones: the playground stacks the statement above the editor instead of squeezing a 40/60 split into 400 px, the output panel is shorter, and tags hide to save space
- Phones: the exercise filters wrap instead of making the whole page scroll sideways (which also cut off the navigation)

## [0.8.0] — 2026-12-04

### Added
- **SQL in the browser**: switch the editor to SQL and query the dataset as the SQLite table `df` (titanic, tips, penguins and wine have SQL starter code). Results print as tables without the pandas index (first 1,000 rows), errors say which statement failed, and every run starts from the original table (changes are rolled back)
- Reference SQL solutions, checked by `scripts/verify-checks.py`; CI now also syntax-checks the Python harness embedded in the worker

## [0.7.0] — 2026-12-04

### Added
- Progressive hints below each statement ("Show a hint" → "Next hint"): the exercises had hints in their data, but they were never shown

## [0.6.0] — 2026-12-04

### Added
- Exercise **Penguins: Missing Data and Simpson's Paradox** (intermediate): missing-value audit, crosstab, grouped means, and a bill-length/depth correlation that is negative overall (−0.235) but positive within every species
- Exercise **Restaurant Tips: Percentages and Pivot Tables** (beginner): derived columns, groupby, `pivot_table` and finding the outlier that skews a mean
- Both ship with reference solutions and task checks verified on the real data

## [0.5.1] — 2026-12-04

### Fixed
- The editor's black-and-white theme was never applied (it was passed inside `options` instead of as the `theme` prop), and its line numbers failed WCAG contrast; both fixed

## [0.5.0] — 2026-12-04

### Added
- Progress on the exercise list: each card shows how many tasks you have passed ("2/5", or "✓ Done"), kept in this browser. A task stays passed once passed, so experimenting afterwards never takes progress away; other open tabs update too

## [0.4.0] — 2026-12-04

### Added
- **Automatic grading**: after each run, every task is checked against the variables your code defined and marked Pass / Not yet (with the reason) / To do; the Verify header shows "3/5 passed". Checks accept reasonable variations (percentages or fractions, Series or one-column DataFrame)
- Reference solutions (`scripts/solutions/`) and `scripts/verify-checks.py`, which proves on the real datasets that every solution passes all its checks and the starter code passes none

### Fixed
- The Verify panel never appeared: the exercise schema dropped the `tests` field when parsing
- Iris exercise used column names that do not exist in its dataset (`sepal length (cm)`, `target`); it now uses the real ones (`SepalLengthCm` … `Species`), and the expected outputs for tasks 2 and 4 were wrong (setosa petal width is the *most* variable feature, CV 0.439)

## [0.3.0] — 2026-12-04

### Added
- Your code is saved in this browser as you type (localStorage, per exercise and language): a refresh or a closed tab no longer loses work. A "Saved locally" marker shows when edits are kept
- Reset asks before discarding saved code, and resetting to the starter code forgets the saved copy

## [0.2.1] — 2026-12-04

### Fixed
- Sentiment140 refused to run ("too large to load"): the exercise schema dropped the `sampleRows` field, so the 5,000-row sample was never used
- Samples are now stratified (one random page from each slice of the dataset): Sentiment140 is sorted by label, so random pages gave skewed 62/38 samples instead of ~50/50

## [0.2.0] — 2026-12-04

### Added
- **Run Python in the browser**: Run ▶ (or Ctrl/⌘ + Enter) executes the editor's code with Pyodide and pandas in a Web Worker, so the page never freezes and Stop always works
- The exercise dataset is pre-loaded as `df` from the Hugging Face Parquet export (downloaded once per page); very large datasets such as Sentiment140 load a random 5,000-row sample instead
- Every run gets a fresh copy of `df`, so experiments never leak into the next run
- Output panel with progress (Starting Python → Loading pandas → Running), printed output, the value of a trailing expression (like a notebook cell), and tracebacks trimmed to your own code
- Unit tests (Vitest) for the dataset download helpers and an end-to-end test (Playwright) that runs real pandas code; both run in CI

## [0.1.3] — 2026-12-04

### Fixed
- Dataset previews for five of the six exercises were failing: their Hugging Face sources were renamed, gated or relied on dataset scripts the Datasets Server no longer runs. They now point to working mirrors (Titanic, red wine quality, Kaggle Ames house prices, Sentiment140, hourly Brazilian electricity demand)
- Expected outputs recomputed against the real data: wine tasks 3–5 had wrong values, the Sentiment140 URL share was ~30% instead of ~5%, and the house-price and energy exercises now match their new datasets
- Navbar GitHub link pointed to an unrelated repository
- Accessibility: muted labels meet WCAG AA contrast; exercise card titles are h2 so heading order is valid

## [0.1.2] — 2026-12-03

### Fixed
- The exercise list renders on the first paint: `useExercises` reads the bundled index during render instead of in an effect, which also fixes the `react-hooks/set-state-in-effect` lint error
- `package-lock.json` was out of sync with `package.json` (monaco-editor), which made `npm ci` fail

### Added
- GitHub Actions CI: lint, typecheck and production build on every push and pull request

## [0.1.1] — 2026-04-20

### Added
- Solution verification panel in the playground — each exercise now exposes test cases with expected outputs, accessible via a collapsible "Verify" panel below the code editor
- `TestCase` type in `lib/types.ts` and `tests` field on the `Exercise` interface
- All 6 exercises updated with task-by-task expected outputs

---

## [0.1.0] — 2026-04-20

### Added
- Initial MVP release
- Next.js 15 + shadcn + Bebas Neue / Geist Mono design system (B&W)
- Sidebar navigation + responsive layout
- Exercise list page with filters (difficulty, language, dataset source, tags)
- `ExerciseCard` component with dataset link, difficulty badge, and tag chips
- Individual playground page: split-panel layout (statement + dataset | Monaco editor)
- Monaco Editor with custom B&W theme (`dataforge-light`)
- `DatasetPreview` — scrollable table showing first N rows from HuggingFace Datasets API
- Static exercise JSON data layer (6 exercises: Titanic, Iris, Wine Quality, House Prices, Sentiment140, Energy Time Series)
- HuggingFace Datasets API integration (client-side fetch with Zod validation)
- Shareable playground URLs via Next.js dynamic routes (`/exercises/[id]`)
- Responsive: playground collapses to tabs on mobile/tablet
