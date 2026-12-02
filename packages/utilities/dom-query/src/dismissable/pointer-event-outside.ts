import { globalStore } from "../global-store"
import { getDocument, isHTMLElement } from "../node"
import { setStyle } from "../set"
import { waitForElement } from "../wait-for"
import { layerStack } from "./layer-stack"

const { restoreBody, unblocked, scheduled } = globalStore("body-pointer-events@2", () => ({
  restoreBody: new WeakMap<HTMLElement, VoidFunction>(),
  // persistent layers given `pointer-events: auto` while the body is blocked
  unblocked: new WeakMap<Document, Set<HTMLElement>>(),
  scheduled: new WeakSet<Document>(),
}))

function syncPersistentLayers(doc: Document, blocked: boolean) {
  let applied = unblocked.get(doc)
  if (!applied) unblocked.set(doc, (applied = new Set()))

  const layers = blocked ? layerStack.persistentLayers.filter((node) => node.ownerDocument === doc) : []

  for (const node of applied) {
    if (layers.includes(node)) continue
    // only undo our own value, in case the layer changed it since
    if (node.style.pointerEvents === "auto") node.style.removeProperty("pointer-events")
    applied.delete(node)
  }

  for (const node of layers) {
    // a layer that sets its own pointer events, like an empty toast region, keeps them
    if (applied.has(node) || node.style.pointerEvents) continue
    node.style.pointerEvents = "auto"
    applied.add(node)
  }
}

/** Applies or restores body blocking from the current stack state, once per microtask. */
function syncBodyPointerEvents(doc: Document) {
  if (scheduled.has(doc)) return
  scheduled.add(doc)
  queueMicrotask(() => {
    scheduled.delete(doc)
    const body = doc.body
    if (!body) return

    const shouldBlock = layerStack.hasPointerBlockingLayer()
    syncPersistentLayers(doc, shouldBlock)
    if (shouldBlock === body.hasAttribute("data-inert")) return

    if (shouldBlock) {
      restoreBody.set(body, setStyle(body, { pointerEvents: "none" }))
      body.setAttribute("data-inert", "")
      return
    }

    restoreBody.get(body)?.()
    restoreBody.delete(body)
    body.removeAttribute("data-inert")
  })
}

/** Re-derives pointer blocking after a layer's `pointerBlocking` getter changes, since no add or remove triggers a sync. */
export function syncPointerEvents(node: HTMLElement) {
  syncBodyPointerEvents(getDocument(node))
}

export function disablePointerEventsOutside(node: HTMLElement, persistentElements?: Array<() => Element | null>) {
  const doc = getDocument(node)

  const cleanups: VoidFunction[] = []

  syncBodyPointerEvents(doc)

  persistentElements?.forEach((el) => {
    const [promise, abort] = waitForElement(
      () => {
        const node = el()
        return isHTMLElement(node) ? node : null
      },
      { timeout: 1000 },
    )
    promise.then((el) => cleanups.push(setStyle(el, { pointerEvents: "auto" })))
    cleanups.push(abort)
  })

  return () => {
    syncBodyPointerEvents(doc)
    cleanups.forEach((fn) => fn())
  }
}
