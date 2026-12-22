---
"@zag-js/toast": patch
---

- Omit `--first-height` until the first toast height is measured so overlapping sibling toasts do not briefly render clamped to `min-height`.
