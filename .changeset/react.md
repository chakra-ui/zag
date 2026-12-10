---
"@zag-js/react": patch
---

- Fix machines not picking up prop changes made inside a hidden `<Activity>` before its first reveal.

- Fix Strict Mode starting a machine's effects twice in development, which left two copies of listeners like a file
  upload's page drop handling running at once.

- Fix events sent before the machine starts being dropped. They now run once it starts, so an input mounted with
  `autoFocus` enters its focused state and handles typing.
- Register each machine while it runs, so `subscribeMachines` from `@zag-js/core` hears it and its changes.
