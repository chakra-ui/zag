import {
  getControlledElements,
  hasControllerElements,
  isControlledByExpandedController,
  isControlledElement,
} from "../controller"
import { addDomEvent, getEventTarget } from "../event"
import { globalStore } from "../global-store"
import { contains, getDocument, isDocument } from "../node"
import { getActiveElement, isFocusOutside } from "../focus"
import { getFocusables, getTabbables, getTabIndex, isFocusable, isTabbable } from "../tabbable/tabbable"
import { createSharedMutationObserver } from "../observe"
import { Timeout } from "../timeout"
import { runIfFn } from "@zag-js/utils/functions"
import type {
  ActivateOptions,
  DeactivateOptions,
  FindNextNodeOptions,
  FocusTrapOptions,
  FocusTrapState,
  PauseOptions,
  UnpauseOptions,
} from "./types"

const containerObserver = /* @__PURE__ */ createSharedMutationObserver({
  subtree: true,
  childList: true,
  attributes: true,
  attributeFilter: ["aria-controls", "aria-expanded"],
})

const activeFocusTraps = {
  activateTrap(trapStack: FocusTrap[], trap: FocusTrap) {
    if (trapStack.length > 0) {
      const activeTrap = trapStack[trapStack.length - 1]
      if (activeTrap !== trap) {
        activeTrap.pause()
      }
    }

    const trapIndex = trapStack.indexOf(trap)
    if (trapIndex === -1) {
      trapStack.push(trap)
    } else {
      trapStack.splice(trapIndex, 1)
      trapStack.push(trap)
    }
  },

  deactivateTrap(trapStack: FocusTrap[], trap: FocusTrap, unpauseOptions: UnpauseOptions) {
    const trapIndex = trapStack.indexOf(trap)
    if (trapIndex !== -1) {
      trapStack.splice(trapIndex, 1)
    }

    if (trapStack.length > 0) {
      trapStack[trapStack.length - 1].unpause(unpauseOptions)
    }
  },
}

const sharedTrapStack = globalStore("focus-trap-stack@1", (): FocusTrap[] => [])

export class FocusTrap {
  private trapStack: FocusTrap[]
  private config: FocusTrapOptions
  private doc: Document

  private state: FocusTrapState = {
    containers: [],
    containerGroups: [],
    tabbableGroups: [],
    nodeFocusedBeforeActivation: null,
    mostRecentlyFocusedNode: null,
    active: false,
    paused: false,
    recentNavEvent: undefined,
  }

  private initialFocusTimer = Timeout.create()
  private returnFocusTimer = Timeout.create()

  // Used to only pass `focusVisible` on keyboard-driven return focus.
  private lastInteractionType: "keyboard" | "pointer" = "keyboard"

  private portalContainers = new Set<HTMLElement>()

  private addPortalContainer(controlledElement: HTMLElement) {
    const portalContainer = controlledElement.parentElement

    if (portalContainer && !this.portalContainers.has(portalContainer)) {
      this.portalContainers.add(portalContainer)

      if (this.state.active && !this.state.paused) {
        this.observePortalContainer(portalContainer)
      }
    }
  }

  private observePortalContainer(portalContainer: HTMLElement) {
    this.stopObserving.push(containerObserver.observe(portalContainer, this.handleMutations))
  }

  private updatePortalContainers() {
    if (!this.config.followControlledElements) return

    this.state.containers.forEach((container) => {
      const controlledElements = getControlledElements(container)
      controlledElements.forEach((controlledElement) => {
        this.addPortalContainer(controlledElement)
      })
    })
  }

  get active() {
    return this.state.active
  }

  get paused() {
    return this.state.paused
  }

  constructor(elements: HTMLElement | HTMLElement[], options: FocusTrapOptions) {
    this.trapStack = options.trapStack || sharedTrapStack

    const config: FocusTrapOptions = {
      returnFocusOnDeactivate: true,
      escapeDeactivates: true,
      delayInitialFocus: true,
      followControlledElements: true,
      isKeyForward,
      isKeyBackward,
      ...options,
    }

    this.doc = config.document || getDocument(Array.isArray(elements) ? elements[0] : elements)
    this.config = config

    this.updateContainerElements(elements)
  }

  private findContainerIndex(element: HTMLElement, event?: Event): number {
    const composedPath = typeof event?.composedPath === "function" ? event.composedPath() : undefined
    return this.state.containerGroups.findIndex(
      ({ container, tabbableNodes }) =>
        container.contains(element) ||
        composedPath?.includes(container) ||
        tabbableNodes.find((node) => node === element) ||
        this.isControlledElement(container, element) ||
        this.isPersistentElement(element, event),
    )
  }

  private isControlledElement(container: HTMLElement, element: HTMLElement): boolean {
    if (!this.config.followControlledElements) return false
    return isControlledElement(container, element)
  }

  private isPersistentElement(element: HTMLElement, event?: Event): boolean {
    return !!this.getPersistentElement(element, event)
  }

  private getPersistentElement(element: HTMLElement, event?: Event) {
    const option = this.config.persistentElements
    const elements = typeof option === "function" ? option() : option?.map((getEl) => getEl())
    if (!elements || elements.length === 0) return undefined
    const composedPath = typeof event?.composedPath === "function" ? event.composedPath() : undefined
    return elements.find((el) => contains(el, element) || (el != null && composedPath?.includes(el))) ?? undefined
  }

  private updateTabbableNodes() {
    this.state.containerGroups = this.state.containers.map((container) => {
      const tabbableNodes = getTabbables(container, { getShadowRoot: this.config.getShadowRoot })
      const focusableNodes = getFocusables(container, { getShadowRoot: this.config.getShadowRoot })

      const firstTabbableNode = tabbableNodes[0]
      const lastTabbableNode = tabbableNodes[tabbableNodes.length - 1]

      let posTabIndexesFound = false
      for (let i = 0; i < tabbableNodes.length; i++) {
        if (getTabIndex(tabbableNodes[i]) > 0) {
          posTabIndexesFound = true
          break
        }
      }

      function nextTabbableNode(node: HTMLElement, forward = true) {
        const nodeIdx = tabbableNodes.indexOf(node)

        if (nodeIdx >= 0) {
          return tabbableNodes[nodeIdx + (forward ? 1 : -1)]
        }

        const focusableIdx = focusableNodes.indexOf(node)
        if (focusableIdx < 0) return undefined

        if (forward) {
          for (let i = focusableIdx + 1; i < focusableNodes.length; i++) {
            if (isTabbable(focusableNodes[i])) return focusableNodes[i]
          }
        } else {
          for (let i = focusableIdx - 1; i >= 0; i--) {
            if (isTabbable(focusableNodes[i])) return focusableNodes[i]
          }
        }

        return undefined
      }

      return {
        container,
        tabbableNodes,
        focusableNodes,
        posTabIndexesFound,
        firstTabbableNode,
        lastTabbableNode,
        nextTabbableNode,
      }
    })

    this.state.tabbableGroups = this.state.containerGroups.filter((group) => group.tabbableNodes.length > 0)

    if (this.state.tabbableGroups.length <= 0 && !this.getNodeForOption("fallbackFocus")) {
      throw new Error(
        "Your focus-trap must have at least one container with at least one tabbable node in it at all times",
      )
    }

    if (this.state.containerGroups.find((g) => g.posTabIndexesFound) && this.state.containerGroups.length > 1) {
      throw new Error(
        "At least one node with a positive tabindex was found in one of your focus-trap's multiple containers. Positive tabindexes are only supported in single-container focus-traps.",
      )
    }
  }

  private listenerCleanups: VoidFunction[] = []

  private attachListeners() {
    if (!this.state.active) return

    // There can be only one listening focus trap at a time
    activeFocusTraps.activateTrap(this.trapStack, this)

    this.listenerCleanups.push(
      addDomEvent(this.doc, "focusin", this.handleFocus, true),
      addDomEvent(this.doc, "mousedown", this.handlePointerDown, { capture: true, passive: false }),
      addDomEvent(this.doc, "touchstart", this.handlePointerDown, { capture: true, passive: false }),
      addDomEvent(this.doc, "click", this.handleClick, { capture: true, passive: false }),
      addDomEvent(this.doc, "keydown", this.handleTabKey, { capture: true, passive: false }),
      addDomEvent(this.doc, "keydown", this.handleEscapeKey),
    )

    return this
  }

  private commitInitialFocus() {
    if (this.config.delayInitialFocus) {
      this.initialFocusTimer.start(0, () => this.tryFocus(this.getInitialFocusNode()))
    } else {
      this.tryFocus(this.getInitialFocusNode())
    }

    return this
  }

  private addListeners() {
    if (!this.state.active) return
    this.attachListeners()
    this.commitInitialFocus()
    return this
  }

  private removeListeners() {
    if (!this.state.active) return
    this.listenerCleanups.forEach((cleanup) => cleanup())
    this.listenerCleanups = []
    return this
  }

  private handleFocus = (event: FocusEvent) => {
    const target = getEventTarget(event) as HTMLElement
    const targetContained = this.findContainerIndex(target, event) >= 0

    // In Firefox when you Tab out of an iframe the Document is briefly focused.
    if (targetContained || isDocument(target)) {
      if (targetContained) {
        this.state.mostRecentlyFocusedNode = target
      }
    } else {
      event.stopImmediatePropagation()

      // Focus escapes when a positive-tabindex MRU node tabs forward, or a tabindex=0 one tabs back toward a positive one
      let nextNode
      let navAcrossContainers = true

      if (this.state.mostRecentlyFocusedNode) {
        if (getTabIndex(this.state.mostRecentlyFocusedNode) > 0) {
          const mruContainerIdx = this.findContainerIndex(this.state.mostRecentlyFocusedNode)
          // Can be empty when the MRU node is focusable but not tabbable and another container holds the tabbables
          const { tabbableNodes } = this.state.containerGroups[mruContainerIdx]

          if (tabbableNodes.length > 0) {
            const mruTabIdx = tabbableNodes.findIndex((node) => node === this.state.mostRecentlyFocusedNode)

            if (mruTabIdx >= 0) {
              if (this.config.isKeyForward!(this.state.recentNavEvent!)) {
                if (mruTabIdx + 1 < tabbableNodes.length) {
                  nextNode = tabbableNodes[mruTabIdx + 1]
                  navAcrossContainers = false
                }
              } else {
                if (mruTabIdx - 1 >= 0) {
                  nextNode = tabbableNodes[mruTabIdx - 1]
                  navAcrossContainers = false
                }
              }
            }
          }
        } else {
          // Without a positive tabindex in the trap, focus escaped for another reason: fall back to the MRU node
          if (!this.state.containerGroups.some((g) => g.tabbableNodes.some((n) => getTabIndex(n) > 0))) {
            navAcrossContainers = false
          }
        }
      } else {
        // No MRU node: the trap just activated, so fall back to the initial focus node
        navAcrossContainers = false
      }

      if (navAcrossContainers) {
        nextNode = this.findNextNavNode({
          // Move from the MRU node, not the outside node that took focus
          target: this.state.mostRecentlyFocusedNode,
          isBackward: this.config.isKeyBackward!(this.state.recentNavEvent!),
        })
      }

      if (nextNode) {
        this.tryFocus(nextNode)
      } else {
        this.tryFocus(this.state.mostRecentlyFocusedNode || this.getInitialFocusNode())
      }
    }

    this.state.recentNavEvent = undefined
  }

  private handlePointerDown = (event: MouseEvent | TouchEvent) => {
    this.lastInteractionType = "pointer"

    const target = getEventTarget(event) as HTMLElement

    if (this.findContainerIndex(target, event) >= 0) {
      return
    }

    if (runIfFn(this.config.clickOutsideDeactivates, event)) {
      this.deactivate({ returnFocus: this.config.returnFocusOnDeactivate })
      return
    }

    if (runIfFn(this.config.allowOutsideClick, event)) {
      return
    }

    event.preventDefault()
  }

  private handleClick = (event: MouseEvent) => {
    const target = getEventTarget(event) as HTMLElement

    if (this.findContainerIndex(target, event) >= 0) {
      return
    }

    if (runIfFn(this.config.clickOutsideDeactivates, event)) {
      return
    }

    if (runIfFn(this.config.allowOutsideClick, event)) {
      return
    }

    event.preventDefault()
    event.stopImmediatePropagation()
  }

  private handleTabKey = (event: KeyboardEvent) => {
    this.lastInteractionType = "keyboard"

    if (this.config.isKeyForward!(event) || this.config.isKeyBackward!(event)) {
      this.state.recentNavEvent = event
      const isBackward = this.config.isKeyBackward!(event)

      const destinationNode = this.findNextNavNode({ event, isBackward })
      if (!destinationNode) return

      if (isTabEvent(event)) {
        event.preventDefault()
      }

      // Scroll like a native Tab, which this replaces
      this.tryFocus(destinationNode, { preventScroll: false })
    }
  }

  private handleEscapeKey = (event: KeyboardEvent) => {
    if (isEscapeEvent(event) && runIfFn(this.config.escapeDeactivates, event) !== false) {
      event.preventDefault()
      this.deactivate()
    }
  }

  private stopObserving: VoidFunction[] = []

  private handleMutations = (mutations: readonly MutationRecord[]) => {
    const isFocusedNodeRemoved = mutations.some((mutation) => {
      const removedNodes = Array.from(mutation.removedNodes)
      return removedNodes.some((node) => node === this.state.mostRecentlyFocusedNode)
    })

    if (isFocusedNodeRemoved) {
      this.tryFocus(this.getInitialFocusNode())
    }

    const hasControlledChanges = mutations.some((mutation) => {
      if (
        mutation.type === "attributes" &&
        (mutation.attributeName === "aria-controls" || mutation.attributeName === "aria-expanded")
      ) {
        return true
      }

      if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
        return Array.from(mutation.addedNodes).some((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return false
          const element = node as Element

          if (hasControllerElements(element)) {
            return true
          }

          // An id outside the containers may be portalled controlled content
          if (element.id && !this.state.containers.some((c) => c.contains(element))) {
            return isControlledByExpandedController(element)
          }

          return false
        })
      }

      return false
    })

    if (hasControlledChanges && this.state.active && !this.state.paused) {
      this.updateTabbableNodes()
      this.updatePortalContainers()
    }
  }

  private updateObservedNodes = () => {
    this.stopObserving.forEach((stop) => stop())
    this.stopObserving = []

    if (this.state.active && !this.state.paused) {
      this.state.containers.forEach((container) => {
        this.stopObserving.push(containerObserver.observe(container, this.handleMutations))
      })

      this.portalContainers.forEach((portalContainer) => {
        this.observePortalContainer(portalContainer)
      })
    }
  }

  private getInitialFocusNode = () => {
    let node = this.getNodeForOption("initialFocus", { hasFallback: true })

    if (node === false) {
      return false
    }

    if (node === undefined || (node && !isFocusable(node))) {
      const activeElement = getActiveElement(this.doc)
      if (activeElement && this.findContainerIndex(activeElement) >= 0) {
        node = activeElement
      } else {
        const firstTabbableGroup = this.state.tabbableGroups[0]
        const firstTabbableNode = firstTabbableGroup && firstTabbableGroup.firstTabbableNode

        node = firstTabbableNode || this.getNodeForOption("fallbackFocus")
      }
    } else if (node === null) {
      // A valid selector that matched nothing uses `fallbackFocus`, not the default
      node = this.getNodeForOption("fallbackFocus")
    }

    if (!node) {
      throw new Error("Your focus-trap needs to have at least one focusable element")
    }

    if (!node.isConnected) {
      node = this.getNodeForOption("fallbackFocus")
    }

    if (!node || !node.isConnected) {
      throw new Error("Your focus-trap needs to have at least one focusable element")
    }

    return node
  }

  // Don't override focus that something else (incl. another trap in the stack) claimed since deactivation
  private isSafeToOverrideFocus(): boolean {
    const containers = [this, ...this.trapStack].flatMap((trap) => trap.state.containers)
    return !isFocusOutside(getActiveElement(this.doc), containers)
  }

  private tryFocus = (node: HTMLElement | false | null, focusOptions?: FocusOptions) => {
    if (node === false) return
    if (node === getActiveElement(this.doc)) return
    if (!node || !node.focus) {
      this.tryFocus(this.getInitialFocusNode())
      return
    }

    node.focus({ preventScroll: !!this.config.preventScroll, ...focusOptions })
    // focus() doesn't trigger focusin here, so set the MRU node manually
    this.state.mostRecentlyFocusedNode = node

    if (isSelectableInput(node)) {
      node.select()
    }
  }

  activate(activateOptions?: ActivateOptions) {
    if (this.state.active) {
      return this
    }

    const onActivate = this.getOption(activateOptions, "onActivate")
    const onPostActivate = this.getOption(activateOptions, "onPostActivate")
    const checkCanFocusTrap = this.getOption(activateOptions, "checkCanFocusTrap")

    if (!checkCanFocusTrap) {
      this.updateTabbableNodes()
    }

    this.state.active = true
    this.state.paused = false
    this.state.nodeFocusedBeforeActivation = getActiveElement(this.doc)

    onActivate?.()

    const finishActivation = () => {
      if (checkCanFocusTrap) {
        this.updateTabbableNodes()
      }
      this.addListeners()
      this.updateObservedNodes()
      onPostActivate?.()
    }

    if (checkCanFocusTrap) {
      checkCanFocusTrap(this.state.containers.concat()).then(finishActivation, finishActivation)
      return this
    }

    finishActivation()
    return this
  }

  deactivate = (deactivateOptions?: DeactivateOptions) => {
    if (!this.state.active) return this

    const options = {
      onDeactivate: this.config.onDeactivate,
      onPostDeactivate: this.config.onPostDeactivate,
      checkCanReturnFocus: this.config.checkCanReturnFocus,
      ...deactivateOptions,
    }

    this.initialFocusTimer.cancel()

    this.removeListeners()
    this.state.active = false
    this.state.paused = false
    this.updateObservedNodes()

    activeFocusTraps.deactivateTrap(this.trapStack, this, { moveFocus: deactivateOptions?.returnFocus !== false })

    this.portalContainers.clear()

    const onDeactivate = this.getOption(options, "onDeactivate")
    const onPostDeactivate = this.getOption(options, "onPostDeactivate")
    const checkCanReturnFocus = this.getOption(options, "checkCanReturnFocus")
    const returnFocus = this.getOption(options, "returnFocus", "returnFocusOnDeactivate")

    onDeactivate?.()

    const finishDeactivation = () => {
      this.returnFocusTimer.start(0, () => {
        // re-activated in the meantime: focus belongs inside again
        if (returnFocus && !this.state.active && this.isSafeToOverrideFocus()) {
          const returnFocusNode = this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation)
          const focusOptions: FocusOptions | undefined =
            this.lastInteractionType === "keyboard" ? { focusVisible: true } : undefined
          this.tryFocus(returnFocusNode, focusOptions)
        }
        onPostDeactivate?.()
      })
    }

    if (returnFocus && checkCanReturnFocus) {
      const returnFocusNode = this.getReturnFocusNode(this.state.nodeFocusedBeforeActivation)
      checkCanReturnFocus(returnFocusNode).then(finishDeactivation, finishDeactivation)
      return this
    }

    finishDeactivation()
    return this
  }

  pause = (pauseOptions?: PauseOptions) => {
    if (this.state.paused || !this.state.active) {
      return this
    }

    const onPause = this.getOption(pauseOptions, "onPause")
    const onPostPause = this.getOption(pauseOptions, "onPostPause")

    this.state.paused = true
    onPause?.()

    this.removeListeners()
    this.updateObservedNodes()

    onPostPause?.()
    return this
  }

  unpause = (unpauseOptions?: UnpauseOptions) => {
    if (!this.state.paused || !this.state.active) {
      return this
    }

    const onUnpause = this.getOption(unpauseOptions, "onUnpause")
    const onPostUnpause = this.getOption(unpauseOptions, "onPostUnpause")

    this.state.paused = false
    onUnpause?.()

    // Best-effort: container may transiently have nothing focusable (e.g. mid re-render).
    try {
      this.updateTabbableNodes()
    } catch {}

    this.attachListeners()

    if (unpauseOptions?.moveFocus !== false) {
      try {
        this.commitInitialFocus()
      } catch {}
    }

    this.updateObservedNodes()

    onPostUnpause?.()
    return this
  }

  updateContainerElements = (containerElements: HTMLElement | HTMLElement[]) => {
    this.state.containers = Array.isArray(containerElements)
      ? containerElements.filter(Boolean)
      : [containerElements].filter(Boolean)

    if (this.state.active) {
      this.updateTabbableNodes()
    }

    this.updateObservedNodes()

    return this
  }

  private getReturnFocusNode = (previousActiveElement: HTMLElement | null) => {
    const node = this.getNodeForOption("setReturnFocus", {
      params: [previousActiveElement],
    })
    return node ? node : node === false ? false : previousActiveElement
  }

  private getOption = (
    configOverrideOptions: any,
    optionName: keyof any,
    configOptionName?: keyof FocusTrapOptions,
  ) => {
    return configOverrideOptions && configOverrideOptions[optionName] !== undefined
      ? configOverrideOptions[optionName]
      : // @ts-expect-error
        this.config[configOptionName || optionName]
  }

  private getNodeForOption = (
    optionName: keyof FocusTrapOptions,
    { hasFallback = false, params = [] }: { hasFallback?: boolean | undefined; params?: any[] | undefined } = {},
  ) => {
    let optionValue: any = this.config[optionName]
    if (typeof optionValue === "function") optionValue = optionValue(...params)
    if (optionValue === true) optionValue = undefined
    if (!optionValue) {
      if (optionValue === undefined || optionValue === false) {
        return optionValue
      }
      throw new Error(`\`${optionName}\` was specified but was not a node, or did not return a node`)
    }

    let node = optionValue

    if (typeof optionValue === "string") {
      try {
        node = this.doc.querySelector(optionValue)
      } catch (err: any) {
        throw new Error(`\`${optionName}\` appears to be an invalid selector; error="${err.message}"`)
      }

      if (!node) {
        if (!hasFallback) {
          throw new Error(`\`${optionName}\` as selector refers to no known node`)
        }
      }
    }

    return node
  }

  private findNextNavNode = (opts: FindNextNodeOptions) => {
    const { event, isBackward = false } = opts
    // @ts-expect-error
    const target = opts.target || (getEventTarget(event) as HTMLElement)

    this.updateTabbableNodes()

    let destinationNode = null

    // Focus on a persistent element's own root, like a toast region reached by its hotkey, enters it
    const persistentEl =
      isFocusable(target) && !isTabbable(target) && !this.state.containers.some((c) => c.contains(target))
        ? this.getPersistentElement(target, event)
        : undefined
    if (persistentEl) {
      const tabbables = getTabbables(persistentEl as HTMLElement, { getShadowRoot: this.config.getShadowRoot })
      const entry = isBackward ? tabbables[tabbables.length - 1] : tabbables[0]
      if (entry) return entry
    }

    if (this.state.tabbableGroups.length > 0) {
      // The target may be the container itself when it has tabindex=-1 and got initial focus
      const containerIndex = this.findContainerIndex(target, event)
      const containerGroup = containerIndex >= 0 ? this.state.containerGroups[containerIndex] : undefined

      if (containerIndex < 0) {
        // Focus escaped the trap: bring it back to the last or first node
        if (isBackward) {
          destinationNode = this.state.tabbableGroups[this.state.tabbableGroups.length - 1].lastTabbableNode
        } else {
          destinationNode = this.state.tabbableGroups[0].firstTabbableNode
        }
      } else if (isBackward) {
        let startOfGroupIndex = this.state.tabbableGroups.findIndex(
          ({ firstTabbableNode }) => target === firstTabbableNode,
        )

        if (
          startOfGroupIndex < 0 &&
          (containerGroup?.container === target ||
            (isFocusable(target) && !isTabbable(target) && !containerGroup?.nextTabbableNode(target, false)))
        ) {
          // Container or a trailing non-tabbable node: treat it as the group's first tabbable node
          startOfGroupIndex = containerIndex
        }

        if (startOfGroupIndex >= 0) {
          const destinationGroupIndex =
            startOfGroupIndex === 0 ? this.state.tabbableGroups.length - 1 : startOfGroupIndex - 1

          const destinationGroup = this.state.tabbableGroups[destinationGroupIndex]

          destinationNode = destinationGroup.lastTabbableNode
        } else if (!isTabEvent(event)) {
          // Custom nav keys: move within the group manually
          destinationNode = containerGroup?.nextTabbableNode(target, false)
        }
      } else {
        let lastOfGroupIndex = this.state.tabbableGroups.findIndex(
          ({ lastTabbableNode }) => target === lastTabbableNode,
        )

        if (
          lastOfGroupIndex < 0 &&
          (containerGroup?.container === target ||
            (isFocusable(target) && !isTabbable(target) && !containerGroup?.nextTabbableNode(target)))
        ) {
          // Container or a trailing non-tabbable node: treat it as the group's last tabbable node
          lastOfGroupIndex = containerIndex
        }

        if (lastOfGroupIndex >= 0) {
          const destinationGroupIndex =
            lastOfGroupIndex === this.state.tabbableGroups.length - 1 ? 0 : lastOfGroupIndex + 1

          const destinationGroup = this.state.tabbableGroups[destinationGroupIndex]

          destinationNode = destinationGroup.firstTabbableNode
        } else if (!isTabEvent(event)) {
          // Custom nav keys: move within the group manually
          destinationNode = containerGroup?.nextTabbableNode(target)
        }
      }
    } else {
      destinationNode = this.getNodeForOption("fallbackFocus")
    }

    return destinationNode
  }
}

const isKeyboardEvent = (event: Event | undefined): event is KeyboardEvent => event?.type === "keydown"
const isTabEvent = (event: Event | undefined) => isKeyboardEvent(event) && event?.key === "Tab"

const isKeyForward = (e: Event) => isKeyboardEvent(e) && e.key === "Tab" && !e?.shiftKey
const isKeyBackward = (e: Event) => isKeyboardEvent(e) && e.key === "Tab" && e?.shiftKey

const isEscapeEvent = (event: KeyboardEvent) => !event.isComposing && event.key === "Escape"

const isSelectableInput = (node: HTMLElement): node is HTMLInputElement =>
  node.localName === "input" && "select" in node && typeof node.select === "function"
