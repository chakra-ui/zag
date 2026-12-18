---
"@zag-js/focus-visible": patch
---

- Fix `trackInteractionModality` not notifying subscribers when pointer movement switches the modality.
- Fix focus rings disappearing when the pointer moves after keyboard interaction.
- Fix a virtual click changing the modality without notifying subscribers.
- Add support for `focus({ focusVisible })` to force focus rings on or off for programmatic focus.
- Fix a lone Alt, AltGraph or CapsLock press turning on focus rings.
- Fix focus rings not showing when an accesskey moves focus.
