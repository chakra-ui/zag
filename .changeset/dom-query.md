---
"@zag-js/dom-query": patch
---

- Change `getScrollParent` to return the nearest ancestor the user can scroll right now: overflow `auto`, `scroll` or
  `overlay` with content that overflows it. Add `axis` and `stop` options.
- Remove `getNearestScrollableAncestor`; use `getScrollParent`.
- Fix `trackInteractionModality` not notifying subscribers when pointer movement switches the modality.
- Fix focus rings disappearing when the pointer moves after keyboard interaction.
- Fix a virtual click changing the modality without notifying subscribers.
- Add support for `focus({ focusVisible })` to force focus rings on or off for programmatic focus.
- Fix a lone Alt, AltGraph or CapsLock press turning on focus rings.
- Fix focus rings not showing when an accesskey moves focus.
- Fix content marked `aria-live="off"` staying interactive outside an open modal.
- Add `trackPageFocus`, which reports the user leaving and coming back to the page, across its same-origin frames.
- Add `isElementHidden`, which checks whether the page hides an element with `hidden`, `display: none`,
  `visibility: hidden` or `inert`.
- Add `closeWatcher` to dismissable layers and `trackPopup`, so Android's Back closes the topmost layer with reason
  `close-watcher`. `dismissable: false` turns it off; a `dismissable` function can refuse it once the user has
  interacted with the page.
- Add `trackFocusRecovery`, which returns focus to a popup when the element focused inside it is removed, hidden,
  disabled or made inert. `trackPopup` turns it on, with a `getFocusFallbackEls` option for where focus goes.
