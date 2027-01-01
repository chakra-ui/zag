import type { TeardownReason } from "@zag-js/types"
import { isDismissable, trackDismissableElement, type LayerDismissDetails } from "../dismissable"
import { layerStack } from "../dismissable/layer-stack"
import { trapFocus } from "../focus-trap"
import { getInteractionModality, returnFocusTo } from "../focus-visible"
import { addGlobalEvent } from "../event"
import { globalStore } from "../global-store"
import { inertOutside } from "../inert"
import { getInitialFocus } from "../tabbable/initial-focus"
import { getNearestTabbable, isComposedPathFocusable } from "../tabbable/tabbable"
import { contains, getDocument, getWindow, isElementHidden, isHTMLElement, isShadowRoot } from "../node"
import { getActiveElement, isFocusOutside } from "../focus"
import { AnimationFrame, raf } from "../raf"
import { lockScroll } from "../scroll-lock"
import { Timeout } from "../timeout"
import { trackFocusRecovery } from "./track-focus-recovery"
import { trackPopupTabOrder } from "./track-popup-tab-order"
import type { PopupModal, TrackPopupOptions } from "./types"

type Cleanup = (reason?: TeardownReason) => void
type MaybeElement = HTMLElement | null | undefined

interface PendingReturnFocus {
  cancel: VoidFunction
  attempts: Array<() => boolean>
  targets: MaybeElement[]
  contentEls: MaybeElement[]
}

// per document: popups closing together try the latest first; an opening popup takes the targets over
const pendingReturnFocus = globalStore("popup-return-focus@2", () => new WeakMap<Document, PendingReturnFocus>())

interface RestartState {
  focusedBeforeOpen: MaybeElement
  focusedAtOpen: MaybeElement
  inherited: MaybeElement[]
}

// adapters run setup right after a restart's cleanup
const restarts = new WeakMap<Element, RestartState>()

/**
 * Wires a popup's layer, focus, inertness and scroll lock. Pass the options as a getter to read them when events happen.
 */
export function trackPopup(
  getContentEl: () => HTMLElement | null,
  optionsOrFn: TrackPopupOptions | (() => TrackPopupOptions),
) {
  const read = () => (typeof optionsOrFn === "function" ? optionsOrFn() : optionsOrFn)
  const options = read()

  const manageFocus = options.manageFocus ?? true
  const preserveTabOrder = manageFocus && options.type === "popover" && options.modal === false
  const effects = getModalEffects(options.modal ?? true, manageFocus)
  const getLayerEl = () => (read().getLayerEl ?? getContentEl)()
  const getDoc = () => getDocument(options.getRootNode?.() ?? getContentEl() ?? document)
  const win = getWindow(getDoc())
  const getFocusRoot = () => {
    const root = options.getRootNode?.()
    return isShadowRoot(root) ? root : getDoc()
  }

  const captureFrame = AnimationFrame.create()
  const focusFrame = AnimationFrame.create()
  const cleanups: Cleanup[] = []

  /* -----------------------------------------------------------------------------
   * Setup
   * -----------------------------------------------------------------------------*/

  const restart = takeRestart(getLayerEl())
  let focusedBeforeOpen = restart?.focusedBeforeOpen ?? null
  let exitedByTab = false
  const opensFresh = !restart && manageFocus
  const inherited = restart?.inherited ?? (opensFresh ? takePendingReturnFocus(getDoc()) : [])
  // this frame too: by the next one, a focus trap may have moved focus into the content
  const focusedAtOpen = restart ? restart.focusedAtOpen : opensFresh ? getFocusedOutsideContent() : null

  // next frame: a closing opener, like a menu, restores its focus first
  if (opensFresh) captureFrame.request(captureFocusedBeforeOpen, win)

  cleanups.push(
    trackDismissableElement(getLayerEl, {
      type: options.type,
      group: options.group,
      id: options.id,
      parentId: options.parentId,
      getOpeningElement: options.getOpeningElement,
      defer: true,
      getRootNode: options.getRootNode,
      pointerBlocking: effects.blockPointer,
      // `false` is like `<dialog closedby="none">`: Back navigates
      closeWatcher: options.closeWatcher && options.dismissable !== false,
      onLayerChange: (snapshot) => read().onLayerChange(snapshot),
      exclude: () => compact(read().getTriggerEls?.() ?? []),
      persistentElements: options.persistentElements,
      dismissable: (details) => isDismissable(read().dismissable, details),
      onDismiss(details) {
        exitedByTab = false
        read().onDismiss(details)
      },
    }),
  )

  // owned child layers, and persistent layers like a toast region, stay usable under a modal
  const getLiveEls = () => {
    const layerEl = getLayerEl()
    const owned = layerEl ? layerStack.getNestedLayers(layerEl).map((layer) => layer.node) : []
    const persistent = layerStack.persistentLayers.filter((node) => node.isConnected && getDocument(node) === getDoc())
    return [...owned, ...persistent]
  }

  const getUsableEls = () => [
    getLayerEl(),
    ...(read().persistentElements ?? []).map((getEl) => getEl() as HTMLElement | null),
    ...getLiveEls(),
  ]

  const inert = effects.inert ? inertOutside(getUsableEls, { defer: true, win }) : undefined
  if (inert) cleanups.push(inert)

  const trap = effects.trapFocus
    ? trapFocus(getContentEl, {
        preventScroll: true,
        returnFocusOnDeactivate: false,
        initialFocus: resolveInitialFocus,
        getShadowRoot: true,
        getRootNode: options.getRootNode,
        persistentElements: () => [...(read().persistentElements ?? []).map((getEl) => getEl()), ...getLiveEls()],
      })
    : undefined
  if (trap) cleanups.push(() => trap({ returnFocus: false }))

  if (inert) {
    let live = getLiveEls()
    cleanups.push(
      layerStack.subscribe(() => {
        const next = getLiveEls()
        if (next.length === live.length && next.every((el, i) => el === live[i])) return
        live = next
        inert.refresh()
      }),
    )
  }

  if (opensFresh && !effects.trapFocus) {
    focusFrame.request(() => {
      const el = resolveInitialFocus()
      if (el) el.focus({ preventScroll: true })
    }, win)
  }

  if (effects.blockPointer) {
    cleanups.push(addGlobalEvent<MouseEvent>(getDoc(), "mousedown", keepFocusOnOutsidePress, { capture: true }))
  }

  if (effects.lockScroll) {
    cleanups.push(lockScroll(getDoc()))
  }

  cleanups.push(
    trackFocusRecovery(getContentEl, {
      getFallbackEls: () => read().getFocusFallbackEls?.() ?? [],
      getRootNode: options.getRootNode,
    }),
  )

  if (preserveTabOrder) {
    cleanups.push(
      raf(() => {
        const contentEl = getContentEl()
        if (!contentEl) return

        const stopTabExit = trackTabExit(contentEl, onTabExit)
        const triggerEl = read().getOpeningElement?.()
        // Inline content already follows the browser's Tab order.
        if (!isHTMLElement(triggerEl) || contains(triggerEl.parentElement, contentEl)) return stopTabExit

        const stopTabOrder = trackPopupTabOrder(getContentEl, triggerEl)
        return () => {
          stopTabOrder()
          stopTabExit()
        }
      }, win),
    )
  }

  /* -----------------------------------------------------------------------------
   * Focus
   * -----------------------------------------------------------------------------*/

  function getFocusedEl() {
    // a shadow root reports nothing once focus leaves it
    return getActiveElement(getFocusRoot()) ?? getActiveElement(getDoc())
  }

  // The browser drops focus to the body when a press lands on something that can't take it
  function keepFocusOnOutsidePress(event: MouseEvent) {
    const layerEl = getLayerEl()
    if (!layerEl || layerStack.isBelowPointerBlockingLayer(layerEl)) return

    const path = event.composedPath()
    if (isComposedPathFocusable(path) || getUsableEls().some((el) => el && path.includes(el))) return

    event.preventDefault()
  }

  function onTabExit(originalEvent: FocusEvent, target: HTMLElement) {
    const layerEl = getLayerEl()
    if (!layerEl || layerStack.isClosingAncestor(layerEl)) return

    const details: LayerDismissDetails = {
      reason: "focus-outside",
      event: originalEvent,
      target,
      focusable: false,
      contextmenu: false,
    }
    if (!isDismissable(read().dismissable, details)) return

    exitedByTab = true
    read().onDismiss(details)
  }

  function getFocusedOutsideContent() {
    const activeEl = getFocusedEl()
    return activeEl && activeEl !== getDoc().body && !contains(getContentEl(), activeEl) ? activeEl : null
  }

  function captureFocusedBeforeOpen() {
    const activeEl = getFocusedOutsideContent()
    if (activeEl) focusedBeforeOpen = activeEl
  }

  function resolveInitialFocus(): HTMLElement | false {
    const contentEl = getContentEl()
    if (!contentEl || contains(contentEl, getFocusedEl())) return false
    const { initialFocusEl, getOpenInteraction } = read()
    if (initialFocusEl == null && getOpenInteraction?.() === "touch") return contentEl
    const el = initialFocusEl === false ? false : getInitialFocus({ root: contentEl, getInitialEl: initialFocusEl })
    if (el === false) return effects.inert ? contentEl : false
    return el ?? false
  }

  function returnFocus() {
    const { finalFocusEl, getOpeningElement, getTriggerEls } = read()
    if (finalFocusEl === false) return

    const doc = getDoc()
    const contentEl = getContentEl()
    let target = finalFocusEl?.()
    if (!target) {
      const opener = getOpeningElement?.()
      target = isHTMLElement(opener) ? opener : getTriggerEls?.()[0]
    }
    const targets = [target, focusedBeforeOpen, ...inherited, focusedAtOpen]

    const attempt = () => {
      if (isFocusOutside(getFocusedEl(), [contentEl])) return true
      for (const el of targets) {
        if (!el?.isConnected || contains(contentEl, el)) continue
        returnFocusTo(el, getReturnFocusOptions())
        if (getFocusedEl() === el) return true
      }
      return false
    }

    scheduleReturnFocus({ doc, targets, contentEl, attempt })
  }

  /* -----------------------------------------------------------------------------
   * Teardown
   * -----------------------------------------------------------------------------*/

  return (reason?: TeardownReason) => {
    captureFrame.cancel()
    focusFrame.cancel()
    for (let i = cleanups.length - 1; i >= 0; i--) cleanups[i](reason)

    if (reason === "restart") {
      handRestart(getLayerEl(), { focusedBeforeOpen, focusedAtOpen, inherited })
      return
    }

    if (manageFocus && !exitedByTab) returnFocus()
  }
}

function trackTabExit(content: HTMLElement, onExit: (event: FocusEvent, target: HTMLElement) => void) {
  const doc = content.ownerDocument
  const win = getWindow(doc)
  const timer = Timeout.create()
  const frame = AnimationFrame.create()
  let tabKey: KeyboardEvent | undefined

  const stopKeyDown = addGlobalEvent<KeyboardEvent>(content, "keydown", (event) => {
    if (event.key !== "Tab" || event.altKey || event.ctrlKey || event.metaKey) return
    tabKey = event
    timer.start(
      0,
      () => {
        tabKey = undefined
      },
      win,
    )
  })

  const stopFocusOut = addGlobalEvent<FocusEvent>(content, "focusout", (event) => {
    if (!tabKey || tabKey.defaultPrevented || event.relatedTarget) return

    // Tabbing into browser chrome produces no focusin in this document.
    frame.request(() => {
      if (getActiveElement(doc) === doc.body) onExit(event, doc.body)
    }, win)
  })

  return () => {
    timer.cancel()
    frame.cancel()
    stopKeyDown()
    stopFocusOut()
  }
}

function getModalEffects(modal: PopupModal, manageFocus: boolean) {
  return {
    blockPointer: modal === true || modal === "pointer",
    trapFocus: (modal === true || modal === "trap-focus") && manageFocus,
    inert: modal === true,
    lockScroll: modal === true || modal === "pointer",
  }
}

function handRestart(el: Element | null, state: RestartState) {
  if (!el) return
  restarts.set(el, state)
  queueMicrotask(() => restarts.delete(el))
}

function takeRestart(el: Element | null) {
  if (!el) return
  const state = restarts.get(el)
  restarts.delete(el)
  return state
}

function takePendingReturnFocus(doc: Document): MaybeElement[] {
  const pending = pendingReturnFocus.get(doc)
  if (!pending) return []
  pending.cancel()
  pendingReturnFocus.delete(doc)
  return pending.targets
}

interface ReturnFocusRequest {
  doc: Document
  targets: MaybeElement[]
  contentEl: MaybeElement
  attempt: () => boolean
}

function scheduleReturnFocus(request: ReturnFocusRequest) {
  const { doc, attempt } = request
  const previous = pendingReturnFocus.get(doc)
  previous?.cancel()

  const attempts = [attempt, ...(previous?.attempts ?? [])]
  const targets = [...request.targets, ...(previous?.targets ?? [])]
  const contentEls = [request.contentEl, ...(previous?.contentEls ?? [])]

  const cancel = raf(() => {
    pendingReturnFocus.delete(doc)
    if (attempts.some((tryFocus) => tryFocus())) return
    focusNearestControl(targets, contentEls)
  }, getWindow(doc))

  pendingReturnFocus.set(doc, { cancel, attempts, targets, contentEls })
}

function focusNearestControl(targets: MaybeElement[], contentEls: MaybeElement[]) {
  // A target that never takes focus, like a context menu's area, doesn't pass it on
  const lostTarget = targets.find((el) => el?.isConnected && isHiddenOrDisabled(el))
  if (!lostTarget) return

  const nearestEl = getNearestTabbable(lostTarget, { exclude: contentEls })
  if (nearestEl) returnFocusTo(nearestEl, getReturnFocusOptions())
}

function isHiddenOrDisabled(el: HTMLElement) {
  return isElementHidden(el) || el.matches(":disabled")
}

function getReturnFocusOptions() {
  const modality = getInteractionModality()
  return { preventScroll: true, ...(modality && { focusVisible: modality === "keyboard" }) }
}

function compact<T>(items: Array<T | null | undefined>): T[] {
  return items.filter((item): item is T => item != null)
}
