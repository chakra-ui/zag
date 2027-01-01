---
"@zag-js/async-list": patch
---

- Fix sorting being ignored while the list loads. The last sort now wins.

- Keep items sorted by the local `sort` function after every load, including the first one with `initialSortDescriptor`.

- Fix `loadMore` doing nothing after a local sort.

- Go back to the previous sort when a sort fails or is aborted, so it matches the items.

- Fix `loadMore` starting from an old page after a failed or aborted reload.

- Fix the list staying in the loading state when the `sort` function throws.
