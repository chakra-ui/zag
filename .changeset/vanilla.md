---
"@zag-js/vanilla": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Resolve props once until the props object changes, instead of on every `prop()` read. Getters still resolve each read.

- Fix events sent before `start()` being dropped. They now run once the machine starts.
