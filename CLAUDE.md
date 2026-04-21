@AGENTS.md

## CHANGELOG RULE

Every time you implement a change to this project — whether a new feature, a bug fix, or a refactor — you MUST update CHANGELOG.md before considering the task done.

**How to version** (reason about this, don't just increment blindly):
- **PATCH (0.1.x)**: bug fix, style tweak, copy correction, dependency update, minor UX improvement with no new API surface
- **MINOR (0.x.0)**: new user-visible feature, new page, new component, new exercise, new data source, new hook with external impact
- **MAJOR (x.0.0)**: breaking change to exercise JSON format, removal of existing routes, architectural overhaul

**Format** — prepend a new section above the previous latest version:
```
## [X.Y.Z] — YYYY-MM-DD

### Added / Changed / Fixed / Removed
- Description of what changed and why (user impact)
```

Never leave a change undocumented. The changelog is a first-class artifact.
