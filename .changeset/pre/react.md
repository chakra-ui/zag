---
"@zag-js/react": patch
---

- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.

- Fix machines not picking up prop changes made inside a hidden `<Activity>` before its first reveal.

- Fix Strict Mode starting a machine's effects twice in development, leaving duplicate listeners running.

- Fix events sent before the machine starts being dropped. They now run once it starts.
