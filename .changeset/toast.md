---
"@zag-js/toast": minor
---

- **Breaking:** Replace `src` in `onStatusChange` details with `reason`: `timeout`, `close-trigger`, `escape-key`,
  `swipe`, `action` or `script`.

- Add `announce` to set how urgently screen readers read a toast, `polite` or `assertive`.

- Pass the click event to `action.onClick`; call `event.preventDefault()` to keep the toast open.

- Announce toasts through shared live regions: errors assertively, others politely, a burst or quick updates as one
  announcement with the rendered text. The group no longer has `aria-live`, and each toast is a `group` instead of a
  `status`.

- Dismiss a toast with a quick flick: more than 8px at 0.3 px/ms or faster.

- Stop `Escape` and swipe from closing a toast with `closable: false`. Its duration and `dismiss()` still close it.

- Pause toasts while the window loses focus under `pauseOnPageIdle`, not just while the page is hidden.

- Keep toasts usable while a modal makes the page inert, and let the hotkey move focus to them and Tab through them.

- Move focus with the hotkey only to a group that has toasts.

- Type `toaster.success`, `error`, `warning`, `info` and `loading` as returning the toast id.

- Fix the expanded stack collapsing when the pointer moves while the remaining toasts slide into a dismissed toast's
  place.

- Fix the remaining toasts waiting for a dismissed toast to unmount before closing the gap.

- Fix a gap left in the stack when a toast is removed with `store.remove()`.

- Fix a stacked group collapsing when you close a toast while hovering it, with several groups of the same placement.
  The group's `id` now includes the group's own id; select it with `[data-toast-group]`.
