---
"@zag-js/color-picker": patch
---

- Fix the color picker popup having no accessible name. It is now named by the label when the label is rendered.
- Fix the trigger losing its own name ("current color is …") when a label is rendered. It is now named by the label and its own text.
