import { formatArgs, formatPart, ModelError, type Step } from "./steps"
import { formatViolations } from "./axe"
import { AmbiguousMatchError, serializeTextMatch } from "./text"
import type {
  AccessibilityOptions,
  CallOptions,
  Driver,
  ElementSnapshot,
  InteractionType,
  ModelOptions,
  Target,
  TextMatch,
  TextMatchOptions,
} from "./types"

export interface SameIdOptions {
  from: Target
  /** The attribute of `from` that holds the machine id */
  fromAttr: string
  /** The part's name in step logs and errors */
  name: string
  /** The attribute of the part that holds the same id */
  attr: string
}

export interface FirstOfOptions {
  /** The part's name in step logs and errors */
  name: string
  targets: Target[]
}

export interface FindOptions extends TextMatchOptions {
  from: Target
  /** The part's name in step logs and errors */
  name: string
  css: string
  /** Also match `from` itself */
  self?: boolean | undefined
  /**
   * Pick the one match with this text: an exact match, else one with a descendant matching exactly (an item's text
   * part), else a case-insensitive substring. More than one match is an error
   */
  text?: TextMatch | undefined
}

export interface ActOptions {
  name: string
  args?: unknown[] | undefined
  options?: CallOptions | undefined
  run: (interactionType: InteractionType) => Promise<void>
}

export interface SeeOptions {
  name: string
  args?: unknown[] | undefined
  check: () => Promise<Expectation>
}

export interface PressOptions {
  target: Target
  interactionType: InteractionType
  delay?: number | undefined
  force?: boolean | undefined
}

export interface Expectation {
  pass: boolean
  /** What was found instead, for the error message */
  actual?: string | undefined
}

/** The base every component model extends. Models are written once against `Driver` and run in every runner */
export abstract class Model {
  /** The component name in step logs: `Select` */
  abstract readonly component: string
  /** Parts shown in error messages and `debug()` */
  protected abstract parts(): Record<string, Target>

  readonly steps: Step[] = []

  constructor(
    readonly driver: Driver,
    readonly options: ModelOptions = {},
  ) {}

  get displayName() {
    return this.options.name ? `${this.component}(${this.options.name})` : this.component
  }

  protected root(): Target {
    return { name: "root", locate: { kind: "root" } }
  }

  /** A part matching `css` at or inside `from` */
  protected find({ from, name, css, self, text, exact }: FindOptions): Target {
    const match = text != null ? serializeTextMatch(text, { exact }) : undefined
    return { name, locate: { kind: "find", from, css, self, text: match } }
  }

  /** A part matching `css` among the elements `from` points to with `aria-controls` */
  protected controlled({ from, name, css }: Pick<FindOptions, "from" | "name" | "css">): Target {
    return { name, locate: { kind: "controlled", from, css } }
  }

  /** The nearest ancestor of `from` matching `css`, like the positioner around a popup's content */
  protected closest({ from, name, css }: Pick<FindOptions, "from" | "name" | "css">): Target {
    return { name, locate: { kind: "closest", from, css } }
  }

  /** A part of the same machine as `from`, for portalled parts that carry its id, like `data-drawer-content` */
  protected sameId({ from, fromAttr, name, attr }: SameIdOptions): Target {
    return { name, locate: { kind: "sameId", from, fromAttr, attr } }
  }

  /** The first of these targets that is in the page, for a part that can be found in more than one way */
  protected firstOf({ name, targets }: FirstOfOptions): Target {
    return { name, locate: { kind: "firstOf", targets } }
  }

  protected interactionType(options?: CallOptions): InteractionType {
    return options?.interactionType ?? this.driver.options.interactionType
  }

  /** Records an action, waits for its target, runs it and lets the machine settle */
  protected async act({ name, args = [], options, run }: ActOptions) {
    const interactionType = this.interactionType(options)
    const step: Step = {
      title: `${this.displayName} › ${name}(${formatArgs(args)})`,
      interactionType,
      status: "passed",
    }
    this.steps.push(step)
    try {
      await run(interactionType)
      await this.driver.settle()
    } catch (error) {
      step.status = "failed"
      if (error instanceof ModelError) throw error
      throw new ModelError({
        message: `${step.title} failed: ${(error as Error).message}`,
        steps: this.steps,
        parts: await this.describeParts(),
      })
    }
  }

  /** Records an assertion and retries `check` until it passes or the timeout runs out */
  protected async see({ name, args = [], check }: SeeOptions) {
    const step: Step = { title: `${this.displayName} › ${name}(${formatArgs(args)})`, status: "passed" }
    this.steps.push(step)
    const { timeout, interval } = this.driver.options
    let last: Expectation = { pass: false }
    let message = ""
    for (let elapsed = 0; ; elapsed += interval) {
      try {
        last = await check()
      } catch (error) {
        // Ambiguity won't resolve by waiting; other errors (a detached element mid-render) may
        if (error instanceof AmbiguousMatchError) {
          message = `${step.title} failed: ${error.message}`
          break
        }
        last = { pass: false, actual: (error as Error).message }
      }
      if (last.pass) return
      if (elapsed >= timeout) break
      await this.driver.wait(interval)
    }
    step.status = "failed"
    const actual = last.actual ? `\n  ${last.actual}` : ""
    throw new ModelError({
      message: message || `${step.title} failed after ${timeout}ms${actual}`,
      steps: this.steps,
      parts: await this.describeParts(),
    })
  }

  /** Waits until the target matches an element, then returns it */
  protected async waitFor(target: Target): Promise<ElementSnapshot> {
    const { timeout, interval } = this.driver.options
    for (let elapsed = 0; ; elapsed += interval) {
      const [el] = await this.driver.snapshot(target)
      if (el) return el
      if (elapsed >= timeout) throw new Error(`${target.name} not found after ${timeout}ms`)
      await this.driver.wait(interval)
    }
  }

  /** Clicks with a pointer, or focuses and presses Enter for keyboard */
  protected async press({ target, interactionType, delay, force }: PressOptions) {
    await this.waitFor(target)
    if (interactionType === "keyboard") {
      await this.driver.focus(target)
      await this.driver.press("Enter", target)
    } else {
      await this.driver.click(target, { interactionType, delay, force })
    }
  }

  // Actions every model has

  /** Presses a key on the focused element, `times` times */
  pressKey(key: string, times = 1) {
    const args = times === 1 ? [key] : [key, times]
    return this.act({
      name: "pressKey",
      args,
      run: async () => {
        for (let i = 0; i < times; i++) {
          await this.driver.press(key)
          if (i < times - 1) await this.driver.settle()
        }
      },
    })
  }

  /** Types text on the focused element, one key at a time */
  type(text: string) {
    return this.act({ name: "type", args: [text], run: () => this.driver.type(text) })
  }

  /** Pastes text into the focused element. In Playwright, goes through the real clipboard, and Chromium only */
  paste(text: string) {
    return this.act({ name: "paste", args: [text], run: () => this.driver.paste(text) })
  }

  /** Resets the form around the component, and fails if there is none */
  resetForm() {
    return this.act({
      name: "resetForm",
      run: async () => {
        const form = this.closest({ from: this.root(), name: "form", css: "form" })
        await this.waitFor(form)
        await this.driver.resetForm(form)
      },
    })
  }

  /** Lifts a pointer an earlier step left down, where it is */
  releasePointer() {
    return this.act({ name: "releasePointer", run: () => this.driver.releasePointer() })
  }

  /**
   * Replaces the pending text of an input method (IME) in the focused field, like `か` before it's confirmed. The first
   * call starts the composition. In Playwright, Chromium only
   */
  setComposition(text: string) {
    return this.act({ name: "setComposition", args: [text], run: () => this.driver.setComposition(text) })
  }

  /** Confirms the pending text as `text`, which ends the composition. In Playwright, Chromium only */
  commitComposition(text: string) {
    return this.act({ name: "commitComposition", args: [text], run: () => this.driver.commitComposition(text) })
  }

  /**
   * Runs axe on the component: its root and its parts, including ones rendered elsewhere, like a dialog's content.
   * Runs once, without retrying. Needs `axe-core` installed
   */
  async checkAccessibility(options: AccessibilityOptions = {}) {
    const step: Step = { title: `${this.displayName} › checkAccessibility()`, status: "passed" }
    this.steps.push(step)
    const disableRules = [...(this.driver.options.accessibility?.disableRules ?? []), ...(options.disableRules ?? [])]
    const targets = [this.root(), ...Object.values(this.parts())]
    const violations = await this.driver.checkAccessibility(targets, { disableRules })
    if (violations.length === 0) return
    step.status = "failed"
    const count = `${violations.length} violation${violations.length === 1 ? "" : "s"}`
    throw new ModelError({
      message: `${step.title} found ${count}:\n${formatViolations(violations)}`,
      steps: this.steps,
      parts: await this.describeParts(),
    })
  }

  /** Presses the pointer outside the component */
  clickOutside() {
    return this.act({ name: "clickOutside", run: () => this.driver.pointerOutside() })
  }

  /** Arrows the highlight from the highlighted item toward the target, and fails if it never gets there */
  protected async highlightWithKeys(target: Target, items: Target) {
    const isHighlighted = (el: ElementSnapshot | undefined) => el?.attrs["data-highlighted"] != null
    const keyOf = (el: ElementSnapshot) => el.attrs["data-value"] ?? el.attrs.id ?? el.text
    const all = await this.driver.snapshot(items)
    const goal = await this.first(target)
    const from = all.findIndex((el) => isHighlighted(el))
    const to = goal ? all.findIndex((el) => keyOf(el) === keyOf(goal)) : -1
    const key = to !== -1 && from > to ? "ArrowUp" : "ArrowDown"
    for (let i = 0; i <= all.length; i++) {
      if (isHighlighted(await this.first(target))) return
      await this.driver.press(key)
      await this.driver.settle()
    }
    if (!isHighlighted(await this.first(target))) throw new Error(`${target.name} was never highlighted`)
  }

  protected async first(target: Target): Promise<ElementSnapshot | undefined> {
    const [el] = await this.driver.snapshot(target)
    return el
  }

  async describeParts() {
    const lines = await Promise.all(
      Object.entries(this.parts()).map(async ([name, target]) => {
        const snapshots = await this.driver.snapshot(target).catch(() => [])
        return `  ${formatPart(name, snapshots)}`
      }),
    )
    return lines.join("\n")
  }

  /** Prints the steps so far and the current state of each part, and returns the same text */
  async debug() {
    const steps = this.steps.map((step) => `  ${step.status === "passed" ? "✓" : "✗"} ${step.title}`)
    const text = [`${this.displayName}`, "Steps:", ...steps, "Parts:", await this.describeParts()].join("\n")
    console.log(text)
    return text
  }
}

export function partSelector(scope: string, part: string) {
  return `[data-${scope}-${part}]`
}
