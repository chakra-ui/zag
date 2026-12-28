---
"@zag-js/file-utils": patch
"@zag-js/file-upload": patch
---

Fix dropping a file or folder that can't be read. The dropzone stayed in the dragging state and the other files were
lost.
