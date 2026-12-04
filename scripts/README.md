# scripts

- `solutions/<slug>.py` — reference solutions, one per exercise. Not shipped to the browser; they exist so the checks can be tested.
- `verify-checks.py` — runs every exercise's reference solution against the real dataset and asserts that all its task checks pass, and that the starter code passes none. Run it after adding or editing an exercise:

  ```bash
  pip install pandas pyarrow
  python scripts/verify-checks.py   # downloads the datasets to .cache/datasets on first use
  ```

## Writing a check

Each entry in an exercise's `tests` may have a `check`: Python that runs after the learner's code, in the same namespace. Raise `AssertionError` with a message for the learner when the answer is wrong; referencing a variable they have not defined yet marks the task as "to do". Helpers from `public/workers/check_helpers.py` are available: `series`, `at`, `near`, `rate` (fraction or percentage), `count`, `labels`. Be lenient about form (Series vs one-column DataFrame, percentages vs fractions) and strict about the numbers.
