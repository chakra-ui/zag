---
"@zag-js/toast": patch
---

- Fix the expanded stack collapsing when the pointer moves while the remaining toasts slide into a dismissed toast's
  place. Leaving the stack while it moves now collapses it once the toasts settle.
- Fix the remaining toasts waiting for a dismissed toast to unmount before closing the gap. They now move as soon as it
  starts dismissing, while it exits from where it was.
- Fix a gap left in the stack when a toast is removed with `store.remove()`.
