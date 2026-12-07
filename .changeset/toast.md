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
- Announce rich titles and descriptions by reading their rendered text. A toast updated within one announcement batch is
  read once, with its latest text.
- Stop `Escape` and swipe from closing a toast with `closable: false`, not just the close trigger. Its duration and
  `dismiss()` still close it.
- Pause toasts while the window loses focus, not just while the page is hidden, under `pauseOnPageIdle`.
- Replace the loose `src` in `onStatusChange` details with a typed `reason`: `timeout`, `close-trigger`, `escape-key`,
  `swipe`, `action` or `script`.
- Add `announce` to set how urgently screen readers read a toast, `polite` or `assertive`.
- Fix a stacked group collapsing when you close a toast while hovering it, on pages with several groups of the same
  placement. The group's `id` now includes the group's own id; select it with `[data-toast-group]`.
- Move focus with the hotkey only to a group that has toasts, so an empty group no longer takes it.
