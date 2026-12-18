---
"@zag-js/solid": patch
---

- Fix events sent before the machine starts being dropped. They now run once it starts, so a Presence handing over its node from a `ref` plays its exit animation.
