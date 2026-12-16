---
"@zag-js/cascade-select": patch
"@zag-js/pin-input": patch
"@zag-js/select": patch
---

- **Select, Cascade Select**: Ignore the clear trigger when `readOnly` is set. It erased the selected value
- **Pin Input**: Ignore Backspace, Delete and paste when `readOnly` is set. They changed the value
