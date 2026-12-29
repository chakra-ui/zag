import { Model, partSelector } from "../model"
import { AmbiguousMatchError, formatTextMatch, matchByName } from "../text"
import type { ClickOptions, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("toolbar", "root")
// Toolbar items, and the controls of widgets nested in the toolbar, like a toggle group's items or a menu trigger
const item = `${partSelector("toolbar", "item")}, button, a[href], input, select, [role=button], [role=radio], [role=checkbox]`

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

/**
 * Drives a toolbar. Items are its buttons, links and nested controls, found by their accessible name since they are
 * often icon buttons with only an `aria-label`: see `TextMatch`.
 */
export class ToolbarModel extends Model {
  static readonly anchor = root
  readonly component = "Toolbar"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  protected parts() {
    return { root: this.rootPart, items: this.items }
  }

  /** The item with this accessible name: exact first, then a case-insensitive substring unless `exact` */
  async item(label: TextMatch, options: TextMatchOptions = {}): Promise<Target> {
    const name = `item(${formatTextMatch(label)})`
    const items = await this.driver.snapshot(this.items)
    const matches = matchByName(items, label, options)
    if (matches.length > 1)
      throw new AmbiguousMatchError(
        name,
        matches.map((el) => el.name),
      )
    const match = matches[0]
    if (!match) return this.find({ from: this.rootPart, name, css: "zag-testing-no-match" })
    // Pin the one match by its id, else its `aria-label`, else its text
    if (match.attrs.id) return this.find({ from: this.rootPart, name, css: `[id=${quote(match.attrs.id)}]` })
    if (match.attrs["aria-label"]) {
      return this.find({ from: this.rootPart, name, css: `[aria-label=${quote(match.attrs["aria-label"])}]` })
    }
    return this.find({ from: this.rootPart, name, css: item, text: match.text, exact: true })
  }

  // Actions

  /** Focuses the root, which hands focus to the current item a frame later */
  focusRoot() {
    return this.act({
      name: "focusRoot",
      run: async () => {
        await this.waitFor(this.rootPart)
        await this.driver.focus(this.rootPart)
        // Keys pressed before the handoff are lost
        const { timeout, interval } = this.driver.options
        for (let elapsed = 0; (await this.first(this.rootPart))?.focused; elapsed += interval) {
          if (elapsed >= timeout) throw new Error(`root kept focus after ${timeout}ms`)
          await this.driver.wait(interval)
        }
      },
    })
  }

  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = await this.item(label, options)
        await this.press({ target, interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  focusItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusItem",
      args: [label],
      run: async () => {
        const target = await this.item(label, options)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  // Assertions

  seeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el?.focused, actual: el ? "item is not focused" : "item is not rendered" }
      },
    })
  }

  dontSeeItemIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [label],
      check: async () => ({
        pass: !(await this.first(await this.item(label, options)))?.focused,
        actual: "item is focused",
      }),
    })
  }

  seeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el?.disabled, actual: el ? "item is enabled" : "item is not rendered" }
      },
    })
  }

  dontSeeItemIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el && !el.disabled, actual: el ? "item is disabled" : "item is not rendered" }
      },
    })
  }

  /** The item is the toolbar's only tab stop (`tabindex="0"`) */
  seeItemIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsTabbable",
      args: [label],
      check: async () => {
        const stops = await this.driver.snapshot(this.tabStops)
        const pass = stops.length === 1 && matchByName(stops, label, options).length === 1
        return { pass, actual: `tab stops are ${JSON.stringify(stops.map((el) => el.name))}` }
      },
    })
  }

  dontSeeItemIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsTabbable",
      args: [label],
      check: async () => {
        const stops = await this.driver.snapshot(this.tabStops)
        return {
          pass: matchByName(stops, label, options).length === 0,
          actual: `tab stops are ${JSON.stringify(stops.map((el) => el.name))}`,
        }
      },
    })
  }

  seeRootIsFocused() {
    return this.see({
      name: "seeRootIsFocused",
      check: async () => ({ pass: !!(await this.first(this.rootPart))?.focused, actual: "root is not focused" }),
    })
  }

  dontSeeRootIsFocused() {
    return this.see({
      name: "dontSeeRootIsFocused",
      check: async () => ({ pass: !(await this.first(this.rootPart))?.focused, actual: "root is focused" }),
    })
  }

  /** The item fits horizontally inside the root, as after scrolling into view */
  seeItemIsInView(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsInView",
      args: [label],
      check: async () => ({ pass: await this.isInView(label, options), actual: "item is outside the root" }),
    })
  }

  dontSeeItemIsInView(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsInView",
      args: [label],
      check: async () => ({ pass: !(await this.isInView(label, options)), actual: "item is inside the root" }),
    })
  }

  private get tabStops() {
    return this.find({ from: this.rootPart, name: "tabStops", css: '[tabindex="0"]' })
  }

  private async isInView(label: TextMatch, options: TextMatchOptions) {
    const target = await this.item(label, options)
    const [box, rootBox] = await Promise.all([this.driver.box(target), this.driver.box(this.rootPart)])
    if (!box || !rootBox) return false
    return box.x >= rootBox.x && box.x + box.width <= rootBox.x + rootBox.width
  }
}
