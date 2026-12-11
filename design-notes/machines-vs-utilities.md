# Machines vs utilities

Behavior lives in the smallest layer that can hold it. Machines compose the layers below them and stay thin; the layers
below never know about machines.

| Layer         | Where                 | Holds                                                            |
| ------------- | --------------------- | ---------------------------------------------------------------- |
| Pure rules    | `@zag-js/utils/*`     | Math and decisions with no DOM: snapping, settling, box resizing |
| DOM utilities | `@zag-js/dom-query/*` | One interaction session, or a behavior attached to an element    |
| Machines      | `packages/machines/*` | User-facing components                                           |

Pure rules that only one DOM utility uses live next to it in `@zag-js/dom-query/*`, so there's one import: the mask
rules sit with `trackInputMask`. Move them to `@zag-js/utils` once a second consumer needs them.

## A utility

- Runs a session or attaches to an element the user already owns: `trackX(target, options)` returns a cleanup
- Renders no parts: no ids, roles or `data-*` attributes of its own
- Has no value a user controls (`value` / `defaultValue` / `onValueChange`)
- Works inside any machine, or without one

A callback that reports what the element holds, like `trackInputMask`'s `onValueChange`, is fine: the element owns the
value, not the utility.

Examples: `trackDrag`, `trackSwipe`, `trackLongPress`, `trackInputMask`, stick-to-bottom, the splitter's handle
hit-testing.

## A machine

- Has state the user controls: a value, an open state, a selection
- Renders several parts whose ARIA, ids and data attributes `connect` produces
- Has a keyboard model, and handles pointer, keyboard and programmatic events differently by state
- Often takes part in forms

Examples: slider, select, drawer, swipe actions, scroll picker.

## Deciding

Ask two questions:

1. Does it have a value someone would want to control?
2. Does it render parts that need ARIA?

Yes to either: it's a machine, built on utilities. No to both: it's a utility, and existing machines expose it as an
option where useful (scroll-area's stick-to-bottom).

Don't reimplement what the platform does well inside a machine. A scroll picker lets native scroll snapping do the
motion: the `scroll-picker` machine reads where it settled with `trackScrollEnd`, and owns the value, ARIA, keyboard and
forms. Don't add a utility a single machine would be its only caller of.

## Shape of a utility

- Named `trackX`, takes the document or element first and an options object second
- Callbacks receive a `details` object; units are px and px/ms
- Share native resources instead of creating them per call:
  - DOM listeners through `addGlobalEvent`
  - Resize observation through the shared observers (`resizeObserverBorderBox`, `resizeObserverContentBox`), never
    `new ResizeObserver`
  - Mutation observation through `createSharedMutationObserver`, created once at module scope, never
    `new MutationObserver`
  - Timers through `Timeout` and `AnimationFrame`
- Its own entrypoint when it's a topic (`dom-query/drag`, `dom-query/swipe`, `dom-query/press`)
- Pure decisions it needs live in `@zag-js/utils` and are unit tested without a DOM
