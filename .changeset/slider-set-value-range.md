---
"@zag-js/slider": patch
---

- Fix `api.setValue` limiting each thumb by the old position of its neighbours, so `[20, 40]` set to `[60, 80]` ended up
  as `[40, 80]`.

- Fix `api.setValue` throwing when given more values than there are thumbs.
