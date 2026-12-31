---
"@zag-js/collection": patch
---

- Fix `TreeCollection.move` placing several nodes too far down when they move within the same parent.
- Fix `TreeCollection.move` duplicating a node when its parent is moved with it.
