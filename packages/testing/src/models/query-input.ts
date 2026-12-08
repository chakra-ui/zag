import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("query-input", "root")
const input = partSelector("query-input", "input")
const token = partSelector("query-input", "token")

export interface TokenOptions extends TextMatchOptions {
  /** The token's `data-type`: `key`, `value`, `operator`… */
  type?: string | undefined
}

/**
 * Drives a query input: a text field that tokenizes its value and suggests completions. The suggestion list is found
 * through the input's `aria-controls`, so portals don't matter.
 */
export class QueryInputModel extends Model {
  static readonly anchor = root
  readonly component = "QueryInput"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get input() {
    return this.find({ from: this.rootPart, name: "input", css: input })
  }

  get list() {
    return this.controlled({ from: this.input, name: "list", css: partSelector("query-input", "list") })
  }

  get content() {
    return this.closest({ from: this.list, name: "content", css: partSelector("query-input", "content") })
  }

  get clearTrigger() {
    return this.find({ from: this.rootPart, name: "clearTrigger", css: partSelector("query-input", "clear-trigger") })
  }

  get items() {
    return this.find({ from: this.list, name: "items", css: partSelector("query-input", "item") })
  }

  /** A suggestion by its text: see `TextMatch` */
  item(label: TextMatch, options: TextMatchOptions = {}) {
    const name = `item(${formatTextMatch(label)})`
    return this.find({ from: this.list, name, css: partSelector("query-input", "item"), text: label, ...options })
  }

  token(text: TextMatch, options: TokenOptions = {}) {
    const css = options.type == null ? token : `${token}[data-type="${options.type.replace(/"/g, '\\"')}"]`
    return this.find({ from: this.rootPart, name: `token(${formatTextMatch(text)})`, css, text, exact: options.exact })
  }

  protected parts() {
    return { root: this.rootPart, input: this.input, content: this.content, clearTrigger: this.clearTrigger }
  }

  // Actions

  /** A pointer on the input, which focuses it and shows the suggestions */
  clickInput(options: ClickOptions = {}) {
    return this.act({
      name: "clickInput",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.input)
        await this.driver.click(this.input, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  focusInput() {
    return this.act({
      name: "focusInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  /** Inserts a suggestion with a pointer */
  clickItem(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const target = this.item(label, options)
        await this.waitFor(target)
        await this.driver.click(target, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.clearTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  async grabIsOpen() {
    return (await this.first(this.input))?.attrs["aria-expanded"] === "true"
  }

  async grabInputValue() {
    return (await this.first(this.input))?.value ?? null
  }

  /** The suggestions' texts, in order */
  async grabItems() {
    const texts = await this.driver.snapshot(
      this.find({ from: this.list, name: "itemTexts", css: partSelector("query-input", "item-text") }),
    )
    return texts.map((el) => el.text)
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

  /** The suggestions are exactly these, in order */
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
        const highlighted = await this.grabHighlightedItem()
        return { pass: highlighted == null, actual: `highlighted item is ${JSON.stringify(highlighted)}` }
      },
    })
  }

  /** A token with this text is visible, of `type` when set */
  seeToken(text: TextMatch, options: TokenOptions = {}) {
    return this.see({
      name: "seeToken",
      args: options.type != null ? [text, { type: options.type }] : [text],
      check: async () => {
        const el = await this.first(this.token(text, options))
        return { pass: !!el?.visible, actual: el ? "token is hidden" : "token is not rendered" }
      },
    })
  }

  dontSeeToken(text: TextMatch, options: TokenOptions = {}) {
    return this.see({
      name: "dontSeeToken",
      args: options.type != null ? [text, { type: options.type }] : [text],
      check: async () => ({
        pass: !(await this.first(this.token(text, options)))?.visible,
        actual: "token is visible",
      }),
    })
  }

  /** The token is marked invalid, and so is the input */
  seeTokenIsInvalid(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTokenIsInvalid",
      args: [text],
      check: async () => {
        const [el, field] = await Promise.all([this.first(this.token(text, options)), this.first(this.input)])
        const pass = !!el?.visible && el.attrs["data-invalid"] != null && field?.attrs["aria-invalid"] === "true"
        return {
          pass,
          actual: `token data-invalid=${el?.attrs["data-invalid"]} input aria-invalid=${field?.attrs["aria-invalid"]}`,
        }
      },
    })
  }

  dontSeeTokenIsInvalid(text: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTokenIsInvalid",
      args: [text],
      check: async () => {
        const el = await this.first(this.token(text, options))
        return {
          pass: !!el && el.attrs["data-invalid"] == null,
          actual: el ? "token is invalid" : "token is not rendered",
        }
      },
    })
  }
}
