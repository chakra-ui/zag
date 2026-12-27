import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type {
  Box,
  CallOptions,
  ClickOptions,
  InteractionType,
  Point,
  Target,
  TextMatch,
  TextMatchOptions,
} from "../types"

const trigger = partSelector("menu", "trigger")
const triggerItem = partSelector("menu", "trigger-item")
const contextTrigger = partSelector("menu", "context-trigger")
const content = partSelector("menu", "content")
const item = partSelector("menu", "item")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

/** The default long-press delay is 700ms; hold a little longer */
const LONG_PRESS = 800

export interface TriggerOptions {
  /** The trigger's `value`, when several triggers share one menu */
  value?: string | undefined
}

export interface ContextTriggerOptions extends TriggerOptions {
  /** Where to press, in px from the context trigger's top-left corner. Defaults to the center */
  position?: Point | undefined
}

export interface LongPressOptions extends ContextTriggerOptions {
  /** How long the finger stays down, in ms. @default 800 */
  duration?: number | undefined
  /** Where the finger moves to while held, in px from the context trigger's top-left corner */
  moveTo?: Point | undefined
}

export interface NearOptions extends TriggerOptions {
  /** How far the menu may be from the point, in px. @default 24 */
  tolerance?: number | undefined
}

export interface ClickItemOptions extends TextMatchOptions {
  interactionType?: "mouse" | "touch" | undefined
}

const valueArgs = (options: TriggerOptions) => (options.value != null ? [{ value: options.value }] : [])

/**
 * Drives a menu or a context menu. The root is a trigger, a context trigger, or an element containing them. The
 * content is found through the trigger's `aria-controls`; a context trigger has none, so its content is found by the
 * menu's id, which every part carries in its `data-menu-*` attribute.
 */
export class MenuModel extends Model {
  static readonly anchor = `${trigger}, ${contextTrigger}`
  readonly component = "Menu"

  /** The trigger with this `value`, or the only trigger. A model rooted at a submenu's trigger item drives that submenu */
  trigger({ value }: TriggerOptions = {}) {
    const css = value == null ? `${trigger}, ${triggerItem}` : `${trigger}[data-value=${quote(value)}]`
    return this.find({ from: this.root(), name: value == null ? "trigger" : `trigger(${value})`, css, self: true })
  }

  /** The context trigger with this `value`, or the only one */
  contextTrigger({ value }: TriggerOptions = {}) {
    const css = value == null ? contextTrigger : `${contextTrigger}[data-value=${quote(value)}]`
    const name = value == null ? "contextTrigger" : `contextTrigger(${value})`
    return this.find({ from: this.root(), name, css, self: true })
  }

  /** The content the trigger controls, else the context trigger's content */
  async content(options: TriggerOptions = {}): Promise<Target> {
    const name = options.value == null ? "content" : `content(${options.value})`
    const from = this.trigger(options)
    if (await this.first(from)) return this.controlled({ from, name, css: content })
    const context = this.contextTrigger()
    const id = (await this.first(context))?.attrs["data-menu-context-trigger"]
    const css = id == null ? "zag-testing-no-match" : `${content}[data-menu-content=${quote(id)}]`
    return { name, locate: { kind: "document", from: context, css } }
  }

  async positioner(options: TriggerOptions = {}): Promise<Target> {
    return this.closest({
      from: await this.content(options),
      name: "positioner",
      css: partSelector("menu", "positioner"),
    })
  }

  async viewport(options: TriggerOptions = {}): Promise<Target> {
    return this.closest({ from: await this.content(options), name: "viewport", css: partSelector("menu", "viewport") })
  }

  /** An item by its text: see `TextMatch` */
  async item(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}): Promise<Target> {
    const name = `item(${formatTextMatch(label)})`
    return this.find({ from: await this.content(options), name, css: item, text: label, exact: options.exact })
  }

  async items(options: TriggerOptions = {}): Promise<Target> {
    return this.find({ from: await this.content(options), name: "items", css: item })
  }

  protected parts() {
    return { trigger: this.trigger(), contextTrigger: this.contextTrigger() }
  }

  // Actions

  /** Opens or closes: a pointer on the trigger, or Enter on the focused trigger */
  clickTrigger(options: ClickOptions & TriggerOptions = {}) {
    return this.act({
      name: "clickTrigger",
      args: valueArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  hoverTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "hoverTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.hover(this.trigger(options))
      },
    })
  }

  focusTrigger(options: TriggerOptions = {}) {
    return this.act({
      name: "focusTrigger",
      args: valueArgs(options),
      run: async () => {
        await this.waitFor(this.trigger(options))
        await this.driver.focus(this.trigger(options))
      },
    })
  }

  /** Opens the context menu at a point, like a right click */
  rightClickContextTrigger(options: ContextTriggerOptions = {}) {
    return this.act({
      name: "rightClickContextTrigger",
      args: contextArgs(options),
      run: async () => {
        await this.waitFor(this.contextTrigger(options))
        await this.driver.rightClick(this.contextTrigger(options), { position: options.position })
      },
    })
  }

  /** A left click on the context trigger, which closes an open context menu */
  clickContextTrigger(options: ContextTriggerOptions = {}) {
    return this.act({
      name: "clickContextTrigger",
      args: contextArgs(options),
      run: async () => {
        await this.waitFor(this.contextTrigger(options))
        await this.driver.click(this.contextTrigger(options), { interactionType: "mouse", position: options.position })
      },
    })
  }

  /** Touch: presses and holds the context trigger, moving to `moveTo` when given, then lifts the finger */
  longPressContextTrigger(options: LongPressOptions = {}) {
    const { position, moveTo, duration = LONG_PRESS } = options
    return this.act({
      name: "longPressContextTrigger",
      args: contextArgs(options),
      run: async () => {
        const target = this.contextTrigger(options)
        await this.waitFor(target)
        await this.driver.dispatchPointer(target, { type: "pointerdown", pointerType: "touch", position })
        if (moveTo)
          await this.driver.dispatchPointer(target, { type: "pointermove", pointerType: "touch", position: moveTo })
        await this.driver.wait(duration)
        await this.driver.dispatchPointer(target, {
          type: "pointerup",
          pointerType: "touch",
          position: moveTo ?? position,
        })
      },
    })
  }

  /** Touch: a quick tap on the context trigger */
  tapContextTrigger(options: ContextTriggerOptions = {}) {
    return this.act({
      name: "tapContextTrigger",
      args: contextArgs(options),
      run: async () => {
        const target = this.contextTrigger(options)
        await this.waitFor(target)
        await this.driver.dispatchPointer(target, {
          type: "pointerdown",
          pointerType: "touch",
          position: options.position,
        })
        await this.driver.dispatchPointer(target, {
          type: "pointerup",
          pointerType: "touch",
          position: options.position,
        })
      },
    })
  }

  /** Clicks an item with a pointer, opening the menu first when closed */
  clickItem(label: TextMatch, options: ClickItemOptions & TriggerOptions = {}) {
    return this.act({
      name: "clickItem",
      args: [label],
      options,
      run: async (interactionType) => {
        const pointer = interactionType === "touch" ? "touch" : "mouse"
        await this.openWith(pointer, options)
        const target = await this.item(label, options)
        await this.waitFor(target)
        await this.driver.click(target, { interactionType: pointer })
      },
    })
  }

  /**
   * Picks an item the way the interaction type would: a pointer clicks it; the keyboard opens from the trigger, moves
   * the highlight with ArrowDown and presses Enter
   */
  selectOption(label: TextMatch, options: CallOptions & TextMatchOptions & TriggerOptions = {}) {
    return this.act({
      name: "selectOption",
      args: [label],
      options,
      run: async (interactionType) => {
        await this.openWith(interactionType, options)
        const target = await this.item(label, options)
        await this.waitFor(target)
        if (interactionType !== "keyboard") {
          await this.driver.click(target, { interactionType })
          return
        }
        await this.highlightWithKeys(target, await this.items(options))
        await this.driver.press("Enter")
      },
    })
  }

  hoverItem(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.act({
      name: "hoverItem",
      args: [label],
      run: async () => {
        const target = await this.item(label, options)
        await this.waitFor(target)
        await this.driver.hover(target)
      },
    })
  }

  private async openWith(interactionType: InteractionType, options: TriggerOptions) {
    if (await this.grabIsOpen(options)) return
    if (await this.first(this.trigger(options))) {
      await this.press({ target: this.trigger(options), interactionType })
    } else {
      await this.waitFor(this.contextTrigger(options))
      await this.driver.rightClick(this.contextTrigger(options))
    }
    await this.driver.settle()
  }

  // Grabbers

  async grabIsOpen(options: TriggerOptions = {}) {
    return !!(await this.first(await this.content(options)))?.visible
  }

  /** Text of the highlighted item, or `null` */
  async grabHighlightedItem(options: TriggerOptions = {}): Promise<string | null> {
    const items = await this.driver.snapshot(await this.items(options))
    return items.find((el) => el.attrs["data-highlighted"] != null)?.text ?? null
  }

  async grabContextTriggerBox(options: TriggerOptions = {}) {
    return this.driver.box(this.contextTrigger(options))
  }

  async grabPositionerBox(options: TriggerOptions = {}) {
    return this.driver.box(await this.positioner(options))
  }

  // Assertions

  seeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContent",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(await this.content(options))
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContent",
      args: valueArgs(options),
      check: async () => ({ pass: !(await this.grabIsOpen(options)), actual: "content is visible" }),
    })
  }

  /** The content contains this text */
  seeInContent(text: string, options: TriggerOptions = {}) {
    return this.see({
      name: "seeInContent",
      args: [text],
      check: async () => {
        const el = await this.first(await this.content(options))
        return { pass: !!el?.text.includes(text), actual: `content text is ${JSON.stringify(el?.text ?? null)}` }
      },
    })
  }

  /** Focus is on the content element itself, where it lands a frame after opening */
  seeContentIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContentIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(await this.content(options))
        return { pass: !!el?.focused, actual: el ? "content is not focused" : "content is not rendered" }
      },
    })
  }

  /**
   * The menu opened at this point, in px from the context trigger's top-left corner, the same frame as `position`.
   * Compares the positioner's top-left corner
   */
  seeContentIsNear(point: Point, options: NearOptions = {}) {
    const { tolerance = 24 } = options
    return this.see({
      name: "seeContentIsNear",
      args: [point],
      check: async () => {
        const [anchor, box] = await Promise.all([this.grabContextTriggerBox(options), this.grabPositionerBox(options)])
        if (!anchor || !box) return { pass: false, actual: "context trigger or positioner is not rendered" }
        const dx = box.x - (anchor.x + point.x)
        const dy = box.y - (anchor.y + point.y)
        return {
          pass: Math.abs(dx) <= tolerance && Math.abs(dy) <= tolerance,
          actual: `positioner is ${Math.round(dx)}px, ${Math.round(dy)}px away`,
        }
      },
    })
  }

  seeTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return { pass: !!el?.focused, actual: el ? "trigger is not focused" : "trigger is not rendered" }
      },
    })
  }

  seeTriggerFocusRing(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerFocusRing",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return {
          pass: !!el?.focusVisible,
          actual: el?.focused ? "trigger has no focus ring" : "trigger is not focused",
        }
      },
    })
  }

  dontSeeTriggerFocusRing(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerFocusRing",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.trigger(options))
        return {
          pass: !!el?.focused && !el.focusVisible,
          actual: el?.focused ? "trigger has a focus ring" : "trigger is not focused",
        }
      },
    })
  }

  seeContextTriggerIsFocused(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContextTriggerIsFocused",
      args: valueArgs(options),
      check: async () => {
        const el = await this.first(this.contextTrigger(options))
        return {
          pass: !!el?.focused,
          actual: el ? "context trigger is not focused" : "context trigger is not rendered",
        }
      },
    })
  }

  /** The context trigger that opened the menu, as its `data-current` says */
  seeContextTriggerIsCurrent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeContextTriggerIsCurrent",
      args: valueArgs(options),
      check: async () => ({
        pass: (await this.first(this.contextTrigger(options)))?.attrs["data-current"] != null,
        actual: "context trigger is not current",
      }),
    })
  }

  dontSeeContextTriggerIsCurrent(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeContextTriggerIsCurrent",
      args: valueArgs(options),
      check: async () => ({
        pass: (await this.first(this.contextTrigger(options)))?.attrs["data-current"] == null,
        actual: "context trigger is current",
      }),
    })
  }

  seeTriggerIsExpanded(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerIsExpanded",
      args: valueArgs(options),
      check: async () => {
        const expanded = (await this.first(this.trigger(options)))?.attrs["aria-expanded"]
        return { pass: expanded === "true", actual: `aria-expanded=${expanded}` }
      },
    })
  }

  dontSeeTriggerIsExpanded(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeTriggerIsExpanded",
      args: valueArgs(options),
      check: async () => {
        const expanded = (await this.first(this.trigger(options)))?.attrs["aria-expanded"]
        return { pass: expanded === "false", actual: `aria-expanded=${expanded}` }
      },
    })
  }

  /** The trigger's `aria-controls` is the content's id */
  seeTriggerControlsContent(options: TriggerOptions = {}) {
    return this.see({
      name: "seeTriggerControlsContent",
      args: valueArgs(options),
      check: async () => {
        const target = await this.content(options)
        const [el, contentEl] = await Promise.all([this.first(this.trigger(options)), this.first(target)])
        const controls = el?.attrs["aria-controls"]
        return { pass: !!contentEl?.attrs.id && controls === contentEl.attrs.id, actual: `aria-controls=${controls}` }
      },
    })
  }

  seeItem(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "seeItem",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el?.visible, actual: el ? "item is hidden" : "item is not rendered" }
      },
    })
  }

  dontSeeItem(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "dontSeeItem",
      args: [label],
      check: async () => ({
        pass: !(await this.first(await this.item(label, options)))?.visible,
        actual: "item is visible",
      }),
    })
  }

  seeItemIsHighlighted(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "seeItemIsHighlighted",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        const highlighted = await this.grabHighlightedItem(options)
        return {
          pass: el?.attrs["data-highlighted"] != null,
          actual: `highlighted item is ${JSON.stringify(highlighted)}`,
        }
      },
    })
  }

  seeItemIsFocused(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "seeItemIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el?.focused, actual: el ? "item is not focused" : "item is not rendered" }
      },
    })
  }

  dontSeeItemIsFocused(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "dontSeeItemIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !el?.focused, actual: "item is focused" }
      },
    })
  }

  dontSeeItemIsHighlighted(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "dontSeeItemIsHighlighted",
      args: [label],
      check: async () => ({
        pass: (await this.first(await this.item(label, options)))?.attrs["data-highlighted"] == null,
        actual: "item is highlighted",
      }),
    })
  }

  /** The highlighted item's text */
  seeHighlightedItem(text: string, options: TriggerOptions = {}) {
    return this.see({
      name: "seeHighlightedItem",
      args: [text],
      check: async () => {
        const highlighted = await this.grabHighlightedItem(options)
        return { pass: highlighted === text, actual: `highlighted item is ${JSON.stringify(highlighted)}` }
      },
    })
  }

  dontSeeHighlightedItem(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeHighlightedItem",
      check: async () => {
        const highlighted = await this.grabHighlightedItem(options)
        return { pass: highlighted == null, actual: `highlighted item is ${JSON.stringify(highlighted)}` }
      },
    })
  }

  /** The highlighted item is scrolled into the content's visible area */
  seeHighlightedItemIsInView(options: TriggerOptions = {}) {
    return this.see({
      name: "seeHighlightedItemIsInView",
      check: async () => {
        const target = await this.content(options)
        const highlighted = this.find({ from: target, name: "highlightedItem", css: `${item}[data-highlighted]` })
        const [box, itemBox] = await Promise.all([this.driver.box(target), this.driver.box(highlighted)])
        return { pass: isInside(itemBox, box), actual: "highlighted item is out of view" }
      },
    })
  }

  seeItemIsInView(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "seeItemIsInView",
      args: [label],
      check: async () => {
        const [target, itemTarget] = await Promise.all([this.content(options), this.item(label, options)])
        const [box, itemBox] = await Promise.all([this.driver.box(target), this.driver.box(itemTarget)])
        return { pass: isInside(itemBox, box), actual: "item is out of view" }
      },
    })
  }

  /** A checkbox or radio item is checked */
  seeItemIsChecked(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "seeItemIsChecked",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: el?.checked === true, actual: el ? "item is not checked" : "item is not rendered" }
      },
    })
  }

  dontSeeItemIsChecked(label: TextMatch, options: TextMatchOptions & TriggerOptions = {}) {
    return this.see({
      name: "dontSeeItemIsChecked",
      args: [label],
      check: async () => {
        const el = await this.first(await this.item(label, options))
        return { pass: !!el && el.checked !== true, actual: el ? "item is checked" : "item is not rendered" }
      },
    })
  }

  /** The positioner is moving between triggers */
  seePositionerIsTransitioning() {
    return this.see({
      name: "seePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(await this.positioner())
        return { pass: el?.attrs["data-transitioning"] != null, actual: "positioner is not transitioning" }
      },
    })
  }

  dontSeePositionerIsTransitioning() {
    return this.see({
      name: "dontSeePositionerIsTransitioning",
      check: async () => {
        const el = await this.first(await this.positioner())
        return { pass: el?.attrs["data-transitioning"] == null, actual: "positioner is transitioning" }
      },
    })
  }

  /** Where the current trigger sits relative to the previous one, from the viewport: `left`, `right`, `up` or `down` */
  seeActivationDirection(direction: string, options: TriggerOptions = {}) {
    return this.see({
      name: "seeActivationDirection",
      args: [direction],
      check: async () => {
        const actual = (await this.first(await this.viewport(options)))?.attrs["data-activation-direction"]
        return { pass: actual === direction, actual: `data-activation-direction=${actual}` }
      },
    })
  }

  dontSeeActivationDirection(options: TriggerOptions = {}) {
    return this.see({
      name: "dontSeeActivationDirection",
      check: async () => {
        const actual = (await this.first(await this.viewport(options)))?.attrs["data-activation-direction"]
        return { pass: actual == null, actual: `data-activation-direction=${actual}` }
      },
    })
  }
}

function contextArgs({ value, position }: ContextTriggerOptions) {
  const args: Record<string, unknown> = {}
  if (value != null) args.value = value
  if (position != null) args.position = position
  return Object.keys(args).length ? [args] : []
}

function isInside(inner: Box | null, outer: Box | null) {
  if (!inner || !outer) return false
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  )
}
