---
"@zag-js/presence": patch
---

- Fix content staying mounted when its exit animation never fires `animationend`.

- Fix closing during the enter animation skipping the exit animation in Chromium and Firefox.

- Fix content staying visible when its exit animation is removed before it starts, such as when a navigation menu
  switches twice quickly.

- Fix `onEnterComplete` not firing when the enter animation is cancelled.

- Fix content unmounting after the shortest of several exit animations instead of the longest.
