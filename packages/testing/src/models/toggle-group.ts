import { Model, partSelector } from "../model"
import { AmbiguousMatchError, formatTextMatch, matchByName } from "../text"
import type { ClickOptions, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("toggle-group", "root")
const item = partSelector("toggle-group", "item")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

/**
 * Drives a toggle group. Items are found by their accessible name, since they are often icon buttons with only an
 * `aria-label`: see `TextMatch`.
 */
export class ToggleGroupModel extends Model {
  static readonly anchor = root
  readonly component = "ToggleGroup"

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
    const matches = matchByName(await this.driver.snapshot(this.items), label, options)
    if (matches.length > 1)
      throw new AmbiguousMatchError(
        name,
        matches.map((el) => el.name),
      )
    const match = matches[0]
    if (!match) return this.find({ from: this.rootPart, name, css: "zag-testing-no-match" })
    // Pin the one match by its id, else its `aria-label`, else its text
    if (match.attrs.id) return this.find({ from: this.rootPart, name, css: `${item}[id=${quote(match.attrs.id)}]` })
    if (match.attrs["aria-label"]) {
      return this.find({ from: this.rootPart, name, css: `${item}[aria-label=${quote(match.attrs["aria-label"])}]` })
    }
    return this.find({ from: this.rootPart, name, css: item, text: match.text, exact: true })
  }

  // Actions

  /** Toggles an item with a pointer, or Enter on the focused item */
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

  // Grabbers

  /** The pressed items' names, in order */
  async grabPressedItems() {
    const items = await this.driver.snapshot(this.items)
    return items.filter((el) => el.attrs["aria-pressed"] === "true").map((el) => el.name)
  }

  // Assertions

  /** `aria-pressed="true"` and `data-pressed` */
  seeItemIsPressed(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsPressed",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        const pass = el?.attrs["aria-pressed"] === "true" && el.attrs["data-pressed"] != null
        return { pass, actual: el ? `aria-pressed=${el.attrs["aria-pressed"]}` : "item is not rendered" }
      },
    })
  }

  /** `aria-pressed="false"` and no `data-pressed` */
  dontSeeItemIsPressed(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsPressed",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        const pass = el?.attrs["aria-pressed"] === "false" && el.attrs["data-pressed"] == null
        return { pass, actual: el ? `aria-pressed=${el.attrs["aria-pressed"]}` : "item is not rendered" }
      },
    })
  }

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

  /** The root itself is a tab stop, handing focus to an item */
  seeRootIsTabbable() {
    return this.see({
      name: "seeRootIsTabbable",
      check: async () => {
        const tabindex = (await this.first(this.rootPart))?.attrs.tabindex
        return { pass: tabindex != null && Number(tabindex) >= 0, actual: `tabindex is ${tabindex}` }
      },
    })
  }

  dontSeeRootIsTabbable() {
    return this.see({
      name: "dontSeeRootIsTabbable",
      check: async () => {
        const tabindex = (await this.first(this.rootPart))?.attrs.tabindex
        return { pass: tabindex == null || Number(tabindex) < 0, actual: `tabindex is ${tabindex}` }
      },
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

  private async isInView(label: TextMatch, options: TextMatchOptions) {
    const target = await this.item(label, options)
    const [box, rootBox] = await Promise.all([this.driver.box(target), this.driver.box(this.rootPart)])
    if (!box || !rootBox) return false
    // Sub-pixel rounding
    return box.x >= rootBox.x - 1 && box.x + box.width <= rootBox.x + rootBox.width + 1
  }
}
