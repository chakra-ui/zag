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
      console.error("[zag-js > inertOutside] target", target, "is not contained inside", parent, ". Doing nothing")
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
  attribute: "aria-hidden" | "inert"
  followControlledElements?: boolean
}

// live regions keep announcing (alert, log and status are live without `aria-live`);
// `data-inert-ignore` opts out content that can't register a persistent layer
const KEEP_SELECTOR =
  'output, next-route-announcer, [role="alert"], [role="log"], [role="status"], [aria-live]:not([aria-live="off" i]), [data-live-announcer], [data-inert-ignore]'
const isIgnoredNode = (node: Element) => node.localName === "script" || node.matches(KEEP_SELECTOR)

const applyAttributeToOthers = (allTargets: Element[], props: WalkTreeOutsideOptions): VoidFunction => {
  const { parentNode, attribute, followControlledElements = true } = props
  const attributeValue = attribute === "aria-hidden" ? "true" : ""

  // A target can be removed while its lock is paused
  const targets = allTargets.filter((target) => parentNode.contains(target))

  // Without a target, the walk would hide every child of the parent node
  if (!targets.length) return () => {}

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

          shared.counterMap.set(node, counterValue)
          hiddenNodes.push(node)

          if (counterValue === 1 && alreadyHidden) {
            shared.uncontrolledNodes.set(node, true)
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

      shared.counterMap.set(node, counterValue)

      if (!counterValue) {
        if (!shared.uncontrolledNodes.has(node)) {
          node.removeAttribute(attribute)
        }
        shared.uncontrolledNodes.delete(node)
      }
    })

    shared.lockCount--

    if (!shared.lockCount) {
      shared.counterMap = new WeakMap()
      shared.uncontrolledNodes = new WeakMap()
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

export interface WalkTreeOutsideCleanup {
  (): void
  /** Re-reads the targets and re-applies while this walk is active */
  refresh: VoidFunction
}

export const walkTreeOutside = (
  originalTarget: Element | Element[] | (() => Element[]),
  props: WalkTreeOutsideOptions,
): WalkTreeOutsideCleanup => {
  const { parentNode, attribute, followControlledElements = true } = props
  const readTargets = () => {
    const value = typeof originalTarget === "function" ? originalTarget() : originalTarget
    return Array.isArray(value) ? value : [value]
  }

  // An invalid target must not pause the active lock
  if (!correctTargets(parentNode, readTargets()).targets.length) return Object.assign(() => {}, { refresh() {} })

  const hiddenSelector = attribute === "aria-hidden" ? '[aria-hidden="true"]' : "[inert]"

  let undo: VoidFunction | undefined
  const observed = new Map<Node, VoidFunction>()

  const apply = () => {
    const { targets, valid } = correctTargets(parentNode, readTargets())
    // the document walk stops at a shadow host, so walk its content separately
    const scopes = [...getShadowScopes(parentNode, valid)]
    // Apply before undoing, so nodes hidden by both walks keep their attribute
    const prevUndo = undo
    const undos = [
      applyAttributeToOthers(targets, props),
      ...scopes.map(([root, scopeTargets]) => applyAttributeToOthers(scopeTargets, { ...props, parentNode: root })),
    ]
    undo = () => undos.forEach((fn) => fn())
    prevUndo?.()
    return scopes.map(([root]) => root)
  }

  // Sync controlled popups when their controllers expand or collapse
  const onChange = (records: readonly MutationRecord[]) => {
    // a controller inside hidden content can't reveal anything
    if (records.some(({ target }) => isElement(target) && !target.closest(hiddenSelector))) sync()
  }

  // a re-apply can add or drop shadow roots, so the observed roots follow it
  const sync = () => {
    const scopeRoots = apply()
    if (!followControlledElements) return
    const roots = new Set<Node>([parentNode, ...scopeRoots])
    observed.forEach((stop, root) => {
      if (roots.has(root)) return
      stop()
      observed.delete(root)
    })
    roots.forEach((root) => {
      if (!observed.has(root)) observed.set(root, expandedObserver.observe(root, onChange))
    })
  }

  const lock: Lock = {
    pause() {
      observed.forEach((stop) => stop())
      observed.clear()
      undo?.()
      undo = undefined
    },
    resume: sync,
  }

  const locks = getLocks(parentNode.ownerDocument!)
  addLock(locks, lock)
  return Object.assign(() => removeLock(locks, lock), {
    refresh() {
      if (undo) sync()
    },
  })
}
