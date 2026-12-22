# Deferred work

Rules for work a machine or utility defers to a later frame (`raf`, `AnimationFrame`, `nextTick`, `setTimeout`). Read
this before adding a deferred focus, write or listener.

## Why it matters

A frame normally runs within ~16ms, but it can run much later: slow devices, rendering stalls, background or throttled
iframes, password managers, automation. User input keeps arriving in the meantime. Deferred work that assumes nothing
happened in between overwrites what the user just did, or misses it.

To test a deferred path, make frames late, not the page busy. Blocking the main thread delays input and frames alike, so
the race never shows:

```js
const raf = window.requestAnimationFrame.bind(window)
window.requestAnimationFrame = (cb) => setTimeout(() => raf(cb), 100)
window.cancelAnimationFrame = (id) => clearTimeout(id)
```

## The rules

### 1. Don't wait a frame you don't need

A frame is there so the framework can render the element first. If the element is already there, act now and keep the
frame only as a fallback.

Example: [date-input](../packages/machines/date-input/src/date-input.machine.ts) moves focus to the next segment right
away while focus is in the field, so the next key or Tab starts from it. It waits a frame when focus is elsewhere or the
next segment hasn't rendered yet.

### 2. If you wait, check before you write

Read what you're about to overwrite when you request the frame; in the frame, skip if the user changed it since. A newer
user action wins.

- **Focus**: read the active element at request time; in the frame, return if it changed and is outside the component's
  containers:

  ```ts
  const focusedEl = scope.getActiveElement()
  refs.get("focusFrame").request(() => {
    const activeEl = scope.getActiveElement()
    if (activeEl !== focusedEl && isFocusOutside(activeEl, [dom.getRootEl(scope)])) return
    // focus
  })
  ```

- **Values, caret, highlight**: the same idea. Skip if the input value, selection or highlighted value changed since the
  request.

Keep each frame in an `AnimationFrame` ref, cancelled on the machine's top-level `exit`, so a newer request replaces an
older one and nothing runs after the machine stops.

Not guarded on purpose: initial focus into a popup as it opens. Other components move focus at the same moment (e.g. a
menu item that opens a popover), and the popup must win.

### 3. Don't listen late

Listen as soon as the committed element exists; defer the check, not the listener. A getter may still return a node the
framework replaces on commit, so a deferred getter is resolved a frame later.
[Interact-outside](../packages/utilities/dom-query/src/interact-outside/index.ts) attaches its listeners when the node
resolves and reads each event's target and composed path during dispatch, then runs the outside check at its usual time.
Opening is handled by rules, not by a late start:

- **The opening press** happened before tracking started: presses with an earlier `timeStamp` are skipped.
- **Focus while opening** (the first frame) counts only if a Tab (or Shift+Tab) still held down, and not prevented,
  moved it. Focus moved by code while opening (a menu returning focus to its trigger, a popup's initial focus) is part
  of opening.
- **A touch** counts on its own click; a `pointercancel` or a newer press before it means it never got one.

The key listeners for the Tab rule live only for that first frame, and go through `addGlobalEvent`, so every layer
opening at once shares one native listener on the document. Teardown removes the listeners and cancels queued checks.

## Where frames are used

| Purpose                                      | Late-frame risk                                        |
| -------------------------------------------- | ------------------------------------------------------ |
| Focus moves                                  | Takes focus back from where the user moved it (rule 2) |
| Writes to user-editable state (value, caret) | Overwrites newer input (rule 2)                        |
| Starting listeners                           | Misses input (rule 3)                                  |
| Recording state (return-focus element)       | None found                                             |
| Layout, measurement, animation               | Visual delay only                                      |
