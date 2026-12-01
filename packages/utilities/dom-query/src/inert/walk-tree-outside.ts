import { findControlledElements } from "../controller"
import { globalStore } from "../global-store"
import { isElement, isHTMLElement, isShadowRoot } from "../node"
import { createSharedMutationObserver } from "../observe"

interface Lock {
  pause: VoidFunction
  resume: VoidFunction
}

const shared = globalStore("inert@1", () => ({
  counterMap: new WeakMap<Element, number>(),
  uncontrolledNodes: new WeakMap<Element, boolean>(),
  markerMap: {} as Record<string, WeakMap<Element, number>>,
  lockCount: 0,
  // one stack per document, so a modal in an iframe doesn't pause this one
  lockStacks: new WeakMap<Document, Lock[]>(),
}))

const expandedObserver = /* @__PURE__ */ createSharedMutationObserver({
  attributeFilter: ["aria-expanded"],
  subtree: true,
})

const getHost = (node: Element): Element | null => {
  const root = node.getRootNode()
  return isShadowRoot(root) ? root.host : null
}

// A shadow-root target maps to its outermost host in the parent; `valid` keeps rejected ones out of shadow walks
const correctTargets = (parent: HTMLElement | ShadowRoot, originals: Element[]) => {
  const targets: Element[] = []
  const valid: Element[] = []
  originals.forEach((target) => {
    let node: Element | null = target
    while (node && !parent.contains(node)) node = getHost(node)
    if (node) {
      targets.push(node)
      valid.push(target)
    } else {
      console.error("[zag-js > inertOutside] target", target, "in not contained inside", parent, ". Doing nothing")
    }
  })
  return { targets, valid }
}

// Shadow roots between each target and the parent; a target inside another is skipped since its content stays untouched
const getShadowScopes = (parent: HTMLElement | ShadowRoot, targets: Element[]) => {
  const parentRoot = isShadowRoot(parent) ? parent : parent.getRootNode()
  const scopes = new Map<ShadowRoot, Element[]>()
  targets.forEach((target) => {
    const path: Array<[ShadowRoot, Element]> = []
    let node = target
    let root = node.getRootNode()
    while (isShadowRoot(root) && root !== parentRoot) {
      path.push([root, node])
      node = root.host
      if (targets.some((other) => other.contains(node))) return
      root = node.getRootNode()
    }
    path.forEach(([root, node]) => {
      const scope = scopes.get(root)
      if (scope) scope.push(node)
      else scopes.set(root, [node])
    })
  })
  return scopes
}

export interface WalkTreeOutsideOptions {
  parentNode: HTMLElement | ShadowRoot
  markerName: string
  attribute: "aria-hidden" | "inert"
  followControlledElements?: boolean
}

// live regions keep announcing; `data-inert-ignore` opts out (e.g. a toast group)
const KEEP_SELECTOR =
  'output, status, next-route-announcer, [role="status"], [aria-live], [data-live-announcer], [data-inert-ignore]'
const isIgnoredNode = (node: Element) => node.localName === "script" || node.matches(KEEP_SELECTOR)

const applyAttributeToOthers = (allTargets: Element[], props: WalkTreeOutsideOptions): VoidFunction => {
  const { parentNode, markerName, attribute, followControlledElements = true } = props
  const attributeValue = attribute === "aria-hidden" ? "true" : ""

  // A target can be removed while its lock is paused
  const targets = allTargets.filter((target) => parentNode.contains(target))

  // Without a target, the walk would hide every child of the parent node
  if (!targets.length) return () => {}

  shared.markerMap[markerName] ||= new WeakMap()
  const markerCounter = shared.markerMap[markerName]

  const hiddenNodes: Element[] = []
  const elementsToKeep = new Set<Node>()
  const elementsToStop = new Set<Node>(targets)

  const keep = (el: Node | undefined) => {
    if (!el || elementsToKeep.has(el)) return
    elementsToKeep.add(el)
    keep(el.parentNode!)
  }

  // Kept when nested too; skip ones wrapping a target, or everything around it stays exposed
  parentNode.querySelectorAll(KEEP_SELECTOR).forEach((region) => {
    if (targets.some((target) => target.contains(region) || region.contains(target))) return
    keep(region)
    elementsToStop.add(region)
  })

  targets.forEach((target) => {
    keep(target)
    if (followControlledElements && isHTMLElement(target)) {
      findControlledElements(target, (controlledElement) => {
        keep(controlledElement)
        // Like a target, its own content stays untouched
        elementsToStop.add(controlledElement)
      })
    }
  })

  const deep = (parent: Element | ShadowRoot | null) => {
    if (!parent || elementsToStop.has(parent)) {
      return
    }

    Array.prototype.forEach.call(parent.children, (node: Element) => {
      if (elementsToKeep.has(node)) {
        deep(node)
      } else {
        try {
          if (isIgnoredNode(node)) return
          const alreadyHidden =
            attribute === "aria-hidden" ? node.getAttribute(attribute) === "true" : node.hasAttribute(attribute)
          const counterValue = (shared.counterMap.get(node) || 0) + 1
          const markerValue = (markerCounter.get(node) || 0) + 1

          shared.counterMap.set(node, counterValue)
          markerCounter.set(node, markerValue)
          hiddenNodes.push(node)

          if (counterValue === 1 && alreadyHidden) {
            shared.uncontrolledNodes.set(node, true)
          }

          if (markerValue === 1) {
            node.setAttribute(markerName, "")
          }

          if (!alreadyHidden) {
            node.setAttribute(attribute, attributeValue)
          }
        } catch (e) {
          console.error("[zag-js > inertOutside] cannot operate on ", node, e)
        }
      }
    })
  }

  deep(parentNode)
  elementsToKeep.clear()

  shared.lockCount++

  return () => {
    hiddenNodes.forEach((node) => {
      const counterValue = shared.counterMap.get(node)! - 1
      const markerValue = markerCounter.get(node)! - 1

      shared.counterMap.set(node, counterValue)
      markerCounter.set(node, markerValue)

      if (!counterValue) {
        if (!shared.uncontrolledNodes.has(node)) {
          node.removeAttribute(attribute)
        }
        shared.uncontrolledNodes.delete(node)
      }

      if (!markerValue) {
        node.removeAttribute(markerName)
      }
    })

    shared.lockCount--

    if (!shared.lockCount) {
      shared.counterMap = new WeakMap()
      shared.uncontrolledNodes = new WeakMap()
      shared.markerMap = {}
    }
  }
}

function getLocks(doc: Document) {
  let locks = shared.lockStacks.get(doc)
  if (!locks) shared.lockStacks.set(doc, (locks = []))
  return locks
}

// Only the topmost lock applies, like nested modal dialogs: an earlier one would hide a later one's portal
function addLock(locks: Lock[], lock: Lock) {
  locks[locks.length - 1]?.pause()
  locks.push(lock)
  lock.resume()
}

function removeLock(locks: Lock[], lock: Lock) {
  const index = locks.indexOf(lock)
  if (index === -1) return
  const isTop = index === locks.length - 1
  locks.splice(index, 1)
  // a lock below the top is already paused
  if (!isTop) return
  lock.pause()
  locks[locks.length - 1]?.resume()
}

export const walkTreeOutside = (originalTarget: Element | Element[], props: WalkTreeOutsideOptions): VoidFunction => {
  const { parentNode, attribute, followControlledElements = true } = props
  const originalTargets = Array.isArray(originalTarget) ? originalTarget : [originalTarget]
  const { targets, valid } = correctTargets(parentNode, originalTargets)

  // An invalid target must not pause the active lock
  if (!targets.length) return () => {}

  // The document walk stops at a shadow host, so content beside the target inside it is walked separately
  const scopes = [...getShadowScopes(parentNode, valid)]
  const roots = [parentNode, ...scopes.map(([root]) => root)]

  const hiddenSelector = attribute === "aria-hidden" ? '[aria-hidden="true"]' : "[inert]"

  let undo: VoidFunction | undefined
  let stopObserving: VoidFunction[] = []

  const apply = () => {
    // Apply before undoing, so nodes hidden by both walks keep their attribute
    const prevUndo = undo
    const undos = [
      applyAttributeToOthers(targets, props),
      ...scopes.map(([root, scopeTargets]) => applyAttributeToOthers(scopeTargets, { ...props, parentNode: root })),
    ]
    undo = () => undos.forEach((fn) => fn())
    prevUndo?.()
  }

  const release = () => {
    undo?.()
    undo = undefined
  }

  const lock: Lock = {
    pause() {
      stopObserving.forEach((stop) => stop())
      stopObserving = []
      release()
    },
    resume() {
      apply()
      if (!followControlledElements) return

      // Sync controlled popups when their controllers expand or collapse
      const onChange = (records: readonly MutationRecord[]) => {
        // a controller inside hidden content can't reveal anything
        if (records.some(({ target }) => isElement(target) && !target.closest(hiddenSelector))) apply()
      }
      stopObserving = roots.map((root) => expandedObserver.observe(root, onChange))
    },
  }

  const locks = getLocks(parentNode.ownerDocument!)
  addLock(locks, lock)
  return () => removeLock(locks, lock)
}
