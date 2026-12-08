import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("toc", "root")
const item = partSelector("toc", "item")
const link = partSelector("toc", "link")

/** Drives a table of contents. Items are found by their link's text: see `TextMatch` */
export class TocModel extends Model {
  static readonly anchor = root
  readonly component = "Toc"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get nav() {
    return this.find({ from: this.rootPart, name: "nav", css: partSelector("toc", "nav") })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  get activeItems() {
    return this.find({ from: this.rootPart, name: "activeItems", css: `${item}[data-active]` })
  }

  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `item(${formatTextMatch(label)})`,
      css: item,
      text: label,
      ...options,
    })
  }

  link(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `link(${formatTextMatch(label)})`,
      css: link,
      text: label,
      ...options,
    })
  }

  protected parts() {
    return { nav: this.nav, items: this.items, activeItems: this.activeItems }
  }

  // Actions

  /** Clicks the item's link, which scrolls to its heading */
  clickLink(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickLink",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({ target: this.link(label, options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  /** Text of the active items, in document order */
  async grabActiveItems(): Promise<string[]> {
    return (await this.driver.snapshot(this.activeItems)).map((el) => el.text)
  }

  // Assertions

  seeItemIsActive(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsActive",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["data-active"] != null,
          actual: `active items are ${JSON.stringify(await this.grabActiveItems())}`,
        }
      },
    })
  }

  dontSeeItemIsActive(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItemIsActive",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el && el.attrs["data-active"] == null, actual: el ? "item is active" : "item not found" }
      },
    })
  }

  /** The link is marked `aria-current="location"` */
  seeLinkIsCurrent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeLinkIsCurrent",
      args: [label],
      check: async () => {
        const current = (await this.first(this.link(label, options)))?.attrs["aria-current"]
        return { pass: current === "location", actual: `aria-current is ${current}` }
      },
    })
  }

  dontSeeLinkIsCurrent(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeLinkIsCurrent",
      args: [label],
      check: async () => {
        const el = await this.first(this.link(label, options))
        return {
          pass: !!el && el.attrs["aria-current"] == null,
          actual: `aria-current is ${el?.attrs["aria-current"]}`,
        }
      },
    })
  }

  seeNumberOfActiveItems(count: number) {
    return this.see({
      name: "seeNumberOfActiveItems",
      args: [count],
      check: async () => {
        const active = await this.grabActiveItems()
        return { pass: active.length === count, actual: `active items are ${JSON.stringify(active)}` }
      },
    })
  }

  /** The first active item is inside the nav's visible area, give or take a pixel */
  seeActiveItemIsInViewport() {
    return this.see({
      name: "seeActiveItemIsInViewport",
      check: async () => {
        const [box, nav] = await Promise.all([this.driver.box(this.activeItems), this.driver.box(this.nav)])
        if (!box) return { pass: false, actual: "no active item" }
        const inside = !!nav && box.y >= nav.y - 1 && box.y + box.height <= nav.y + nav.height + 1
        return { pass: inside, actual: "active item is outside the nav's visible area" }
      },
    })
  }
}
