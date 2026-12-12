---
"@zag-js/menu": patch
---

Fix a context menu closing right after it opens when another menu was open. Its layer was nested under that menu and
dismissed with it, because the menu didn't tell the layer which element opened it.
