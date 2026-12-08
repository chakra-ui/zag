# Popup ownership and dismissable layers

The dismissable layer stack already tracks ownership, dismissal priority, and layer styles. The proposal below adds
explicit ownership across portals and shadow roots, then uses that relationship in a shared `trackPopup` effect. Code
under the proposal sketches the new API.

## Current layer stack

At registration, the stack searches from the top for a layer containing one of the new layer’s origins. Today those
origins come from the new layer’s content and its `exclude` containers when exclusions exist. Layers without origins
fall back to the topmost eligible layer. A reattached layer keeps its parent and stack position. Grouped layers use
their peer’s parent, which lets sibling menus open without nesting inside one another.
[Current layer stack](../packages/utilities/dom-query/src/dismissable/layer-stack.ts)

```text
Open A → press B’s trigger outside A → B registers as a sibling
       → A’s deferred outside check closes A → B stays open
```

This sequence explains why origins matter. The old topmost rule made B a child of A during the same press that was
closing A, so B closed too. Focus is also an unreliable origin because a press can open B before focus leaves A. A
programmatic open has the same ambiguity when the popup’s registered trigger is elsewhere. It needs an actual opener or
an explicit owner to count as a child.

| What the registry does                                                | What it reads                                                                         |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| Dismiss descendants on parent close and count child content as inside | Parent links. A child that prevents dismissal moves up to the closing parent’s owner. |
| Publish `data-nested`, `data-has-nested`, and `--nested-layer-count`  | Same-type ancestors and descendants.                                                  |
| Set `--layer-index` and decide which layers are pointer-blocked       | Stack order.                                                                          |

The containment helper can follow a shadow host and an accessible same-origin iframe’s embedding element. A frame that
hides its embedding element, including cross-origin and some sandboxed frames, needs an explicit integration. Cascade
dismissal can also leave focus restoration pointing at a trigger in a closing ancestor. The proposed shared effect
handles that at close time. [Containment helper](../packages/utilities/dom-query/src/node.ts#L88)

## Proposed ownership model

| Term                    | Meaning                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Layer ID**            | Stable identity of one popup instance. The component can allocate it before its content mounts.                                      |
| **Parent layer**        | The popup that owns this popup for descendant dismissal and for deciding which content counts as inside.                             |
| **Opening element**     | The element that initiated this open. Use it for ownership inference when there is no explicit parent.                               |
| **Return-focus target** | The element to focus on close, if focus should be restored. Capture enough information to recover if the opening element disappears. |
| **Layer order**         | The ordering used for dismissal priority, pointer blocking, and layer styling.                                                       |

Today `trackDismissableElement` derives ownership from `exclude`. A popup with two triggers needs separate inputs.
[Dismissable registration](../packages/utilities/dom-query/src/dismissable/dismissable-layer.ts)

```ts
trackDismissableElement(getPopoverContent, {
  id: popoverLayerId,
  getOpeningElement: () => activeTrigger, // only this trigger determines the owner
  exclude: [dialogTrigger, pageTrigger], // either trigger is exempt from outside dismissal
  // Existing dismissal callbacks go here.
})
```

## Lessons from existing popup implementations

```text
Explicit parent ──────────┐
Opening element ──────────┼─► layer registry
Enclosing popup context ──┘
                            Tree  → what counts as inside
                            Stack → which layer receives Escape first
DOM mount ──────────────────────► inline, portal, or browser top layer
```

Allocate IDs before content mounts. Use the tree to recognize descendants and, if needed, to route dismissal to
ancestors. Route Escape in the document that received the key. Keep focus handoffs and exit shielding explicit so their
lifetimes can extend beyond the open layer.

## Layer registration

Keep the existing ordered stack, descendant traversal, dismissal cascade, and reattach behavior. Change how
`trackDismissableElement` supplies ownership and how `layerStack.add()` resolves it.

```ts
interface PopupLayerOptions {
  id: string
  parentId?: string | null
  getOpeningElement?: () => Element | null
  enclosingLayerId?: string
}
```

| `parentId`  | Resolution                                                                        |
| ----------- | --------------------------------------------------------------------------------- |
| A layer ID  | Use this owner. A child can register before the parent’s content commits.         |
| `null`      | Register as a top-level layer.                                                    |
| `undefined` | Resolve from the opener, then use enclosing context if the opener is unavailable. |

An explicit ID or `null` wins over context, inference, and peer grouping. Otherwise, use the connected opener’s composed
ancestry. A trigger in layer B gives B ownership even when the popup is rendered under A. A trigger in the page opens a
top-level popup. Use enclosing context when there is no connected opener. A trigger whose DOM placement hides its
logical owner can forward that owner’s ID explicitly.

Keep legacy grouping, `exclude` inference, and topmost fallback for callers that omit the parent override, opener, and
context. Capture the opener for each open before deferred registration. Track the explicit override separately from the
resolved parent so a late parent can adopt an inferred root containing the opener. Preserve explicit roots during
adoption, reject cycles, and keep the ID, owner, and stack position on restart.
[Dismissable registration](../packages/utilities/dom-query/src/dismissable/dismissable-layer.ts)

### Child-first registration

Today `add()` inserts a late parent below children it discovers through DOM adoption. A child with an explicit
`parentId` already has a link and skips that adoption path. Include its existing descendant chain when finding the
insertion point, so the parent lands below its children and the innermost popup gets Escape first.
[Layer stack registration](../packages/utilities/dom-query/src/dismissable/layer-stack.ts#L181)

```ts
registry.add({ id: "unrelated", parentId: null, node: otherPopup })
registry.add({ id: "listbox", parentId: "dialog", node: listbox })
registry.add({ id: "dialog", parentId: null, node: dialog })

// Stack order, bottom to top: unrelated → dialog → listbox
registry.getDescendants("dialog") // [listbox]
registry.isInside("dialog", listboxOption) // true, even through a portal
registry.getTopmost(document) // the listbox handles Escape first
registry.remove(dialog) // requests dismissal of the listbox only
```

### Escape routing by document

Today the Escape listener is attached to the layer’s document, but `isTopMost()` checks the last layer in the shared
stack. Pass the listener’s document to the stack lookup. Choose the topmost active layer in that document and deliver
the key once. Honor cancellation and IME composition. A top layer that declines dismissal keeps the key from falling
through to lower layers. [Escape listener](../packages/utilities/dom-query/src/dismissable/escape-keydown.ts) ·
[Stack lookup](../packages/utilities/dom-query/src/dismissable/layer-stack.ts#L119)

```ts
// The frame popup opened last. Each document still has its own Escape target.
registry.getTopmost(mainDocument) // mainPopup
registry.getTopmost(frameDocument) // framePopup
```

Derive the document from the listener, which stays available if the event target is removed during dispatch. Keep the
existing pointer ordering and supported cross-document ownership links.

### Shared descendant lookup

Outside dismissal already uses `isInNestedLayer`. Use the same descendant traversal to supply the focus trap and
inertness with active child content. Refresh those inputs when the tree changes, including when a different type of
layer registers later and the parent’s same-type nesting count stays the same.
[Outside interaction handling](../packages/utilities/dom-query/src/dismissable/dismissable-layer.ts#L129)

### Framework adapter contract

Read the enclosing ID at the component root. Publish the new ID around the content or positioner so a sibling trigger
keeps the enclosing context and portalled descendants inherit the popup’s context.

```ts
function getPopupLayerOptions(
  layerId: string,
  parentId: string | null | undefined,
  enclosingLayerId: string | undefined,
  getOpeningElement: () => Element | null,
): PopupLayerOptions {
  return {
    id: layerId,
    parentId,
    enclosingLayerId,
    getOpeningElement,
  }
}
```

| Adapter responsibility | Contract                                                                                                                                                               |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Allocate identity      | Keep one ID per popup instance. IDs must be unique across app roots that share a registry.                                                                             |
| Pass ownership         | Pass enclosing context as a fallback. Forward a known owner explicitly when a portal creates a separate render root.                                                   |
| Bind content           | Start DOM effects after the content element is available. For delayed presence, bind from the eventual commit and cancel pending work if the popup has already closed. |
| Release content        | Use `restart` for replacement of a live layer and `exit` for close or final unmount. Keep the registry and DOM effects client-side so server rendering needs no DOM.   |

All current machine adapters already support `watchEffect` with `restart` and `exit` cleanup. Custom elements can use
the vanilla machine adapter or bind the same DOM utility directly. Resolve DOM services from the committed element’s
`ownerDocument` and pass the actual query root when content lives inside a shadow root.
[Effect contract](../packages/core/src/watch-effect.ts) ·
[Deferred node resolution](../packages/utilities/dom-query/src/when-node.ts)

### Web components and vanilla

Resolve from the opener before moving the content. A triggerless custom element can use its host. A programmatic open
can supply an origin or owner explicitly.

```ts
function findParentLayer(origin: Element, registry: LayerRegistry) {
  let node: Node = origin

  while (node.nodeType !== Node.DOCUMENT_NODE) {
    const layer = registry.getOpenLayerForElement(node)
    if (layer) return layer.id

    const parent = getParentNode(node)
    if (parent === node) break
    node = parent
  }

  return null
}
```

`getOpenLayerForElement` looks up registered layer roots. `getParentNode` follows visible slots and shadow hosts. A
slotted light-DOM trigger’s `assignedSlot` is hidden when the slot lives in a closed shadow root. The component that
owns that root can bind the trigger from inside and pass its layer ID explicitly. Capture the actual trigger in the
handler that has it, before moving the content to its portal destination.
[Zag DOM helpers](../packages/utilities/dom-query/src/node.ts)

```ts
// Inside the component that owns the closed root.
function openFromSlot(event: Event) {
  const trigger = event.currentTarget as HTMLElement
  openPopup({
    parentId: ownerLayerId,
    getOpeningElement: () => trigger,
  })
}
```

Expose the same parent override as an element property for callers that open a popup programmatically or know its owner
before that owner registers. When closed-root slot content also needs to count as inside for focus or dismissal, the
owning component can supply those elements from `slot.assignedElements()` and refresh them on `slotchange`.

Keep a portalled popup’s host connected when moving its content. If the same live instance rebinds its content, keep the
ID and use restart cleanup. Release the instance’s effects on final disconnect. Preserve existing iframe behavior and
verify same-origin iframe portals before extending ownership across documents.

## Shared popup effect

Dialog and Popover can use `trackPopup` for dismissal, focus, inertness, and scroll lock. The machine owns `open`,
accepts or declines dismissal, and supplies the parts. Anchored positioning stays in `@zag-js/popper`.
[Machines vs utilities](machines-vs-utilities.md) ·
[Popover effects](../packages/machines/popover/src/popover.machine.ts)

```ts
return watchEffect([() => prop("modal"), () => context.get("triggerValue")], () =>
  trackPopup(() => dom.getContentEl(scope, context.get("triggerValue")), {
    layer: popupLayer,
    modal: prop("modal"),
    onLayerChange: (layer) => context.set("layer", layer),
    onDismiss: (details) => send({ type: "CLOSE", src: details.reason, ...details.focus }),
  }),
)
```

| Moment               | Shared effect                                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Content commits      | Register the layer, capture return focus, then apply inertness. Count active descendants for dismissal, focus, and inertness, including children that mount later.    |
| Effect restarts      | Cancel pending work and reattach with the same ID, owner, and stack position. Keep focus where it is.                                                                 |
| Close is accepted    | Stop handling dismissal and cancel pending work. Release inertness before restoring focus. Honor focus claimed elsewhere and skip triggers inside a closing ancestor. |
| Content animates out | Keep a modal backdrop able to absorb a follow-up click when needed. Release it at the end of the exit.                                                                |

Keep each machine’s existing dismissal callbacks. `trackPopup` routes Tab through portalled non-modal Popover content
using the active trigger. Inline content follows native Tab order.

### Menu-to-Dialog handoff

Capture the fallback while the Menu item still exists. A Dialog rendered inside the Menu can open at the top level or
name a surviving owner.

```ts
const fallbackFocus = menu.getReturnFocusTarget()

dialog.open({
  parentId: null,
  openingElement: menuItem,
  getReturnFocus: () => (menuItem.isConnected ? menuItem : fallbackFocus),
})
menu.close({ restoreFocus: false })
```

## Scenarios to prove

The existing registry tests cover siblings, survivors, metadata, and reattach. The sibling-popup browser fixture covers
inline and portalled content across the document, shadow roots, and same-origin iframes.
[Layer stack tests](../packages/utilities/dom-query/tests/dismissable/layer-stack.test.ts) ·
[Nesting tests](../packages/utilities/dom-query/tests/dismissable/nesting.test.ts) ·
[Sibling popup browser tests](../e2e/src/popover/siblings.e2e.ts)

| Scenario                                                                     | Expected result                                                                                                          |
| ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A portalled Combobox listbox in a modal Dialog                               | The listbox stays usable. It counts as inside the dialog, Escape closes it first, and focus stays on the combobox input. |
| A Menu item opens a Dialog and closes the Menu                               | The Dialog survives. On Dialog close, use the Menu trigger if the opening item has been removed.                         |
| An inline web component opens from a slotted trigger and portals its content | Inference crosses the slot and host. Moving the content leaves the inferred owner in place.                              |
| A trigger is slotted into a closed shadow root                               | The owning component supplies the layer ID. Dismissal and focus use the same owner after portalling.                     |
| Content mounts late or a custom element reconnects                           | Only the current element is registered. A live rebind keeps the ID, and final disconnect releases the layer.             |
| Two triggers for one Popover sit in different layers                         | Each open uses the active trigger’s owner. The other trigger remains only an outside-dismissal exclusion.                |
| A detached trigger in B opens a popup rendered under A                       | B owns the popup. A trigger in the page keeps it top-level. An explicit override can choose either owner.                |
| Popups in the main document and a same-origin iframe are open                | Escape in each document reaches that document’s topmost layer.                                                           |
| A child and parent mount open in the same commit                             | The explicit link resolves even when the child registers first, and Escape reaches the child first.                      |
| An open Popover restarts after a modality change                             | Its ID, owner, and descendant order survive. Focus stays with the open popup.                                            |
| A parent closes while its child refuses dismissal                            | The existing survivor policy reparents the child to the surviving ancestor.                                              |

## Implementation sequence

1. Add ownership inputs, child-first insertion, and document-scoped Escape selection. Test opener and context conflicts,
   explicit roots, cycles, peer grouping, and reattach. Use a same-origin iframe fixture to verify that Escape reaches
   the right layer in either document.
2. Add context in a Dialog and Popover wrapper. Run the same open, nested dismissal, restart, and cleanup checks against
   each supported adapter. Add a real custom-element fixture for open and closed shadow roots, slots, portals, and
   reconnects. Browser-test the Menu-to-Dialog handoff and cover server rendering and hydration where supported.
3. Extract `trackPopup` for Dialog and Popover. Check Drawer next to exercise swipe and exit timing. Use Menu and
   Combobox to exercise submenu ownership and virtual focus, with navigation and selection in their machines.
4. Revisit a public `createPopup` after the shared effect has real consumers. A standalone primitive could own open
   state for custom overlays and compose the same effect. Native top-layer hosting can be evaluated separately because
   it addresses rendering and stacking, while the ownership contract also needs to work with portals and inline content.
