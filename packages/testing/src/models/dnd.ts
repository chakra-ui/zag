import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, Point, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("dnd", "root")
const draggable = partSelector("dnd", "draggable")
const dropTarget = partSelector("dnd", "drop-target")
// A drop target that isn't draggable itself, like a tree row with a handle
const row = `${draggable}, ${dropTarget}:not(${draggable}, :has(${draggable}))`
const dropIndicator = partSelector("dnd", "drop-indicator")

export type DropPlacement = "before" | "after" | "on"

export interface DropPointOptions extends TextMatchOptions {
  /** Which edge of the drop target to point at, or `on` for its middle. @default "before" */
  placement?: DropPlacement | undefined
}

export interface MovePointerOptions extends DropPointOptions {
  /** Px away from that point, like sideways to change the level in a tree */
  offset?: Partial<Point> | undefined
}

export interface DragItemToOptions extends DropPointOptions {
  /** Pointer moves between press and release. @default 5 */
  steps?: number | undefined
}

/** Drives drag and drop. Items are draggables, found by their text: see `TextMatch` */
export class DndModel extends Model {
  static readonly anchor = root
  readonly component = "Dnd"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: draggable })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `item(${formatTextMatch(label)})`,
      css: draggable,
      text: label,
      ...options,
    })
  }

  /** The handle inside the item, or inside a drop target that only its handle can drag */
  dragHandle(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `dragHandle(${formatTextMatch(label)})`
    const from = this.find({
      from: this.rootPart,
      name: `row(${formatTextMatch(label)})`,
      css: row,
      text: label,
      ...options,
    })
    return this.find({ from, name, css: partSelector("dnd", "drag-handle") })
  }

  dropTarget(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `dropTarget(${formatTextMatch(label)})`,
      css: dropTarget,
      text: label,
      ...options,
    })
  }

  get dropIndicators() {
    return this.find({ from: this.rootPart, name: "dropIndicators", css: dropIndicator })
  }

  get dragPreview() {
    return this.find({ from: this.rootPart, name: "dragPreview", css: partSelector("dnd", "drag-preview") })
  }

  protected parts() {
    return { root: this.rootPart, items: this.items, dragPreview: this.dragPreview }
  }

  // From the drop target's top-left corner, just inside the edge so the placement is unambiguous
  private dropPoint(box: { width: number; height: number }, placement: DropPlacement) {
    const y = { before: 3, on: box.height / 2, after: box.height - 3 }[placement]
    return { x: box.width / 2, y }
  }

  // An item without a handle is dragged from anywhere on it
  private async grip(label: TextMatch, options: TextMatchOptions) {
    const handle = this.dragHandle(label, options)
    const item = this.item(label, options)
    const isWholeItem = (await this.first(item)) && !(await this.first(handle))
    const grip = isWholeItem ? item : handle
    await this.waitFor(grip)
    return grip
  }

  // Actions

  /** Clicks the item, like to select it before a multi-item drag */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({ target: this.item(label, options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusDragHandle(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusDragHandle",
      args: [label],
      run: async () => {
        await this.waitFor(this.dragHandle(label, options))
        await this.driver.focus(this.dragHandle(label, options))
      },
    })
  }

  /** Drags the item with a pointer, by its handle if it has one, and releases it on the drop target */
  dragItemTo(label: TextMatch, target: TextMatch, options: DragItemToOptions = {}) {
    const { placement = "before", steps = 5 } = options
    return this.act({
      name: "dragItemTo",
      args: placement === "before" ? [label, target] : [label, target, { placement }],
      run: async () => {
        const drop = this.dropTarget(target, options)
        await this.waitFor(drop)
        const handle = await this.grip(label, options)
        const [from, to] = await Promise.all([this.driver.box(handle), this.driver.box(drop)])
        if (!from || !to) throw new Error("drag handle or drop target has no box")
        const point = this.dropPoint(to, placement)
        await this.driver.drag(handle, {
          from: { x: from.width / 2, y: from.height / 2 },
          to: { x: to.x + point.x - from.x, y: to.y + point.y - from.y },
          steps,
        })
      },
    })
  }

  /** Presses the item's handle and leaves the pointer down, until `releasePointer` */
  pressDragHandle(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "pressDragHandle",
      args: [label],
      run: async () => {
        const handle = this.dragHandle(label, options)
        await this.waitFor(handle)
        await this.driver.movePointerTo(handle)
        await this.driver.pressPointer()
      },
    })
  }

  /** Moves the pointer straight to the drop target, without crossing what's between */
  movePointerTo(target: TextMatch, options: MovePointerOptions = {}) {
    const { placement = "before", offset } = options
    return this.act({
      name: "movePointerTo",
      args: placement === "before" && !offset ? [target] : [target, { placement, ...(offset && { offset }) }],
      run: async () => {
        const drop = this.dropTarget(target, options)
        await this.waitFor(drop)
        const box = await this.driver.box(drop)
        if (!box) throw new Error("drop target has no box")
        const point = this.dropPoint(box, placement)
        const position = { x: point.x + (offset?.x ?? 0), y: point.y + (offset?.y ?? 0) }
        await this.driver.movePointerTo(drop, { position })
      },
    })
  }

  // Grabbers

  /** Text of every item, in document order */
  async grabItems(): Promise<string[]> {
    return (await this.driver.snapshot(this.items)).map((el) => el.text)
  }

  async grabIsDragging() {
    return (await this.first(this.rootPart))?.attrs["data-dragging"] != null
  }

  /** The item and edge the active drop indicator points at, or `null` */
  async grabActiveDropIndicator(): Promise<{ label: string; placement: string } | null> {
    const [indicators, items] = await Promise.all([
      this.driver.snapshot(this.dropIndicators),
      this.driver.snapshot(this.items),
    ])
    const active = indicators.find((el) => el.attrs["data-active"] != null)
    if (!active) return null
    const item = items.find((el) => el.attrs["data-value"] === active.attrs["data-value"])
    return { label: item?.text ?? "", placement: active.attrs["data-placement"] }
  }

  /** The drop target the pointer or keyboard is over, and on which edge, or `null` */
  async grabActiveDropTarget(): Promise<{ label: string; placement: string } | null> {
    const targets = await this.driver.snapshot(this.find({ from: this.rootPart, name: "dropTargets", css: dropTarget }))
    const over = targets.find((el) => el.attrs["data-drop-target"] != null)
    return over ? { label: over.text, placement: over.attrs["data-drop-placement"] } : null
  }

  // Assertions

  /** The items' text, in this order */
  seeItems(labels: string[]) {
    return this.see({
      name: "seeItems",
      args: [labels],
      check: async () => {
        const actual = await this.grabItems()
        return {
          pass: JSON.stringify(actual) === JSON.stringify(labels),
          actual: `items are ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  seeIsDragging() {
    return this.see({
      name: "seeIsDragging",
      check: async () => ({ pass: await this.grabIsDragging(), actual: "root has no data-dragging" }),
    })
  }

  dontSeeIsDragging() {
    return this.see({
      name: "dontSeeIsDragging",
      check: async () => ({ pass: !(await this.grabIsDragging()), actual: "root has data-dragging" }),
    })
  }

  seeItemIsDragging(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDragging",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: el?.attrs["data-dragging"] != null, actual: el ? "item is not dragging" : "item not found" }
      },
    })
  }

  seeDragHandleIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeDragHandleIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.dragHandle(label, options))
        return { pass: !!el?.focused, actual: el ? "drag handle is not focused" : "drag handle is not rendered" }
      },
    })
  }

  dontSeeDragHandleIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeDragHandleIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.dragHandle(label, options))
        return { pass: !!el && !el.focused, actual: el ? "drag handle is focused" : "drag handle is not rendered" }
      },
    })
  }

  /** The drop indicator on this edge of the item is the active one */
  seeDropIndicator(label: string, placement: DropPlacement) {
    return this.see({
      name: "seeDropIndicator",
      args: [label, placement],
      check: async () => {
        const actual = await this.grabActiveDropIndicator()
        return {
          pass: actual?.label === label && actual.placement === placement,
          actual: `active drop indicator is ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  /** The active drop indicator is at this depth of the tree, from 1 */
  seeDropDepth(depth: number) {
    return this.see({
      name: "seeDropDepth",
      args: [depth],
      check: async () => {
        const indicators = await this.driver.snapshot(this.dropIndicators)
        const actual = indicators.find((el) => el.attrs["data-active"] != null)?.attrs["data-depth"]
        return { pass: actual === String(depth), actual: actual ? `depth is ${actual}` : "no drop indicator is active" }
      },
    })
  }

  /** The drop target is the one being dragged over, at this placement */
  seeDropTargetIsOver(label: string, placement: DropPlacement) {
    return this.see({
      name: "seeDropTargetIsOver",
      args: [label, placement],
      check: async () => {
        const actual = await this.grabActiveDropTarget()
        return {
          pass: actual?.label === label && actual.placement === placement,
          actual: `active drop target is ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  /** The drag preview is visible and shows `text` */
  seeDragPreview(text: string) {
    return this.see({
      name: "seeDragPreview",
      args: [text],
      check: async () => {
        const el = await this.first(this.dragPreview)
        return {
          pass: !!el?.visible && el.text.includes(text),
          actual: el?.visible ? `drag preview shows ${JSON.stringify(el.text)}` : "drag preview is not visible",
        }
      },
    })
  }

  dontSeeDragPreview() {
    return this.see({
      name: "dontSeeDragPreview",
      check: async () => ({
        pass: !(await this.first(this.dragPreview))?.visible,
        actual: "drag preview is visible",
      }),
    })
  }
}
