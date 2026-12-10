---
"@zag-js/preact": patch
---

- Fix the file upload's `directory` prop not turning on folder picking.
- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.
