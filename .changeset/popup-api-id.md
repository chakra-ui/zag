---
"@zag-js/color-picker": patch
"@zag-js/date-picker": patch
"@zag-js/dialog": patch
"@zag-js/drawer": patch
"@zag-js/menu": patch
"@zag-js/popover": patch
---

Add `id` to the dialog, drawer, popover, menu, date picker and color picker apis: the machine's id. A framework can pass
it as `parentId` to popups rendered inside, so closing the outer popup closes them even when a portal hides the owner.
