# Android Back and the close watcher

Android's Back gesture closes the topmost popup, through the browser's `CloseWatcher`. It lives in the dismissable layer
stack, so every popup machine gets it from one place.
[Close watcher](../packages/utilities/dom-query/src/dismissable/close-watcher.ts)

## What the browser does

A close watcher hears a close request: Android's Back, or an Escape keydown no one prevented. WebKit, Firefox and
Chromium follow the HTML spec closely, and the rules below are what our tests port.

| Rule                       | Behavior                                                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Groups                     | Watchers made with no user activation between them share a group. One request closes the newest group, newest first.                  |
| Allowed groups             | Starts at 1. A user activation adds one, if a watcher was made since the last. Each request takes one back.                           |
| Cancelable `cancel`        | Only while there are fewer groups than allowed and the page has history-action activation. `preventDefault()` spends that activation. |
| Non-cancelable `cancel`    | The watcher closes regardless. `<dialog>` closes too.                                                                                 |
| `<dialog closedby="none">` | Its watcher is disabled, so Back goes to history instead.                                                                             |

The point is that every Back does something visible: it closes a popup or goes back. A page can't trap the user. Two
browser details we can't change: Firefox for Android asks watchers only when the tab can go back, and Firefox asks only
the focused frame's watchers.

## How others use it

Base UI and UI SDK both use it for Android's Back only. On desktop a watcher would also take Escape, which their own
dismissal already handles. Base UI wires it into the drawer alone, with reason `"close-watcher"`. UI SDK turns it on for
menus, selects, comboboxes, popovers, dialogs and drawers, through an internal `closeWatcher` flag, and leaves tooltips,
hover cards and navigation menus out.

## Design

| Decision                                 | Why                                                                                                                       |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| One watcher per window, shared by layers | A watcher per layer would be grouped, and one Back would close them all. One watcher closes only the topmost layer.       |
| Android only, and only if it exists      | The layers already handle Escape on every platform, with nesting and `preventDefault`. Safari never sends Back.           |
| Made again after each `close`            | The browser destroys a watcher when it closes. A microtask later, so a controlled `open` has closed first.                |
| An Escape's close request is ignored     | A refused Escape isn't prevented, so the browser makes it a close request too. It mustn't come back as `"close-watcher"`. |
| In the global store                      | Two copies of dom-query share one watcher, as they share the layer stack.                                                 |

A layer opts in with `closeWatcher: true`. The machines set it; there's no prop. On: dialog, drawer, popover, menu,
select, combobox, autocomplete, cascade-select, color-picker, date-picker and query-input. Off: hover-card and
navigation-menu. A layer that's off is skipped, so Back closes the dialog under a hover card. A menu's submenu is the
topmost layer, so Back steps out one level at a time.

The reason is `"close-watcher"`, in `DismissReason` and each machine's `OpenChangeReason`. `isDismissedFromInside`
counts it as inside, like Escape.

## Refusing it

`dismissable` decides, within what the browser allows. We follow `<dialog>` rather than keep the popup open on a Back
the page may not refuse, since that Back would do nothing and the next one would leave the page.

| `dismissable`                                     | Android Back                                                    |
| ------------------------------------------------- | --------------------------------------------------------------- |
| `false`                                           | No watcher, so Back goes back, like `<dialog closedby="none">`. |
| A function refusing it, after the user interacted | `preventDefault()`. The popup stays, and the watcher with it.   |
| A function refusing it, with no interaction since | It closes, like `<dialog>`.                                     |
| Allowed                                           | It closes.                                                      |

Unsaved changes still work: typing is a user activation, so a form with edits can refuse. A popup the user hasn't
touched has nothing to lose. A parent closing already overrides `false` the same way.

`false` is read when the layer registers, so changing it while open takes effect on the next open.

## Testing

[`close-watcher-fake.ts`](../packages/utilities/dom-query/tests/dismissable/close-watcher-fake.ts) ports the browsers'
manager: groups, allowed groups, activation, cancelable `cancel`, and Escape as a close request. It records events in
WPT's format. [The tests](../packages/utilities/dom-query/tests/dismissable/close-watcher.test.ts) port the WPT
`close-watcher/user-activation` and `esc-key` scenarios to layers. Frames and `AbortSignal` are left out: we never pass
a signal, and the watcher belongs to the layer's own window.

## Follow-ups

- A drawer could step down one snap point before it closes, as UI SDK's does.
- Docs: Android's Back closes these components with reason `"close-watcher"`, and `dismissable: false` turns it off.
