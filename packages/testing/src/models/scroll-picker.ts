import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { TextMatch, TextMatchOptions, WheelOptions } from "../types"

const root = partSelector("scroll-picker", "root")
const item = partSelector("scroll-picker", "item")

/** Drives a scroll picker through its viewport, the spinbutton that scrolls. Items are found by their text */
export class ScrollPickerModel extends Model {
  static readonly anchor = root
  readonly component = "ScrollPicker"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("scroll-picker", "label") })
  }

  get viewport() {
    return this.find({ from: this.rootPart, name: "viewport", css: partSelector("scroll-picker", "viewport") })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.viewport,
      name: `item(${formatTextMatch(label)})`,
      css: item,
      text: label,
      ...options,
    })
  }

  protected parts() {
    return { root: this.rootPart, viewport: this.viewport }
  }

  // Actions

  focusViewport() {
    return this.act({
      name: "focusViewport",
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.focus(this.viewport)
      },
    })
  }

  clickItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      run: async () => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.click(target, { interactionType: "mouse" })
      },
    })
  }

  clickLabel() {
    return this.act({
      name: "clickLabel",
      run: async () => {
        await this.waitFor(this.label)
        await this.driver.click(this.label, { interactionType: "mouse" })
      },
    })
  }

  /** A quick mouse drag from the middle of the viewport, released while still moving. Positive goes down the list */
  flick(distance: number) {
    return this.act({
      name: "flick",
      args: [distance],
      run: async () => {
        await this.waitFor(this.viewport)
        const box = await this.driver.box(this.viewport)
        if (!box) throw new Error("viewport has no box")
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(this.viewport, { from, to: { x: from.x, y: from.y - distance }, steps: 2 })
      },
    })
  }

  /** A mouse wheel over the viewport. Positive goes down the list */
  wheelViewport(options: WheelOptions) {
    return this.act({
      name: "wheelViewport",
      args: [options],
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.wheel(this.viewport, options)
      },
    })
  }

  // Grabbers

  /** `aria-valuetext` on the viewport: the selected item's text */
  async grabValueText(): Promise<string | null> {
    return (await this.first(this.viewport))?.attrs["aria-valuetext"] ?? null
  }

  // Assertions

  seeValueText(text: string) {
    return this.see({
      name: "seeValueText",
      args: [text],
      check: async () => {
        const actual = await this.grabValueText()
        return { pass: actual === text, actual: `value text is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** Nothing is scrolling, dragging or gliding to a value */
  seeIsAtRest() {
    return this.see({
      name: "seeIsAtRest",
      check: async () => {
        const el = await this.first(this.rootPart)
        return { pass: el?.attrs["data-scrolling"] == null, actual: "picker is still scrolling" }
      },
    })
  }

  /** The item rests at the middle of the viewport, within a pixel */
  seeItemIsCentered(label: TextMatch) {
    return this.see({
      name: "seeItemIsCentered",
      args: [label],
      check: async () => {
        const [viewport, target] = await Promise.all([
          this.driver.box(this.viewport),
          this.driver.box(this.item(label)),
        ])
        if (!viewport || !target) return { pass: false, actual: "item or viewport has no box" }
        const offset = target.y + target.height / 2 - (viewport.y + viewport.height / 2)
        return { pass: Math.abs(offset) <= 1, actual: `item is ${offset.toFixed(1)}px from the middle` }
      },
    })
  }

  seeViewportFocusRing() {
    return this.see({
      name: "seeViewportFocusRing",
      check: async () => {
        const el = await this.first(this.viewport)
        return {
          pass: !!el?.focusVisible,
          actual: el?.focused ? "viewport has no focus ring" : "viewport is not focused",
        }
      },
    })
  }

  dontSeeViewportFocusRing() {
    return this.see({
      name: "dontSeeViewportFocusRing",
      check: async () => {
        const el = await this.first(this.viewport)
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "viewport has a focus ring" : "viewport is not focused",
        }
      },
    })
  }
}
