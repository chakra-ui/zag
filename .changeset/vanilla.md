---
"@zag-js/vanilla": patch
---

- Resolve props once until the props object changes, instead of on every `prop()` read. Props with getters still resolve
  on each read.

- Fix events sent before `start()` being dropped. They now run once the machine starts, so an input focused during the
  first render enters its focused state.
