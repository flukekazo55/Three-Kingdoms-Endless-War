# 0007: Plain IndexedDB behind StorageProvider, no library

**Status:** Accepted (2026-12-09)

## Context

Local save needs async key-value storage that survives reloads, works in a Capacitor WebView, and can
later be swapped for cloud save.

## Decision

`StorageProvider { get, set }` with a roughly 30-line `IndexedDBStorage` (a single `kv` object store) and
a `MemoryStorage` fallback when IndexedDB is unavailable. Stored data is validated by `normalizeSave()` in `game-core`.

## Consequences

No dependency (`idb` or `idb-keyval` would add little for one store). Cloud save in Phase 3 is another
`StorageProvider`, and sync/conflict policy lives there.
