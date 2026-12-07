---
"@zag-js/toast": minor
---

- Announce toasts through shared live regions: errors assertively, others politely, a burst as one announcement, and an
  update only when its text changes. The group no longer has `aria-live`, and each toast is a `group` instead of a
  `status`.

- Pass the click event to `action.onClick`; call `event.preventDefault()` to keep the toast open.

  ```ts
  const id = toaster.create({
    title: "Message archived",
    action: {
      label: "Undo",
      onClick(event) {
        event.preventDefault() // stays open while the request runs
        undoArchive().then(() => toaster.dismiss(id))
      },
    },
  })
  ```

- Dismiss a toast with a quick flick, even a short one: it must travel more than 8px at 0.3 px/ms or faster.

- Keep toasts usable while a modal makes the rest of the page inert.

- Let the hotkey move focus to the toasts while a modal dialog is open, and Tab through them from there.

- Fix the expanded stack collapsing when the pointer moves while the remaining toasts slide into a dismissed toast's
  place. Leaving the stack while it moves now collapses it once the toasts settle.

- Fix the remaining toasts waiting for a dismissed toast to unmount before closing the gap. They now move as soon as it
  starts dismissing, while it exits from where it was.

- Fix a gap left in the stack when a toast is removed with `store.remove()`.
- Type `toaster.success`, `error`, `warning`, `info` and `loading` as returning the toast id, which they already did.
