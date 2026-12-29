import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { Box, ClickOptions, InteractionType, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("autocomplete", "root")
const item = partSelector("autocomplete", "item")

const isInside = (inner: Box | null, outer: Box | null) =>
  !!inner &&
  !!outer &&
  inner.y >= outer.y - 1 &&
  inner.y + inner.height <= outer.y + outer.height + 1 &&
  inner.x >= outer.x - 1 &&
  inner.x + inner.width <= outer.x + outer.width + 1

/** The trigger buttons aren't tabbable, so keyboard calls click with a mouse */
const pointerOf = (interactionType: InteractionType) => (interactionType === "keyboard" ? "mouse" : interactionType)

/**
 * Drives an autocomplete: a text field that suggests completions. The suggestions are found through the input's
 * `aria-controls`, so portals don't matter.
 */
export class AutocompleteModel extends Model {
  static readonly anchor = root
  readonly component = "Autocomplete"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("autocomplete", "label") })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: partSelector("autocomplete", "input") })
  }

  get trigger() {
    return this.find({ from: this.rootPart, name: "trigger", css: partSelector("autocomplete", "trigger") })
  }

  get clearTrigger() {
    return this.find({ from: this.rootPart, name: "clearTrigger", css: partSelector("autocomplete", "clear-trigger") })
  }

  get list() {
    return this.controlled({ from: this.input, name: "list", css: partSelector("autocomplete", "list") })
  }

  get content() {
    return this.closest({ from: this.list, name: "content", css: partSelector("autocomplete", "content") })
  }

  get items() {
    return this.find({ from: this.list, name: "items", css: item })
  }

  /** A suggestion by its text: see `TextMatch` */
  item(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({ from: this.list, name: `item(${formatTextMatch(label)})`, css: item, text: label, ...options })
  }

  protected parts() {
    return { input: this.input, trigger: this.trigger, clearTrigger: this.clearTrigger, content: this.content }
  }

  // Actions

  focusInput() {
    return this.act({
      name: "focusInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  /** Opens or closes the suggestions with a pointer */
  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.trigger)
        await this.driver.click(this.trigger, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.clearTrigger)
        await this.driver.click(this.clearTrigger, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  /** Chooses a suggestion with a pointer */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.click(target, {
          interactionType: pointerOf(interactionType),
          delay: options.delay,
          force: options.force,
        })
      },
    })
  }

  // Grabbers

  async grabIsOpen() {
    return (await this.first(this.input))?.attrs["aria-expanded"] === "true"
  }

  async grabInputValue() {
    return (await this.first(this.input))?.value ?? null
  }

  async grabHighlightedItem(): Promise<string | null> {
    const id = (await this.first(this.input))?.attrs["aria-activedescendant"]
    if (!id) return null
    const items = await this.driver.snapshot(this.items)
    return items.find((el) => el.attrs.id === id)?.text ?? id
  }

  // Assertions

  /** The input is expanded and the suggestions are visible */
  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: (await this.grabIsOpen()) && !!el?.visible, actual: "content is closed" }
      },
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => {
        const el = await this.first(this.content)
        return { pass: !(await this.grabIsOpen()) && !el?.visible, actual: "content is open" }
      },
    })
  }

  seeInputValue(value: string) {
    return this.see({
      name: "seeInputValue",
      args: [value],
      check: async () => {
        const actual = await this.grabInputValue()
        return { pass: actual === value, actual: `input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The input's selected text runs from `start` to `end`, like an inline completion */
  seeInputSelection({ start, end }: { start: number; end: number }) {
    return this.see({
      name: "seeInputSelection",
      args: [{ start, end }],
      check: async () => {
        const selection = (await this.first(this.input))?.selection
        return {
          pass: selection?.start === start && selection.end === end,
          actual: `selection is ${JSON.stringify(selection)}`,
        }
      },
    })
  }

  /** The input's `aria-autocomplete`: `list`, `both`, `inline` or `none` */
  seeInputMode(mode: string) {
    return this.see({
      name: "seeInputMode",
      args: [mode],
      check: async () => {
        const actual = (await this.first(this.input))?.attrs["aria-autocomplete"]
        return { pass: actual === mode, actual: `aria-autocomplete is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The input shows the highlighted suggestion's text */
  seeInputShowsHighlightedItem() {
    return this.see({
      name: "seeInputShowsHighlightedItem",
      check: async () => {
        const [highlighted, value] = await Promise.all([this.grabHighlightedItem(), this.grabInputValue()])
        return {
          pass: highlighted != null && value === highlighted,
          actual: `input value is ${JSON.stringify(value)}, highlighted item is ${JSON.stringify(highlighted)}`,
        }
      },
    })
  }

  seeInputIsFocused() {
    return this.see({
      name: "seeInputIsFocused",
      check: async () => ({ pass: !!(await this.first(this.input))?.focused, actual: "input is not focused" }),
    })
  }

  dontSeeInputIsFocused() {
    return this.see({
      name: "dontSeeInputIsFocused",
      check: async () => ({ pass: !(await this.first(this.input))?.focused, actual: "input is focused" }),
    })
  }

  seeInputIsDisabled() {
    return this.see({
      name: "seeInputIsDisabled",
      check: async () => ({ pass: !!(await this.first(this.input))?.disabled, actual: "input is enabled" }),
    })
  }

  dontSeeInputIsDisabled() {
    return this.see({
      name: "dontSeeInputIsDisabled",
      check: async () => {
        const el = await this.first(this.input)
        return { pass: !!el && !el.disabled, actual: el ? "input is disabled" : "input is not rendered" }
      },
    })
  }

  seeItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItem",
      args: [label],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return { pass: !!el?.visible, actual: el ? "item is hidden" : "item is not rendered" }
      },
    })
  }

  dontSeeItem(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeItem",
      args: [label],
      check: async () => ({ pass: !(await this.first(this.item(label, options)))?.visible, actual: "item is visible" }),
    })
  }

  /** The suggestion is highlighted and is the input's active descendant */
  seeItemIsHighlighted(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label],
      check: async () => {
        const [el, field] = await Promise.all([this.first(this.item(label, options)), this.first(this.input)])
        const pass =
          el?.attrs["data-highlighted"] != null &&
          !!el.attrs.id &&
          field?.attrs["aria-activedescendant"] === el.attrs.id
        return { pass, actual: `highlighted item is ${JSON.stringify(await this.grabHighlightedItem())}` }
      },
    })
  }

  dontSeeHighlightedItem() {
    return this.see({
      name: "dontSeeHighlightedItem",
      check: async () => {
        const [highlighted, items] = await Promise.all([this.grabHighlightedItem(), this.driver.snapshot(this.items)])
        const marked = items.find((el) => el.attrs["data-highlighted"] != null)
        return {
          pass: highlighted == null && !marked,
          actual: `highlighted item is ${JSON.stringify(highlighted ?? marked?.text)}`,
        }
      },
    })
  }

  /** The suggestion is scrolled into the list's visible area */
  seeItemIsInView(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeItemIsInView",
      args: [label],
      check: async () => {
        const [box, itemBox] = await Promise.all([
          this.driver.box(this.list),
          this.driver.box(this.item(label, options)),
        ])
        return { pass: isInside(itemBox, box), actual: "item is out of view" }
      },
    })
  }
}
