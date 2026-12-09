---
"@zag-js/dismissable": patch
---

Fix a layer (e.g. menu or popover) staying open when the outside press that should dismiss it opens a pointer-blocking
layer such as a modal dialog. The pointer-blocking state is now taken when the pointer goes down instead of when the
deferred outside check runs.
