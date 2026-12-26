---
"@zag-js/drawer": patch
---

- Let nested content finish scrolling before the drawer takes over a swipe in RTL and reversed layouts.

- Let the drawer take over a swipe at a fractional-pixel scroll edge, such as at 125% zoom.

- Close the drawer on Android's Back. Set `dismissable: false` to let Back navigate.

- Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.
