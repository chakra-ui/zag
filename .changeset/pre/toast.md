---
"@zag-js/toast": patch
---

- Restore focus to the previous control when a pointer dismisses the focused toast.

- Fix toasts staying paused while focus is in an iframe on the page.

- Fix toasts not pausing when the user leaves the page from inside an iframe on it.

- Fix the middle of several overlapping toasts created together briefly rendering too short.
