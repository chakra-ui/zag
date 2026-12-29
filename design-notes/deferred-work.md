# Deferred work

Rules for work a machine or utility defers to a later frame (`raf`, `AnimationFrame`, `nextTick`, `setTimeout`). Read
this before adding a deferred focus, write or listener.

## Why it matters

A frame normally runs within ~16ms, but it can run much later: slow devices, rendering stalls, background or throttled
iframes, password managers, automation. User input keeps arriving in the meantime. Deferred work that assumes nothing
happened in between overwrites what the user just did, or misses it.

## Always ask: what if this frame is held?

For every frame you add or change, picture it running 300ms late and answer these before you call it done:

- What can the user do in that time (type, focus, press, drag, scroll), and does the callback undo it?
- Can the state that asked for it have been left, or entered again?
- Does the user's next action depend on it, like a key that needs the focus it moves?

Then add an e2e test that acts inside the wait, with `delayFrames` from `e2e/_utils.ts`:

```ts
test("late frames: keys typed right after refused text are kept", async ({ page }) => {
  await delayFrames(page, 300)

  await I.focusInput()
  await I.type("ab1c")

  await I.seeInputValue("abc")
})
```

Make frames late, not the page busy: blocking the main thread delays input and frames alike, so the race never shows. If
a test only passes when you slow the typing down, that's the bug, not a flaky test.

## The rules

### 1. Don't wait a frame you don't need

A frame is there so the framework can render the element first. If the element is already there, act now and keep the
frame only as a fallback.

Example: [date-input](../packages/machines/date-input/src/date-input.machine.ts) moves focus to the next segment right
away while focus is in the field, so the next key or Tab starts from it. It waits a frame when focus is elsewhere or the
next segment hasn't rendered yet.

To read what a controlled prop's owner answered after typing, use `queueMicrotask`. The framework has applied the answer
by then, and no key can land in between. [tags-input](../packages/machines/tags-input/src/tags-input.machine.ts) puts
refused text back this way. Outside discrete events (scroll, timers) frameworks can render later, so keep the frame
there and follow rule 2.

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

Cancel it as well when the user starts something new. [Carousel](../packages/machines/carousel/src/carousel.machine.ts)
cancels a pending scroll on entering `dragging` or `userScroll`, and
[date-input](../packages/machines/date-input/src/date-input.machine.ts) cancels a pending restore on entering `focused`.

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
