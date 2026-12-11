---
"@zag-js/presence": patch
---

- Fix content staying mounted when its exit animation never fires `animationend`, or visible when the animation is
  removed before it starts.

- Fix closing during the enter animation skipping the exit animation in Chromium and Firefox.

- Fix `onEnterComplete` not firing when the enter animation is cancelled.

- Fix content unmounting after the shortest of several exit animations instead of the longest.
