# Contributing to DataForge

Thank you for contributing! This guide explains how to add exercises, support new dataset sources, and follow our code conventions.

---

## Adding a New Exercise

Exercises live in `data/exercises/`. Each exercise is a JSON file.

### 1. Pick a dataset that runs in the browser

The code runs on the dataset's **Parquet export** on Hugging Face, so check that it exists and is not gated:

```bash
curl -s "https://datasets-server.huggingface.co/parquet?dataset=org/dataset-name"
```

Datasets up to ~40 MB load whole. For bigger ones set `"sampleRows"` in the dataset block: the app then loads a random stratified sample of that many rows, so checks for that exercise must tolerate sampling noise (compare rates with a sensible tolerance, not exact counts).

### 2. Create the exercise file

Create `data/exercises/your-exercise-id.json`:

```json
{
  "id": "your-exercise-id",
  "title": "Your Exercise Title",
  "slug": "your-exercise-id",
  "description": "One sentence description of what the user will learn.",
  "difficulty": "beginner",
  "tags": ["pandas", "eda", "filtering"],
  "languages": ["python", "sql"],
  "dataset": {
    "id": "dataset-id",
    "name": "Dataset Name",
    "source": "huggingface",
    "sourceId": "org/dataset-name",
    "description": "Brief description of the dataset.",
    "rows": 891,
    "columns": 12,
    "size": "60 KB",
    "tags": ["tabular", "classification"],
    "license": "CC0",
    "url": "https://huggingface.co/datasets/org/dataset-name"
  },
  "statement": "## Your Exercise\n\nContext...\n\n### Tasks\n\n1. **Name**: What to compute, and the variable to store it in (`survival_by_class`).",
  "starterCode": {
    "python": "import pandas as pd\n\n# Dataset pre-loaded as `df`\n\n# Task 1: ...\n# survival_by_class = ...\n",
    "sql": "-- The dataset is the table `df` (SQLite)\n\n-- Task 1: ...\n"
  },
  "hints": ["First hint — vague", "Second hint — more specific", "Third hint — almost the answer"],
  "tests": [
    {
      "id": "task-1",
      "task": "Task 1",
      "description": "What the check verifies.",
      "expectedOutput": "What a correct answer prints, plus one line of interpretation.",
      "check": "s = series(survival_by_class, 'survival_by_class')\nrate(at(s, 1, 'survival_by_class'), 0.6296, 'Survival rate in first class')"
    }
  ],
  "createdAt": "2026-04-20T00:00:00.000Z",
  "updatedAt": "2026-04-20T00:00:00.000Z"
}
```

- `df` is already loaded: starter code must **not** read files. Tell the learner which variable each task should define.
- Each `check` is Python that runs after the learner's code, with their variables in scope. Use the helpers in [`public/workers/check_helpers.py`](./public/workers/check_helpers.py): `near(actual, expected, tolerance, label)`, `rate(...)` (accepts 0.27 or 27), `series(value)`, `at(series, key)`, `count(mask_or_frame)` and `labels(...)`; a plain `assert cond, "message"` works too. An undefined variable shows as *To do*, a failed check as *Not yet* with your message.
- Checks only grade Python runs; SQL runs show their result tables.

### 3. Register the exercise

Add the summary to `data/exercises/index.json`:

```json
{
  "id": "your-exercise-id",
  "title": "Your Exercise Title",
  "slug": "your-exercise-id",
  "description": "One sentence description.",
  "difficulty": "beginner",
  "tags": ["pandas", "eda"],
  "languages": ["python", "sql"],
  "datasetId": "dataset-id",
  "datasetName": "Dataset Name",
  "datasetSource": "huggingface",
  "createdAt": "2026-04-20T00:00:00.000Z",
  "updatedAt": "2026-04-20T00:00:00.000Z"
}
```

Then import the JSON in `lib/exercises.ts` and add it to `EXERCISE_MAP` (the playground page loads exercises from there).

### 4. Add a reference solution and verify the checks

Write `scripts/solutions/your-exercise-id.py` (and `.sql` if the exercise offers SQL), then run the checks against the real data:

```bash
pip install pandas pyarrow
python scripts/verify-checks.py
```

It downloads each dataset once and fails unless your solution passes every check, the starter code passes none, and the SQL solution runs. Compute the expected numbers from the real data (never by hand) and keep tolerances tight enough to tell a right method from a near miss.

### 5. Try it in the browser

```bash
npm run dev
```

Open `/exercises/your-exercise-id`, paste your solution, press **Run ▶** and check that every task shows *Pass*.

---

## Adding a New Dataset Source

Dataset sources are integrated in `lib/datasets.ts`.

1. Add the new source to the `DatasetSource` type in `lib/types.ts`
2. Add a fetch function in `lib/datasets.ts` that returns `DatasetRow[]`
3. Add the source to the `fetchDatasetRows` switch statement
4. Add a Zod schema for the API response in `lib/datasets.ts`

---

## Code Conventions

- **TypeScript strict mode** — zero `any`, zero non-null assertions without comments
- **No inline fetch** — all data fetching through hooks in `/hooks`
- **Component size** — if a component exceeds ~150 lines, split it
- **Naming** — descriptive over short: `useExerciseFilters` not `useFilters`
- **Every async component** needs loading, error, and empty states

## Typography Rules (non-negotiable)

- `font-display` (Bebas Neue) → only for h1, h2, and hero/section titles
- `font-mono` (Geist Mono) → everything else
- No color outside of black/white zinc scale
- No border-radius above 4px

---

## Pull Request Process

1. Fork the repository
2. Create a branch: `git checkout -b feat/your-exercise-name`
3. Add your exercise files
4. Run `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build` (and `python scripts/verify-checks.py` if you touched exercises)
5. Open a PR with a brief description of the exercise and what it teaches

For bug fixes or feature contributions, open an issue first to discuss.
