import { addGlobalEvent, getEventTarget, isEditableElement } from "@zag-js/dom-query"
import { callAll, hash } from "@zag-js/utils/functions"
import type { Scope } from "@zag-js/core"
import { parts } from "./file-upload.anatomy"
import type { ItemType } from "./file-upload.types"
import { isEventWithFiles } from "./file-upload.utils"

// ID generators — only for parts referenced by ARIA attributes
export const getRootId = (ctx: Scope) => ctx.ids?.root ?? `${ctx.id}`
export const getDropzoneId = (ctx: Scope) => ctx.ids?.dropzone ?? `${ctx.id}:dropzone`
export const getHiddenInputId = (ctx: Scope) => ctx.ids?.hiddenInput ?? `${ctx.id}:input`
export const getTriggerId = (ctx: Scope) => ctx.ids?.trigger ?? `${ctx.id}:trigger`
export const getLabelId = (ctx: Scope) => ctx.ids?.label ?? `${ctx.id}:label`
export const getItemId = (ctx: Scope, id: string) => ctx.ids?.item?.(id) ?? `${ctx.id}:item:${id}`
export const getItemNameId = (ctx: Scope, id: string) => ctx.ids?.itemName?.(id) ?? `${ctx.id}:item-name:${id}`
export const getItemSizeTextId = (ctx: Scope, id: string) => ctx.ids?.itemSizeText?.(id) ?? `${ctx.id}:item-size:${id}`
export const getItemPreviewId = (ctx: Scope, id: string) => ctx.ids?.itemPreview?.(id) ?? `${ctx.id}:item-preview:${id}`
export const getItemRemoveTriggerId = (ctx: Scope, id: string) =>
  ctx.ids?.itemRemoveTrigger?.(id) ?? `${ctx.id}:item-remove:${id}`

export const getFileId = (file: File) => hash(`${file.name}-${file.size}`)

// Element lookups — use querySelector with merged data attributes
export const getRootEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.root))
export const getHiddenInputEl = (ctx: Scope) => ctx.getById<HTMLInputElement>(getHiddenInputId(ctx))
export const getDropzoneEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.dropzone))
export const getTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.trigger))
export const getClearTriggerEl = (ctx: Scope) => ctx.query<HTMLElement>(ctx.selector(parts.clearTrigger))
export const getItemRemoveTriggerEls = (ctx: Scope, type: ItemType) =>
  ctx.queryAll<HTMLElement>(`${ctx.selector(parts.itemRemoveTrigger)}[data-type="${type}"]`)

export const getFallbackFocusEl = (ctx: Scope) => getTriggerEl(ctx) || getDropzoneEl(ctx)

/* -----------------------------------------------------------------------------
 * Document drags: what happens to files dragged over the page, outside any dropzone
 * -----------------------------------------------------------------------------*/

/**
 * - `take`: the page takes the drop, as a page-wide dropzone
 * - `swallow`: the drop is ignored, so the browser doesn't open the file
 * - `off`: the browser handles it
 */
export type DocumentDropMode = "take" | "swallow" | "off"

interface DocumentDragOptions {
  getMode: () => DocumentDropMode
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

  // the mode for this event: only file drags no one else handles reach the page
  const getEventMode = (event: DragEvent): DocumentDropMode => {
    const carriesFiles = !isDragFromPage(doc) && !!event.dataTransfer && isEventWithFiles(event)
    if (!carriesFiles || event.defaultPrevented || isOwnDropTarget(getEventTarget(event))) return "off"
    return options.getMode()
  }

  const leave = () => {
    if (!entered.size) return
    entered.clear()
    options.onLeave()
  }

  const onDragEnter = (event: DragEvent) => {
    const target = getEventTarget(event)
    if (!target || getEventMode(event) !== "take") return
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
    const mode = getEventMode(event)
    if (mode === "off") return
    event.preventDefault()
    event.dataTransfer!.dropEffect = mode === "take" ? "copy" : "none"
  }

  // dropzones stop their own drops, so only drops outside them get here
  const onDrop = (event: DragEvent) => {
    const mode = getEventMode(event)
    if (mode !== "off") event.preventDefault()

    if (mode === "take") {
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
