---
"@zag-js/dom-query": patch
---

- Fix `autoResizeInput` keeping its old width when the value is set from code, the form resets or a web font loads.
- Make `autoResizeInput` fit the placeholder while the input is empty, including its `::placeholder` font.
- Fix `autoResizeInput` cutting off text with `word-spacing` or `font-variation-settings`.
- Fix `autoResizeInput` copying a password into the page as hidden text. It now measures dots.
