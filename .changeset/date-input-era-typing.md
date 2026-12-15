---
"@zag-js/date-input": patch
---

Fix typing in the era segment only ever matching the era already shown. Typing "a" on a BC date now switches it to AD,
and typing the first letter of another Japanese era switches to that era. Era names are now read in the input's
`timeZone`, so on January 1 a host west of that zone no longer reads AD as BC.
