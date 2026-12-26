---
"@zag-js/presence": patch
---

- Fix `immediate` having no effect. A part with no exit animation now hides in the same frame its presence ends, so tabs
  no longer show the old and new panel together for a frame.
