---
"@zag-js/svelte": patch
---

- Fix the `flush_sync_ignored` warning in Svelte 5.61.1+ when a machine flushes from an effect, for example when an
  accordion or collapsible renders open.
