---
"@zag-js/drawer": patch
---

Read `swipeDirection` dynamically during active pointer and touch tracking so changing `swipeDirection` while the
drawer is open updates drag direction immediately instead of keeping the direction captured when it opened.
