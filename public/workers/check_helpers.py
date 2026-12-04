"""Helpers for exercise checks (the `check` snippets in data/exercises/*.json).

A check runs after the learner's code, in the same namespace, and fails by raising
AssertionError with a message written for the learner. Checks accept reasonable variations:
a Series or a one-column DataFrame, rates as fractions or percentages, index labels as
numbers or strings. Loaded by public/workers/python-runner.js and scripts/verify-checks.py.
"""
import pandas as pd


def series(value, name="value"):
    """The value as a Series: accepts a Series, a dict or a DataFrame with one numeric column."""
    if isinstance(value, pd.Series):
        return value
    if isinstance(value, dict):
        return pd.Series(value)
    if isinstance(value, pd.DataFrame):
        if value.shape[1] == 1:
            return value.iloc[:, 0]
        numeric = value.select_dtypes("number")
        if numeric.shape[1] == 1:
            return numeric.iloc[:, 0]
        raise AssertionError(
            f"`{name}` should be a Series (or a one-column DataFrame); it has columns {list(value.columns)}"
        )
    raise AssertionError(f"`{name}` should be a pandas Series, not {type(value).__name__}")


def at(values, key, name="value"):
    """values[key], trying the label as given, as a string and as an int."""
    candidates = [key, str(key)]
    try:
        candidates.append(int(key))
    except (TypeError, ValueError):
        pass
    for candidate in candidates:
        if candidate in values.index:
            return values[candidate]
    shown = ", ".join(repr(k) for k in list(values.index)[:8])
    raise AssertionError(f"`{name}` has no entry for {key!r} (its index has {shown})")


def near(actual, expected, tolerance, label):
    """Fail unless actual is within tolerance of expected."""
    try:
        number = float(actual)
    except (TypeError, ValueError):
        raise AssertionError(f"{label}: expected a number, got {actual!r}") from None
    if abs(number - expected) > tolerance:
        raise AssertionError(f"{label}: got {number:.4g}, expected about {expected:.4g}")


def rate(actual, expected, label, tolerance=0.005):
    """Like near() for a rate in [0, 1], also accepting it as a percentage (0-100)."""
    try:
        number = float(actual)
    except (TypeError, ValueError):
        raise AssertionError(f"{label}: expected a number, got {actual!r}") from None
    if number > 1.0001:
        number /= 100
    near(number, expected, tolerance, label)


def count(value):
    """How many rows something selects: a boolean mask counts its True values."""
    if isinstance(value, pd.Series) and value.dtype == bool:
        return int(value.sum())
    return len(value)


def labels(value):
    """The labels named by a list, an Index, or a Series/DataFrame index."""
    if isinstance(value, (pd.Series, pd.DataFrame)):
        return set(map(str, value.index))
    return set(map(str, value))


def run_checks(checks, scope):
    """Run each check against the learner's namespace.

    Returns [{"id", "status", "message"}] with status "pass", "fail" (wrong answer, with the
    reason) or "todo" (a variable the check needs is not defined yet).
    """
    helpers = {
        "pd": pd, "series": series, "at": at, "near": near, "rate": rate,
        "count": count, "labels": labels,
    }
    results = []
    for check in checks:
        namespace = {**scope, **helpers}
        try:
            exec(compile(check["code"], f"<check {check['id']}>", "exec"), namespace)
            results.append({"id": check["id"], "status": "pass", "message": None})
        except NameError as error:
            missing = getattr(error, "name", None) or str(error)
            results.append({"id": check["id"], "status": "todo", "message": f"Define `{missing}` to check this task"})
        except AssertionError as error:
            results.append({"id": check["id"], "status": "fail", "message": str(error) or "Not quite yet"})
        except Exception as error:  # a wrong type or shape in the answer, e.g. a KeyError
            results.append({"id": check["id"], "status": "fail", "message": f"{type(error).__name__}: {error}"})
    return results
