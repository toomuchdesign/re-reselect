---
're-reselect': minor
---

Per-key selectors now memoize their arguments with reselect's `lruMemoize` instead of `weakMapMemoize`, which makes calls faster when the state changes between them. Each per-key selector now keeps its last arguments, `state` included, until it's called again or removed from the cache, and calls that return the same cache key with different arguments rerun the input selectors. Pass `argsMemoize: weakMapMemoize` in reselect's options to restore the previous behaviour. A custom `selectorCreator` is not affected.
