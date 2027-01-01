# Focus recovery in popups

While a popup is open, the element focused inside it can disappear: removed, hidden, disabled, made inert, or taken away
with its parent. The browser then drops focus to the body. The popup stays open, but keys go nowhere until the user
clicks back in. Focus recovery puts focus back in the popup.
[trackFocusRecovery](../packages/utilities/dom-query/src/popup/track-focus-recovery.ts)

## The rule

> While a popup is open, if the element focused inside it is gone and focus fell to the body, focus returns to the
> popup.

"Gone" means disconnected, moved out of the content, hidden (`checkVisibility`, so `display: none`, `visibility` and
`inert` count) or `:disabled`. Two cases are left alone on purpose:

- Focus moved to a real element elsewhere: another field, another popup, an iframe.
- Focus fell to the body but the element is still there: a deliberate `blur()`, or a click on empty page next to a
  non-modal popup.

A popup that blocks the page doesn't lose focus to such a click in the first place: `trackPopup` cancels the `mousedown`
when it lands outside on something that can't take focus. So an alert dialog that refuses an outside press keeps focus
where it was.

## What the browser does

| Change                               | Chromium                                                          |
| ------------------------------------ | ----------------------------------------------------------------- |
| Removed, or its parent               | `blur` and `focusout`; body is active right away                  |
| `hidden` attribute                   | `blur` and `focusout`; body is active right away                  |
| `display: none`, `disabled`, `inert` | `blur` and `focusout`; body is active after the next style recalc |

Firefox doesn't fire `blur` when the focused element is removed. So two signals start a check: `focusout` from inside
the content, and a mutation observer on the content (children, plus `hidden`, `disabled`, `inert`, `style` and `class`).
Each check runs now and again a frame later, which covers style-driven changes and an element removed on `pointerdown`
racing the focus call.

## Where focus goes

The caller passes candidates in order; the first one still shown wins, else the content.

| Popup        | Candidates                                                                |
| ------------ | ------------------------------------------------------------------------- |
| Menu         | Filter input, then the highlighted item with real focus, then the content |
| Select       | Input, then the highlighted item with real focus, then the list           |
| Other popups | The content                                                               |

## Wiring

- `trackPopup` turns it on for every popup it manages: menu, popover, dialog, drawer, date picker, color picker. A popup
  passes its candidates as `getFocusFallbackEls`.
- Select doesn't use `trackPopup`, so it calls `trackFocusRecovery` from its open state.
- It takes the content as a getter and waits for it to mount, since some frameworks render the content after the open
  state starts.
- On `focusin` it reads the real active element, not the event target. A focus handler can move focus on, for example
  from the content to its highlighted item, before the content's own `focusin` is dispatched.
- A trapped popup's focus trap already recovers when the focused element itself is removed. Recovery covers the cases it
  misses; both move focus inside the popup, so they never disagree.

## When the popup closes

Focus returns to `finalFocusEl`, else the trigger, else what had focus before the popup opened. If none of them takes it
and one is hidden or disabled, focus goes to the nearest control: the next one in its parent, else the previous, then
the same in each ancestor. A trigger that never takes focus, like a context menu's area, doesn't pass focus on.
