import { Model, partSelector } from "../model"
import type { ClickOptions, ElementSnapshot } from "../types"

const root = partSelector("pagination", "root")
const item = partSelector("pagination", "item")
const ellipsis = partSelector("pagination", "ellipsis")

export type PaginationTrigger = "previous" | "next" | "first" | "last"

/** Drives a pagination. Pages are found by their number, triggers by name: `previous`, `next`, `first`, `last` */
export class PaginationModel extends Model {
  static readonly anchor = root
  readonly component = "Pagination"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get items() {
    return this.find({ from: this.rootPart, name: "items", css: item })
  }

  get ellipses() {
    return this.find({ from: this.rootPart, name: "ellipses", css: ellipsis })
  }

  /** Pages and ellipses, in order */
  get entries() {
    return this.find({ from: this.rootPart, name: "entries", css: `${item}, ${ellipsis}` })
  }

  item(page: number) {
    return this.find({ from: this.rootPart, name: `item(${page})`, css: `${item}[data-index="${page}"]` })
  }

  trigger(name: PaginationTrigger) {
    return this.find({
      from: this.rootPart,
      name: `${name}Trigger`,
      css: partSelector("pagination", `${name}-trigger`),
    })
  }

  protected parts() {
    return {
      root: this.rootPart,
      previousTrigger: this.trigger("previous"),
      items: this.items,
      nextTrigger: this.trigger("next"),
    }
  }

  // Actions

  /** A pointer on the page, or Enter on it for keyboard */
  clickItem(page: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [page],
      options,
      run: (interactionType) =>
        this.press({ target: this.item(page), interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickTrigger(name: PaginationTrigger, options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: [name],
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger(name), interactionType, delay: options.delay, force: options.force }),
    })
  }

  focusItem(page: number) {
    return this.act({
      name: "focusItem",
      args: [page],
      run: async () => {
        await this.waitFor(this.item(page))
        await this.driver.focus(this.item(page))
      },
    })
  }

  focusTrigger(name: PaginationTrigger) {
    return this.act({
      name: "focusTrigger",
      args: [name],
      run: async () => {
        await this.waitFor(this.trigger(name))
        await this.driver.focus(this.trigger(name))
      },
    })
  }

  // Grabbers

  /** The page marked `aria-current`, or `null` */
  async grabCurrentPage(): Promise<number | null> {
    const items = await this.driver.snapshot(this.items)
    const current = items.find((el) => el.attrs["aria-current"] === "page")
    return current ? Number(current.attrs["data-index"]) : null
  }

  async grabNumberOfEntries() {
    return (await this.driver.snapshot(this.entries)).length
  }

  // Assertions

  seeItem(page: number) {
    return this.see({
      name: "seeItem",
      args: [page],
      check: async () => {
        const el = await this.first(this.item(page))
        return { pass: !!el?.visible, actual: el ? "item is hidden" : "item is not rendered" }
      },
    })
  }

  dontSeeItem(page: number) {
    return this.see({
      name: "dontSeeItem",
      args: [page],
      check: async () => ({ pass: !(await this.first(this.item(page)))?.visible, actual: "item is visible" }),
    })
  }

  /** The page is `aria-current="page"` and marked selected */
  seeItemIsCurrent(page: number) {
    return this.see({
      name: "seeItemIsCurrent",
      args: [page],
      check: async () => {
        const el = await this.first(this.item(page))
        return {
          pass: el?.attrs["aria-current"] === "page" && el.attrs["data-selected"] != null,
          actual: `current page is ${await this.grabCurrentPage()}`,
        }
      },
    })
  }

  dontSeeItemIsCurrent(page: number) {
    return this.see({
      name: "dontSeeItemIsCurrent",
      args: [page],
      check: async () => {
        const el = await this.first(this.item(page))
        return {
          pass: el?.attrs["aria-current"] !== "page" && el?.attrs["data-selected"] == null,
          actual: `current page is ${await this.grabCurrentPage()}`,
        }
      },
    })
  }

  seeItemIsFocused(page: number) {
    return this.see({
      name: "seeItemIsFocused",
      args: [page],
      check: async () => ({ pass: !!(await this.first(this.item(page)))?.focused, actual: "item is not focused" }),
    })
  }

  dontSeeItemIsFocused(page: number) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [page],
      check: async () => ({ pass: !(await this.first(this.item(page)))?.focused, actual: "item is focused" }),
    })
  }

  seeItemHref(page: number, href: string) {
    return this.see({
      name: "seeItemHref",
      args: [page, href],
      check: async () => {
        const actual = (await this.first(this.item(page)))?.attrs.href
        return { pass: actual === href, actual: `href is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The page has no link */
  dontSeeItemHref(page: number) {
    return this.see({
      name: "dontSeeItemHref",
      args: [page],
      check: async () => {
        const el = await this.first(this.item(page))
        return { pass: !!el && el.attrs.href == null, actual: `href is ${JSON.stringify(el?.attrs.href)}` }
      },
    })
  }

  seeTriggerIsFocused(name: PaginationTrigger) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: [name],
      check: async () => ({
        pass: !!(await this.first(this.trigger(name)))?.focused,
        actual: `${name} trigger is not focused`,
      }),
    })
  }

  dontSeeTriggerIsFocused(name: PaginationTrigger) {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      args: [name],
      check: async () => ({
        pass: !(await this.first(this.trigger(name)))?.focused,
        actual: `${name} trigger is focused`,
      }),
    })
  }

  /** Marked disabled with `aria-disabled`, without the native attribute, so it stays focusable */
  seeTriggerIsDisabled(name: PaginationTrigger) {
    return this.see({
      name: "seeTriggerIsDisabled",
      args: [name],
      check: async () => {
        const el = await this.first(this.trigger(name))
        return {
          pass: el?.attrs["aria-disabled"] === "true" && el.attrs["data-disabled"] != null && el.attrs.disabled == null,
          actual: describeDisabled(el),
        }
      },
    })
  }

  dontSeeTriggerIsDisabled(name: PaginationTrigger) {
    return this.see({
      name: "dontSeeTriggerIsDisabled",
      args: [name],
      check: async () => {
        const el = await this.first(this.trigger(name))
        return { pass: !!el && el.attrs["aria-disabled"] == null, actual: describeDisabled(el) }
      },
    })
  }

  seeTriggerHref(name: PaginationTrigger, href: string) {
    return this.see({
      name: "seeTriggerHref",
      args: [name, href],
      check: async () => {
        const actual = (await this.first(this.trigger(name)))?.attrs.href
        return { pass: actual === href, actual: `href is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The trigger has no link */
  dontSeeTriggerHref(name: PaginationTrigger) {
    return this.see({
      name: "dontSeeTriggerHref",
      args: [name],
      check: async () => {
        const el = await this.first(this.trigger(name))
        return { pass: !!el && el.attrs.href == null, actual: `href is ${JSON.stringify(el?.attrs.href)}` }
      },
    })
  }

  /** Pages and ellipses together */
  seeNumberOfEntries(count: number) {
    return this.see({
      name: "seeNumberOfEntries",
      args: [count],
      check: async () => {
        const actual = await this.grabNumberOfEntries()
        return { pass: actual === count, actual: `${actual} entries` }
      },
    })
  }

  seeNumberOfEllipses(count: number) {
    return this.see({
      name: "seeNumberOfEllipses",
      args: [count],
      check: async () => {
        const actual = (await this.driver.snapshot(this.ellipses)).length
        return { pass: actual === count, actual: `${actual} ellipses` }
      },
    })
  }

  /** Every ellipsis is hidden from screen readers */
  seeEllipsesAreHidden() {
    return this.see({
      name: "seeEllipsesAreHidden",
      check: async () => {
        const els = await this.driver.snapshot(this.ellipses)
        return {
          pass: els.length > 0 && els.every((el) => el.attrs["aria-hidden"] === "true"),
          actual: els.length ? "an ellipsis is exposed" : "no ellipsis is rendered",
        }
      },
    })
  }

  dontSeeEllipsesAreHidden() {
    return this.see({
      name: "dontSeeEllipsesAreHidden",
      check: async () => {
        const els = await this.driver.snapshot(this.ellipses)
        return { pass: els.some((el) => el.attrs["aria-hidden"] !== "true"), actual: "every ellipsis is hidden" }
      },
    })
  }
}

function describeDisabled(el: ElementSnapshot | undefined) {
  if (!el) return "trigger is not rendered"
  return `aria-disabled=${el.attrs["aria-disabled"]} data-disabled=${el.attrs["data-disabled"]} disabled=${el.attrs.disabled}`
}
