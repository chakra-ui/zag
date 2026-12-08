import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("menubar", "root")
const trigger = partSelector("menu", "trigger")
const content = partSelector("menu", "content")
const item = partSelector("menu", "item")

/**
 * A menu by its trigger's label, or a submenu by the path to it: `["Edit", "Find"]` is the submenu the "Find" item opens
 * in the Edit menu
 */
export type MenuPath = TextMatch | TextMatch[]

export interface MenuOptions extends TextMatchOptions {
  /** The menu the item is in */
  menu: MenuPath
}

const toPath = (path: MenuPath) => (Array.isArray(path) ? path : [path])
const formatPath = (path: MenuPath) => toPath(path).map(formatTextMatch).join(" › ")

/**
 * Drives a menubar: a row of menu triggers. Triggers are found by their label, menus through the trigger's
 * `aria-controls`, so portals don't matter. See `MenuPath` for submenus.
 */
export class MenubarModel extends Model {
  static readonly anchor = root
  readonly component = "Menubar"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get triggers() {
    return this.find({ from: this.rootPart, name: "triggers", css: trigger })
  }

  trigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.rootPart,
      name: `trigger(${formatTextMatch(label)})`,
      css: trigger,
      text: label,
      ...options,
    })
  }

  /** What opens the menu: the trigger, or for a submenu, its trigger item */
  opener(path: MenuPath, options: TextMatchOptions = {}): Target {
    const [first, ...rest] = toPath(path)
    let target = this.trigger(first, options)
    let opened: TextMatch[] = [first]
    for (const label of rest) {
      target = this.item(label, { ...options, menu: opened })
      opened = [...opened, label]
    }
    return target
  }

  /** The menu's content */
  content(path: MenuPath, options: TextMatchOptions = {}) {
    return this.controlled({ from: this.opener(path, options), name: `content(${formatPath(path)})`, css: content })
  }

  item(label: TextMatch, options: MenuOptions) {
    const { menu, exact } = options
    const name = `item(${formatTextMatch(label)})`
    return this.find({ from: this.content(menu, { exact }), name, css: item, text: label, exact })
  }

  protected parts() {
    return { root: this.rootPart, triggers: this.triggers }
  }

  // Actions

  /** Opens or closes a menu with a pointer, or Enter on the focused trigger */
  clickTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({
          target: this.trigger(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  hoverTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "hoverTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger(label, options))
        await this.driver.hover(this.trigger(label, options))
      },
    })
  }

  focusTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: [label],
      run: async () => {
        await this.waitFor(this.trigger(label, options))
        await this.driver.focus(this.trigger(label, options))
      },
    })
  }

  clickItem(label: TextMatch, options: ClickOptions & MenuOptions) {
    return this.act({
      name: "clickItem",
      args: [label, { menu: options.menu }],
      options,
      run: (interactionType) =>
        this.press({ target: this.item(label, options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  // Grabbers

  async grabIsOpen(path: MenuPath, options: TextMatchOptions = {}) {
    return !!(await this.first(this.content(path, options)))?.visible
  }

  // Assertions

  /** The menu is visible and its opener is expanded */
  seeContent(path: MenuPath, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContent",
      args: [path],
      check: async () => {
        const [opener, el] = await Promise.all([
          this.first(this.opener(path, options)),
          this.first(this.content(path, options)),
        ])
        const pass = !!el?.visible && opener?.attrs["aria-expanded"] === "true"
        return {
          pass,
          actual: `content ${el?.visible ? "is visible" : "is hidden"}, aria-expanded=${opener?.attrs["aria-expanded"]}`,
        }
      },
    })
  }

  dontSeeContent(path: MenuPath, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: [path],
      check: async () => {
        const [opener, el] = await Promise.all([
          this.first(this.opener(path, options)),
          this.first(this.content(path, options)),
        ])
        const pass = !el?.visible && opener?.attrs["aria-expanded"] !== "true"
        return {
          pass,
          actual: `content ${el?.visible ? "is visible" : "is hidden"}, aria-expanded=${opener?.attrs["aria-expanded"]}`,
        }
      },
    })
  }

  /** Focus is on the menu's content, where it lands a frame after opening */
  seeContentIsFocused(path: MenuPath, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeContentIsFocused",
      args: [path],
      check: async () => {
        const el = await this.first(this.content(path, options))
        return { pass: !!el?.focused, actual: el ? "content is not focused" : "content is not rendered" }
      },
    })
  }

  seeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  dontSeeTriggerIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsFocused",
      args: [label],
      check: async () => ({
        pass: !(await this.first(this.trigger(label, options)))?.focused,
        actual: "trigger is focused",
      }),
    })
  }

  /** The trigger is the menubar's tab stop (`tabindex="0"`) */
  seeTriggerIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsTabbable",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: el?.attrs.tabindex === "0", actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  dontSeeTriggerIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsTabbable",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: Number(el?.attrs.tabindex) < 0, actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  seeTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeTriggerIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el?.disabled, actual: el ? "trigger is enabled" : "trigger is not rendered" }
      },
    })
  }

  dontSeeTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.trigger(label, options))
        return { pass: !!el && !el.disabled, actual: el ? "trigger is disabled" : "trigger is not rendered" }
      },
    })
  }

  /** The root has `aria-disabled` */
  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["aria-disabled"] === "true",
        actual: "menubar is enabled",
      }),
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => ({
        pass: (await this.first(this.rootPart))?.attrs["aria-disabled"] !== "true",
        actual: "menubar is disabled",
      }),
    })
  }

  /** One of the menus is open, as the root's `data-has-open-menu` says */
  seeHasOpenMenu() {
    return this.see({
      name: "seeHasOpenMenu",
      check: async () => {
        const actual = (await this.first(this.rootPart))?.attrs["data-has-open-menu"]
        return { pass: actual === "true", actual: `data-has-open-menu=${actual}` }
      },
    })
  }

  dontSeeHasOpenMenu() {
    return this.see({
      name: "dontSeeHasOpenMenu",
      check: async () => {
        const actual = (await this.first(this.rootPart))?.attrs["data-has-open-menu"]
        return { pass: actual === "false", actual: `data-has-open-menu=${actual}` }
      },
    })
  }

  seeItemIsHighlighted(label: TextMatch, options: MenuOptions) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label, { menu: options.menu }],
      check: async () => {
        const el = await this.first(this.item(label, options))
        return {
          pass: el?.attrs["data-highlighted"] != null,
          actual: el ? "item is not highlighted" : "item is not rendered",
        }
      },
    })
  }

  dontSeeItemIsHighlighted(label: TextMatch, options: MenuOptions) {
    return this.see({
      name: "dontSeeItemIsHighlighted",
      args: [label, { menu: options.menu }],
      check: async () => ({
        pass: (await this.first(this.item(label, options)))?.attrs["data-highlighted"] == null,
        actual: "item is highlighted",
      }),
    })
  }
}
