---
"@zag-js/async-list": patch
---

- Keep items sorted by the local `sort` function after every load, including the first one with `initialSorting`.

- Fix sorting being ignored while the list loads. The last sort now wins.

- Fix a failed or aborted sort not going back to the previous one, and a `sort` function that throws leaving the list
  loading.

- Fix `loadMore` doing nothing after a local sort, and starting from an old page after a failed or aborted reload.
