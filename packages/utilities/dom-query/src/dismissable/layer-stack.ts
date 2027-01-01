import { globalStore } from "../global-store"
import { contains, getWindow } from "../node"
import { nextTick } from "../raf"
import { isEqual } from "@zag-js/utils/object"
import type { DismissDetails, LayerDismissDetails } from "./dismiss-reason"

export type LayerType = "dialog" | "popover" | "menu" | "listbox" | (string & {})

export interface LayerSnapshot {
  active: boolean
  type: LayerType
  index: number
  nested: boolean
  hasNested: boolean
  nestedCount: number
  /** Whether it blocks pointer events on the page, as a modal does */
  blocking: boolean
  /** Whether a layer above it blocks its pointer events */
  blocked: boolean
}

export interface Layer {
  /** Assigned on first registration unless given */
  id?: string | undefined
  /** The owner's id, `null` for top level, or omitted to infer it */
  parentId?: string | null | undefined
  /** Set when `parentId` was given, so adoption leaves it alone */
  explicitParent?: boolean | undefined
  /** Layers sharing a group are peers, not ancestors. Used by menubar menus. */
  group?: string | undefined
  /** Elements the layer opened from. When set, it nests only in a layer containing one. */
  origins?: Array<Element | null | undefined> | undefined
  /** Whether a parent closing can take it along */
  isDismissable?: ((details: DismissDetails) => boolean) | undefined
  dismiss: (details: LayerDismissDetails) => void
  node: HTMLElement
  type: LayerType
  pointerBlocking?: boolean | (() => boolean) | undefined
  /** Whether Android's Back closes it, through a close watcher */
  closeWatcher?: boolean | undefined
  onLayerChange?: ((snapshot: LayerSnapshot) => void) | undefined
  snapshot?: LayerSnapshot | undefined
}

type PendingReattach = Pick<Layer, "id" | "parentId" | "explicitParent"> & { index: number }

const shared = globalStore("layer-stack@2", () => ({
  layers: [] as Layer[],
  persistentLayers: [] as HTMLElement[],
  closingAncestors: new Set<string>(),
  dismissing: new WeakSet<HTMLElement>(),
  pendingReattach: new Map<HTMLElement, PendingReattach>(),
  layerId: 0,
  cancelClosingAncestors: undefined as VoidFunction | undefined,
  listeners: new Set<VoidFunction>(),
}))

/** Resolved on read, so a layer's blocking can change without re-registering it. */
export function isPointerBlocking(layer: Pick<Layer, "pointerBlocking">): boolean {
  const value = layer.pointerBlocking
  return typeof value === "function" ? value() : !!value
}

function indexById(layers: Layer[]) {
  const byId = new Map<string, Layer>()
  for (const layer of layers) if (layer.id && !byId.has(layer.id)) byId.set(layer.id, layer)
  return byId
}

/** Ancestor ids, nearest first. Stops at a cycle. */
function* ancestorIds(layer: Layer, byId: Map<string, Layer>) {
  const seen = new Set<string>()
  let parentId = layer.parentId
  while (parentId && !seen.has(parentId)) {
    seen.add(parentId)
    yield parentId
    parentId = byId.get(parentId)?.parentId
  }
}

export const layerStack = {
  get layers() {
    return shared.layers
  },
  /** Surfaces like a toast region that stay usable over every popup */
  get persistentLayers() {
    return shared.persistentLayers
  },
  /** Ids of layers whose descendant just closed */
  get closingAncestors() {
    return shared.closingAncestors
  },
  /** Descendants queued to close with their ancestor. A new layer can't nest in them */
  get dismissing() {
    return shared.dismissing
  },
  get pendingReattach() {
    return shared.pendingReattach
  },
  count(): number {
    return this.layers.length
  },
  topMostPointerBlockingIndex(): number {
    for (let i = this.count() - 1; i >= 0; i--) {
      if (isPointerBlocking(this.layers[i])) return i
    }
    return -1
  },
  topMostPointerBlockingLayer(): Layer | undefined {
    return this.layers[this.topMostPointerBlockingIndex()]
  },
  hasPointerBlockingLayer(): boolean {
    return this.topMostPointerBlockingIndex() !== -1
  },
  isBelowPointerBlockingLayer(node: HTMLElement) {
    return this.indexOf(node) < this.topMostPointerBlockingIndex()
  },
  /** Topmost within the node's own document */
  isTopMost(node: HTMLElement | null) {
    if (!node) return false
    for (let i = this.count() - 1; i >= 0; i--) {
      const layer = this.layers[i]
      if (layer.node.ownerDocument === node.ownerDocument) return layer.node === node
    }
    return false
  },
  layerFor(node: HTMLElement | null): Layer | undefined {
    return this.layers.find((layer) => layer.node === node)
  },
  parentFor(layer: Layer): Layer | undefined {
    const origins = layer.origins?.filter(Boolean)
    const descendants = new Set(layer.id ? this.descendantsOf(layer.id) : [])
    for (let i = this.count() - 1; i >= 0; i--) {
      const candidate = this.layers[i]
      if (this.dismissing.has(candidate.node) || descendants.has(candidate)) continue
      if (!origins || origins.some((origin) => contains(candidate.node, origin))) return candidate
    }
    return undefined
  },
  /** Top-level layers that opened from inside the new layer become its children. */
  adopt(layer: Layer): Layer[] {
    if (!layer.origins) return []
    const ancestors = new Set(ancestorIds(layer, indexById(this.layers)))
    const adopted = this.layers.filter(
      (other) =>
        !other.parentId &&
        !other.explicitParent &&
        !ancestors.has(other.id!) &&
        other.origins?.some((origin) => origin && origin !== layer.node && contains(layer.node, origin)),
    )
    adopted.forEach((child) => (child.parentId = layer.id))
    return adopted
  },
  isValidParent(id: string, parentId: string | null) {
    if (parentId === null) return true
    if (parentId === id) return false
    const parent = this.layers.find((layer) => layer.id === parentId)
    if (!parent) return true
    return ![...ancestorIds(parent, indexById(this.layers))].includes(id)
  },
  /** Layers whose ancestors include `id`, in stack order */
  descendantsOf(id: string) {
    const byId = indexById(this.layers)
    return this.layers.filter((layer) => [...ancestorIds(layer, byId)].includes(id))
  },
  /** The most recently added layer in the same group, if any. */
  peerFor(group: string): Layer | undefined {
    for (let i = this.count() - 1; i >= 0; i--) {
      if (this.layers[i].group === group) return this.layers[i]
    }
    return undefined
  },
  /** Descendants, shallowest first, so a cascade dismisses parents before their own children. */
  getNestedLayers(node: HTMLElement) {
    const id = this.layerFor(node)?.id
    if (!id) return []
    const byId = indexById(this.layers)
    const depth = new Map<Layer, number>()
    for (const layer of this.layers) {
      let level = 0
      for (const ancestorId of ancestorIds(layer, byId)) {
        level++
        if (ancestorId !== id) continue
        depth.set(layer, level)
        break
      }
    }
    return [...depth.keys()].sort((a, b) => depth.get(a)! - depth.get(b)!)
  },
  isInNestedLayer(node: HTMLElement, target: HTMLElement | EventTarget | null) {
    return this.getNestedLayers(node).some((layer) => contains(layer.node, target))
  },
  /** Focus leaving a closing descendant shouldn't dismiss its ancestors. */
  isClosingAncestor(node: HTMLElement) {
    const id = this.layerFor(node)?.id
    return !!id && this.closingAncestors.has(id)
  },
  isInPersistentLayer(target: HTMLElement | EventTarget | null) {
    return this.persistentLayers.some((node) => contains(node, target))
  },
  add(layer: Layer) {
    // Strict Mode can register the same node twice
    const existingIndex = this.indexOf(layer.node)
    const existing = existingIndex !== -1 ? this.layers[existingIndex] : undefined

    const pending = this.pendingReattach.get(layer.node)

    if (existing) {
      // Keeps its parent; `undefined` means top level
      layer.id ??= existing.id
      layer.parentId = existing.parentId
      layer.explicitParent = existing.explicitParent
    } else if (pending) {
      layer.id ??= pending.id
      layer.parentId = pending.parentId
      layer.explicitParent = pending.explicitParent
    } else {
      layer.id ??= `layer-${++shared.layerId}`
      layer.explicitParent = layer.parentId !== undefined && this.isValidParent(layer.id, layer.parentId)
      if (!layer.explicitParent) {
        const peer = layer.group ? this.peerFor(layer.group) : undefined
        const inferred = peer ? peer.parentId : this.parentFor(layer)?.id
        layer.parentId = inferred && this.isValidParent(layer.id, inferred) ? inferred : undefined
      }
    }

    // children can register first: adopt inferred ones, then sit below every descendant
    if (!existing && !pending) this.adopt(layer)
    const descendants = existing || pending ? [] : this.descendantsOf(layer.id!)

    if (existing) {
      // In place, so a parent re-registering doesn't rise above its children
      this.layers[existingIndex] = layer
    } else if (pending) {
      this.pendingReattach.delete(layer.node)
      this.layers.splice(Math.min(pending.index, this.count()), 0, layer)
    } else if (descendants.length) {
      // Below its children, so the innermost stays topmost
      this.layers.splice(this.indexOf(descendants[0].node), 0, layer)
    } else {
      this.layers.push(layer)
    }

    this.syncLayers()
  },
  addPersistentLayer(node: HTMLElement) {
    if (this.persistentLayers.includes(node)) return
    this.persistentLayers.push(node)
    this.notify()
  },
  remove(node: HTMLElement, options?: { reattach?: boolean }) {
    const index = this.indexOf(node)
    if (index < 0) return

    const layer = this.layers[index]

    if (options?.reattach) {
      // Re-added right after, so descendants stay
      this.pendingReattach.set(node, {
        id: layer.id,
        parentId: layer.parentId,
        explicitParent: layer.explicitParent,
        index,
      })
    } else {
      for (const id of ancestorIds(layer, indexById(this.layers))) this.closingAncestors.add(id)
      // One timer per burst, outlasting deferred focusin handlers
      shared.cancelClosingAncestors?.()
      shared.cancelClosingAncestors = nextTick(() => {
        shared.cancelClosingAncestors = undefined
        this.closingAncestors.clear()
      }, getWindow(node))

      this.dismissing.delete(node)

      // Deferred, so descendants unmounting in the same pass aren't dismissed
      const nested = this.getNestedLayers(node)
      nested.forEach((layer) => this.dismissing.add(layer.node))
      if (nested.length) queueMicrotask(() => nested.forEach((layer) => this.dismiss(layer.node, node)))

      // A child that refuses to close stays nested in this layer's parent
      for (const child of this.layers) {
        if (child.parentId === layer.id) child.parentId = layer.parentId
      }
    }

    this.layers.splice(index, 1)

    if (layer.snapshot) {
      publishSnapshot(layer, { ...layer.snapshot, active: false, blocking: false, blocked: false })
    }

    this.syncLayers()
  },
  removePersistentLayer(node: HTMLElement) {
    const index = this.persistentLayers.indexOf(node)
    if (index < 0) return
    this.persistentLayers.splice(index, 1)
    this.notify()
  },
  syncLayers() {
    // One walk per chain; per-layer lookups scaled as n^4
    const byId = indexById(this.layers)
    const nestedCounts = new Map<string | undefined, number>()
    const nestedInSameType = new Set<Layer>()
    for (const layer of this.layers) {
      for (const parentId of ancestorIds(layer, byId)) {
        const parent = byId.get(parentId)
        if (!parent) break
        if (parent.type !== layer.type) continue
        nestedCounts.set(parentId, (nestedCounts.get(parentId) ?? 0) + 1)
        nestedInSameType.add(layer)
      }
    }
    const highestBlockingIndex = this.topMostPointerBlockingIndex()

    this.layers.forEach((layer, index) => {
      const nestedCount = nestedCounts.get(layer.id) ?? 0
      const snapshot: LayerSnapshot = {
        active: true,
        type: layer.type,
        index,
        nested: nestedInSameType.has(layer),
        hasNested: nestedCount > 0,
        nestedCount,
        blocking: isPointerBlocking(layer),
        blocked: index < highestBlockingIndex,
      }

      if (!isEqual(layer.snapshot, snapshot)) {
        publishSnapshot(layer, snapshot)
      }
    })

    this.notify()
  },
  notify() {
    shared.listeners.forEach((fn) => fn())
  },
  /** Called after every registration change */
  subscribe(fn: VoidFunction): VoidFunction {
    shared.listeners.add(fn)
    return () => shared.listeners.delete(fn)
  },
  indexOf(node: HTMLElement | undefined) {
    return this.layers.findIndex((layer) => layer.node === node)
  },
  dismiss(node: HTMLElement, parent?: HTMLElement) {
    const index = this.indexOf(node)
    if (index === -1) return

    const layer = this.layers[index]
    const details: LayerDismissDetails = {
      reason: "parent-close",
      target: parent ?? null,
      focusable: false,
      contextmenu: false,
    }
    if (layer.isDismissable && !layer.isDismissable(details)) this.dismissing.delete(node)
    else layer.dismiss(details)
    // `remove` syncs after the cascade
  },
}

function publishSnapshot(layer: Layer, snapshot: LayerSnapshot) {
  layer.snapshot = snapshot
  layer.onLayerChange?.(snapshot)
}
