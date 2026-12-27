---
"@zag-js/svelte": patch
---

- Fix the `flush_sync_ignored` warning in Svelte 5.61.1+ when a machine flushes from an effect, for example when an
  accordion or collapsible renders open.
- Fix the same warning when a machine updates a synced value from an effect, as toast, tour and image cropper do.
- Fix a machine skipping a transition when two events are sent in the same task.
