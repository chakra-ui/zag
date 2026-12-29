---
"@zag-js/combobox": patch
"@zag-js/autocomplete": patch
---

- Keep the text being composed with an input method, such as Japanese or Chinese, when the component re-renders. In Vue
  and Solid, the first character disappeared as the list opened.
