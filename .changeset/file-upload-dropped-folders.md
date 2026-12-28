---
"@zag-js/utils": patch
"@zag-js/file-upload": patch
---

- Fix dropping a folder losing the files in its subfolders.

- Fix a file or folder that can't be read stopping the whole drop. The other files are now added and the dropzone leaves
  the dragging state.
