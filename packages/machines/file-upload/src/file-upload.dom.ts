import { addGlobalEvent, getEventTarget, globalStore, isEditableElement, isFileInputElement } from "@zag-js/dom-query"
import { callAll } from "@zag-js/utils/functions"
import type { Scope } from "@zag-js/core"
import { parts } from "./file-upload.anatomy"
import type { PageDropBehavior, ItemType } from "./file-upload.types"
import { isEventWithFiles } from "./file-upload.utils"

// ID generators — only for parts referenced by ARIA attributes
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.root))
export const getHiddenInputEl = (ctx: Scope) => ctx.query<HTMLInputElement>(ctx.selector(parts.hiddenInput))
export const getDropzoneEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.dropzone))
export const getTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.trigger))
export const getClearTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.clearTrigger))
export const getItemRemoveTriggerEls = (ctx: Scope, type: ItemType) =>
  ctx.queryAll<HTMLElement>(`${ctx.selector(parts.itemRemoveTrigger)}[data-type="${type}"]`)

export const getFallbackFocusEl = (ctx: Scope) => getTriggerEl(ctx) || getDropzoneEl(ctx)

/* -----------------------------------------------------------------------------
 * Page drops: files dragged over the page, outside any dropzone
 * -----------------------------------------------------------------------------*/

interface PageDropGuard {
  behaviors: Set<() => PageDropBehavior>
  fromPage: boolean
  cleanup: VoidFunction
}

// shared by every file upload on the page, even from another copy of the package
const { guards, claimed } = globalStore("file-upload-page-drop@1", () => ({
  guards: new WeakMap<Document, PageDropGuard>(),
  claimed: new WeakSet<Event>(),
}))

// a file input and an editable field handle their own drops
const isOwnDropTarget = (target: EventTarget | null) => isEditableElement(target) || isFileInputElement(target)

/** Whether the drag under way started in the page, not from outside the browser */
export const isDragFromPage = (doc: Document) => !!guards.get(doc)?.fromPage

const isFreeFileDrag = (doc: Document, event: DragEvent) =>
  !claimed.has(event) &&
  !event.defaultPrevented &&
  !isDragFromPage(doc) &&
  isEventWithFiles(event) &&
  !isOwnDropTarget(getEventTarget(event))

function createPageDropGuard(doc: Document): PageDropGuard {
  const win = doc.defaultView ?? window
  const guard: PageDropGuard = { behaviors: new Set(), fromPage: false, cleanup: () => {} }

  // on the window, so it runs after every upload's document listeners
  const shouldPrevent = (event: DragEvent) =>
    isFreeFileDrag(doc, event) && Array.from(guard.behaviors).some((getBehavior) => getBehavior() === "prevent")

  guard.cleanup = callAll(
    addGlobalEvent(doc, "dragstart", () => (guard.fromPage = true), { capture: true }),
    addGlobalEvent(doc, "dragend", () => (guard.fromPage = false), { capture: true }),
    addGlobalEvent(doc, "drop", () => (guard.fromPage = false), { capture: true }),
    addGlobalEvent(win, "dragover", (event: DragEvent) => {
      if (!shouldPrevent(event)) return
      event.preventDefault()
      event.dataTransfer!.dropEffect = "none"
    }),
    addGlobalEvent(win, "drop", (event: DragEvent) => {
      if (shouldPrevent(event)) event.preventDefault()
    }),
  )

  return guard
}

function guardPageDrops(doc: Document, getBehavior: () => PageDropBehavior) {
  let guard = guards.get(doc)
  if (!guard) {
    guard = createPageDropGuard(doc)
    guards.set(doc, guard)
  }
  guard.behaviors.add(getBehavior)

  return () => {
    guard.behaviors.delete(getBehavior)
    if (guard.behaviors.size) return
    guard.cleanup()
    guards.delete(doc)
  }
}

interface PageDragOptions {
  getBehavior: () => PageDropBehavior
  onEnter: (dataTransfer: DataTransfer) => void
  onLeave: VoidFunction
  onDrop: (dataTransfer: DataTransfer) => void
}

/** Tracks file drags over the page for an upload that accepts page drops */
export function trackPageDrag(doc: Document, options: PageDragOptions) {
  // the elements the drag is over; it left the page when none are left
  const entered = new Set<EventTarget>()

  // the first accepting upload claims the drag
  const take = (event: DragEvent) => {
    if (!isFreeFileDrag(doc, event) || options.getBehavior() !== "accept") return false
    claimed.add(event)
    return true
  }

  const reset = () => {
    if (!entered.size) return
    entered.clear()
    options.onLeave()
  }

  const onDragEnter = (event: DragEvent) => {
    const target = getEventTarget(event)
    if (!target || !take(event)) return
    entered.add(target)
    if (entered.size === 1) options.onEnter(event.dataTransfer!)
  }

  const onDragLeave = (event: DragEvent) => {
    const target = getEventTarget(event)
    if (!target || !entered.delete(target)) return
    // an element removed mid-drag sends no dragleave
    for (const node of entered) {
      if (!(node as Node).isConnected) entered.delete(node)
    }
    if (!entered.size) options.onLeave()
  }

  const onDragOver = (event: DragEvent) => {
    if (!take(event)) return
    event.preventDefault()
    event.dataTransfer!.dropEffect = "copy"
  }

  // dropzones stop their own drops, so only drops outside them get here
  const onDrop = (event: DragEvent) => {
    if (!take(event)) return
    event.preventDefault()
    options.onDrop(event.dataTransfer!)
  }

  return callAll(
    guardPageDrops(doc, options.getBehavior),
    // any drop ends the drag, even one a dropzone took
    addGlobalEvent(doc, "drop", reset, { capture: true }),
    addGlobalEvent(doc, "dragenter", onDragEnter),
    addGlobalEvent(doc, "dragleave", onDragLeave),
    addGlobalEvent(doc, "dragover", onDragOver),
    addGlobalEvent(doc, "drop", onDrop),
  )
}
