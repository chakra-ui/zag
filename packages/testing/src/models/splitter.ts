import { Model, partSelector } from "../model"
import type { Point } from "../types"

const root = partSelector("splitter", "root")
const panel = partSelector("splitter", "panel")
const resizeTrigger = partSelector("splitter", "resize-trigger")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

export type Orientation = "horizontal" | "vertical"

export interface DragResizeTriggerOptions extends Partial<Point> {
  /** Pointer moves between press and release. @default 4 */
  steps?: number | undefined
}

export interface PanelWidthOptions {
  id: string
  width: number
  /** How far the width may be off, in px. @default 0 */
  tolerance?: number | undefined
}

export interface ResizeTriggerValueOptions {
  id: string
  value: number
}

export interface ResizeTriggerOrientationOptions {
  id: string
  orientation: Orientation
}

/**
 * Drives a splitter. Panels and resize triggers are found by the `id` they were rendered with: `a` for a panel, `a:b`
 * for the trigger between panels `a` and `b`.
 */
export class SplitterModel extends Model {
  static readonly anchor = root
  readonly component = "Splitter"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get panels() {
    return this.find({ from: this.rootPart, name: "panels", css: panel })
  }

  get resizeTriggers() {
    return this.find({ from: this.rootPart, name: "resizeTriggers", css: resizeTrigger })
  }

  panel(id: string) {
    return this.find({ from: this.rootPart, name: `panel(${id})`, css: `${panel}[data-id=${quote(id)}]` })
  }

  resizeTrigger(id: string) {
    return this.find({
      from: this.rootPart,
      name: `resizeTrigger(${id})`,
      css: `${resizeTrigger}[data-id=${quote(id)}]`,
    })
  }

  protected parts() {
    return { root: this.rootPart, panels: this.panels, resizeTriggers: this.resizeTriggers }
  }

  // Actions

  focusResizeTrigger(id: string) {
    return this.act({
      name: "focusResizeTrigger",
      args: [id],
      run: async () => {
        await this.waitFor(this.resizeTrigger(id))
        await this.driver.focus(this.resizeTrigger(id))
      },
    })
  }

  hoverResizeTrigger(id: string) {
    return this.act({
      name: "hoverResizeTrigger",
      args: [id],
      run: async () => {
        await this.waitFor(this.resizeTrigger(id))
        await this.driver.hover(this.resizeTrigger(id))
      },
    })
  }

  doubleClickResizeTrigger(id: string) {
    return this.act({
      name: "doubleClickResizeTrigger",
      args: [id],
      run: async () => {
        await this.waitFor(this.resizeTrigger(id))
        await this.driver.doubleClick(this.resizeTrigger(id))
      },
    })
  }

  /** Drags the trigger from its center by `x` / `y` px */
  dragResizeTrigger(id: string, { x = 0, y = 0, steps = 4 }: DragResizeTriggerOptions) {
    return this.act({
      name: "dragResizeTrigger",
      args: [id, { x, y }],
      run: async () => {
        const target = this.resizeTrigger(id)
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error(`${target.name} has no box`)
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, { from, to: { x: from.x + x, y: from.y + y }, steps })
      },
    })
  }

  // Grabbers

  /** The trigger's `aria-valuenow`: the size of the panel before it, in percent */
  async grabResizeTriggerValue(id: string) {
    return Number((await this.first(this.resizeTrigger(id)))?.attrs["aria-valuenow"])
  }

  async grabResizeTriggerBox(id: string) {
    return this.driver.box(this.resizeTrigger(id))
  }

  /** Each panel's rendered width, rounded to px, in order */
  async grabPanelWidths() {
    const ids = (await this.driver.snapshot(this.panels)).map((el) => el.attrs["data-id"])
    const boxes = await Promise.all(ids.map((id) => this.driver.box(this.panel(id))))
    return boxes.map((box) => Math.round(box?.width ?? 0))
  }

  async grabPanelWidth(id: string) {
    return Math.round((await this.driver.box(this.panel(id)))?.width ?? 0)
  }

  // Assertions

  seeResizeTriggerValue(options: ResizeTriggerValueOptions) {
    const { id, value } = options
    return this.see({
      name: "seeResizeTriggerValue",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.resizeTrigger(id)))?.attrs["aria-valuenow"]
        return { pass: actual === String(value), actual: `aria-valuenow=${actual}` }
      },
    })
  }

  seeResizeTriggerMinValue(options: ResizeTriggerValueOptions) {
    const { id, value } = options
    return this.see({
      name: "seeResizeTriggerMinValue",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.resizeTrigger(id)))?.attrs["aria-valuemin"]
        return { pass: actual === String(value), actual: `aria-valuemin=${actual}` }
      },
    })
  }

  seeResizeTriggerIsFocused(id: string) {
    return this.see({
      name: "seeResizeTriggerIsFocused",
      args: [id],
      check: async () => {
        const el = await this.first(this.resizeTrigger(id))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  dontSeeResizeTriggerIsFocused(id: string) {
    return this.see({
      name: "dontSeeResizeTriggerIsFocused",
      args: [id],
      check: async () => ({ pass: !(await this.first(this.resizeTrigger(id)))?.focused, actual: "trigger is focused" }),
    })
  }

  /** `aria-disabled` and out of the tab order */
  seeResizeTriggerIsDisabled(id: string) {
    return this.see({
      name: "seeResizeTriggerIsDisabled",
      args: [id],
      check: async () => {
        const el = await this.first(this.resizeTrigger(id))
        return {
          pass: el?.attrs["aria-disabled"] === "true" && el.attrs.tabindex == null,
          actual: `aria-disabled=${el?.attrs["aria-disabled"]} tabindex=${el?.attrs.tabindex}`,
        }
      },
    })
  }

  dontSeeResizeTriggerIsDisabled(id: string) {
    return this.see({
      name: "dontSeeResizeTriggerIsDisabled",
      args: [id],
      check: async () => {
        const el = await this.first(this.resizeTrigger(id))
        return {
          pass: !!el && el.attrs["aria-disabled"] == null,
          actual: `aria-disabled=${el?.attrs["aria-disabled"]}`,
        }
      },
    })
  }

  /** The separator line's `aria-orientation`, perpendicular to the panel layout */
  seeResizeTriggerOrientation(options: ResizeTriggerOrientationOptions) {
    const { id, orientation } = options
    return this.see({
      name: "seeResizeTriggerOrientation",
      args: [options],
      check: async () => {
        const actual = (await this.first(this.resizeTrigger(id)))?.attrs["aria-orientation"]
        return { pass: actual === orientation, actual: `aria-orientation=${actual}` }
      },
    })
  }

  /** The root, panels and triggers all lay out in this orientation */
  seeOrientation(orientation: Orientation) {
    return this.see({
      name: "seeOrientation",
      args: [orientation],
      check: async () => {
        const els = [
          ...(await this.driver.snapshot(this.rootPart)),
          ...(await this.driver.snapshot(this.panels)),
          ...(await this.driver.snapshot(this.resizeTriggers)),
        ]
        const actual = els.map((el) => el.attrs["data-orientation"])
        return { pass: actual.every((value) => value === orientation), actual: `data-orientation=${actual.join(",")}` }
      },
    })
  }

  seePanelWidth(options: PanelWidthOptions) {
    const { id, width, tolerance = 0 } = options
    return this.see({
      name: "seePanelWidth",
      args: [options],
      check: async () => {
        const actual = await this.grabPanelWidth(id)
        return { pass: Math.abs(actual - width) <= tolerance, actual: `width is ${actual}px` }
      },
    })
  }

  seePanelWidths(widths: number[]) {
    return this.see({
      name: "seePanelWidths",
      args: [widths],
      check: async () => {
        const actual = await this.grabPanelWidths()
        return {
          pass: JSON.stringify(actual) === JSON.stringify(widths),
          actual: `widths are ${JSON.stringify(actual)}`,
        }
      },
    })
  }
}
