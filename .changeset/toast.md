---
"@zag-js/toast": patch
---

- Fix toasts staying paused while focus is in an iframe on the page.
- Fix toasts not pausing when the user leaves the page from inside an iframe on it.
- Restore focus to the previously focused control when a pointer dismisses the focused toast.
