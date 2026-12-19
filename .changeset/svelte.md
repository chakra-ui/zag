---
"@zag-js/svelte": patch
---

- Fix the `flush_sync_ignored` warning in Svelte 5.61.1+ when a machine flushes from an effect.

- Fix the same warning when a machine updates a synced value from an effect.
