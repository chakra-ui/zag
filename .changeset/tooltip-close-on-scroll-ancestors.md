---
"@zag-js/tooltip": patch
---

Fix `closeOnScroll` closing the tooltip when any element on the page scrolls. It now closes only when one of the
trigger's scroll containers scrolls.
