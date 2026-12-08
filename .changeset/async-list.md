---
"@zag-js/async-list": patch
---

- Fix `isLoading` being `false` on the first render with `autoReload`, before the first load starts.
- Fix `hasMore` being `false` during a first load or reload, which showed a "nothing more to load" state before any page
  arrived.
