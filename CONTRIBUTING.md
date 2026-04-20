# Contributing to DataForge

Thank you for contributing! This guide explains how to add exercises, support new dataset sources, and follow our code conventions.

---

## Adding a New Exercise

Exercises live in `data/exercises/`. Each exercise is a JSON file.

### 1. Create the exercise file

Create `data/exercises/your-exercise-id.json`:

```json
{
  "id": "your-exercise-id",
  "title": "Your Exercise Title",
  "slug": "your-exercise-id",
  "description": "One sentence description of what the user will learn.",
  "difficulty": "beginner",
  "tags": ["pandas", "eda", "filtering"],
  "languages": ["python"],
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
  "statement": "## Your Exercise\n\nWrite the full exercise statement in Markdown...",
  "starterCode": {
    "python": "import pandas as pd\n\n# Load the dataset\ndf = pd.read_csv('dataset.csv')\n\n# Your code here\n"
  },
  "hints": [
    "First hint — vague",
    "Second hint — more specific",
    "Third hint — almost the answer"
  ],
  "createdAt": "2026-04-20T00:00:00.000Z",
  "updatedAt": "2026-04-20T00:00:00.000Z"
}
```

### 2. Register the exercise

Add the exercise entry to `data/exercises/index.json`:

```json
{
  "id": "your-exercise-id",
  "title": "Your Exercise Title",
  "slug": "your-exercise-id",
  "description": "One sentence description.",
  "difficulty": "beginner",
  "tags": ["pandas", "eda"],
  "languages": ["python"],
  "datasetId": "dataset-id",
  "datasetName": "Dataset Name",
  "datasetSource": "huggingface",
  "createdAt": "2026-04-20T00:00:00.000Z",
  "updatedAt": "2026-04-20T00:00:00.000Z"
}
```

### 3. Validate locally

```bash
npm run dev
```

Navigate to `/exercises/your-exercise-id` and verify the exercise loads correctly.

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
4. Run `npm run build` and verify it passes
5. Open a PR with a brief description of the exercise and what it teaches

For bug fixes or feature contributions, open an issue first to discuss.
