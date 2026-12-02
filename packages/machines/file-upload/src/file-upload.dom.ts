import { addGlobalEvent, getEventTarget, isEditableElement } from "@zag-js/dom-query"
import { flatArray } from "@zag-js/utils/array"
import { getFileEntries } from "@zag-js/utils/file"
import { callAll } from "@zag-js/utils/functions"
import type { Scope } from "@zag-js/core"
import { parts } from "./file-upload.anatomy"
import type { DocumentDropBehavior, ItemType } from "./file-upload.types"
import { isEventWithFiles } from "./file-upload.utils"

// ID generators — only for parts referenced by ARIA attributes
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.root))
export const getHiddenInputEl = (ctx: Scope) => ctx.getById<HTMLInputElement>(getHiddenInputId(ctx))
export const getDropzoneEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.dropzone))
export const getTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.trigger))
export const getClearTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.clearTrigger))
export const getItemRemoveTriggerEls = (ctx: Scope, type: ItemType) =>
  ctx.queryAll<HTMLElement>(`${ctx.selector(parts.itemRemoveTrigger)}[data-type="${type}"]`)

export const getFallbackFocusEl = (ctx: Scope) => getTriggerEl(ctx) || getDropzoneEl(ctx)

/** The file count and types a drag carries, as far as the browser exposes them */
export function getDragDetails(dataTransfer: DataTransfer) {
  const items = Array.from(dataTransfer.items).filter((item) => item.kind === "file")
  return { count: items.length, types: items.map((item) => item.type) }
}

export async function getDroppedFiles(dataTransfer: DataTransfer, directory: boolean | undefined) {
  const files = await getFileEntries(dataTransfer.items, directory)
  return flatArray(files)
}

/* -----------------------------------------------------------------------------
 * Document drags: what happens to files dragged over the page, outside any dropzone
 * -----------------------------------------------------------------------------*/

interface DocumentDragOptions {
  getBehavior: () => DocumentDropBehavior
  onEnter: (dataTransfer: DataTransfer) => void
  onLeave: VoidFunction
  onDrop: (dataTransfer: DataTransfer) => void
}

// a file input and an editable field handle their own drops
const isOwnDropTarget = (target: EventTarget | null) =>
  isEditableElement(target) ||
  ((target as HTMLInputElement | null)?.localName === "input" && (target as HTMLInputElement).type === "file")

// a drag that started in the page (text, a link, an image) never carries uploads
const pageDrags = new WeakSet<Document>()

/** Whether the drag under way started in the page, not from outside the browser */
export const isDragFromPage = (doc: Document) => pageDrags.has(doc)

export function trackDocumentDrag(doc: Document, options: DocumentDragOptions) {
  // the elements the drag is over; it left the page when none are left
  const entered = new Set<EventTarget>()

  // only file drags no one else handles are ours to accept or prevent
  const getEventBehavior = (event: DragEvent): DocumentDropBehavior => {
    const carriesFiles = !isDragFromPage(doc) && !!event.dataTransfer && isEventWithFiles(event)
    if (!carriesFiles || event.defaultPrevented || isOwnDropTarget(getEventTarget(event))) return "allow"
    return options.getBehavior()
  }

  const leave = () => {
    if (!entered.size) return
    entered.clear()
    options.onLeave()
  }

  const onDragEnter = (event: DragEvent) => {
    const target = getEventTarget(event)
    if (!target || getEventBehavior(event) !== "accept") return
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
    const behavior = getEventBehavior(event)
    if (behavior === "allow") return
    event.preventDefault()
    event.dataTransfer!.dropEffect = behavior === "accept" ? "copy" : "none"
  }

  // dropzones stop their own drops, so only drops outside them get here
  const onDrop = (event: DragEvent) => {
    const behavior = getEventBehavior(event)
    if (behavior !== "allow") event.preventDefault()

    if (behavior === "accept") {
      entered.clear()
      options.onDrop(event.dataTransfer!)
    } else {
      leave()
    }
  }

  return callAll(
    addGlobalEvent(doc, "dragstart", () => pageDrags.add(doc), { capture: true }),
    addGlobalEvent(doc, "dragend", () => pageDrags.delete(doc), { capture: true }),
    addGlobalEvent(doc, "dragenter", onDragEnter),
    addGlobalEvent(doc, "dragleave", onDragLeave),
    addGlobalEvent(doc, "dragover", onDragOver),
    addGlobalEvent(doc, "drop", onDrop),
    addGlobalEvent(doc, "drop", () => pageDrags.delete(doc), { capture: true }),
  )
}
