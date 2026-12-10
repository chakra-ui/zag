---
"@zag-js/preact": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Fix the file upload's `directory` prop not turning on folder picking.
