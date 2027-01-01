import { resolveOptions } from "../config"
import { finishAnimations, matchRoots, pickByText, serializeElements } from "../in-page"
import { axeRunOptions, loadAxe, toViolations } from "../axe"
import { AmbiguousMatchError, formatRootFilter, serializeRootFilter } from "../text"
import type {
  AccessibilityOptions,
  ClickOptions,
  DispatchPointerOptions,
  DragOntoOptions,
  DragOptions,
  FlickOptions,
  Driver,
  InputAdapter,
  InteractionType,
  MovePointerOptions,
  RightClickOptions,
  RootFilter,
  Target,
  TouchDragOptions,
  TestingOptions,
  WheelOptions,
} from "../types"
import * as input from "./input"

export type RootSource = Element | (() => Element | null)

let runnerDefaults: TestingOptions = {}

/** Defaults a runner entry sets once on import, like `/vitest` wiring fake timers. `configure` overrides them */
export function setRunnerDefaults(options: TestingOptions) {
  runnerDefaults = options
}

export interface FindRootOptions {
  /** Selector of the element a model is rooted at, like the select's root part */
  anchor: string
  filter: RootFilter
  /** Where to look: an element (itself included) or a document. @default document */
  scope?: ParentNode | undefined
}

/** Finds the one root that matches the filter, among the elements matching `anchor` */
export function findRoot({ anchor, filter, scope = document }: FindRootOptions): () => Element | null {
  return () => {
    const candidates = Array.from(scope.querySelectorAll(anchor))
    if (scope instanceof Element && scope.matches(anchor)) candidates.unshift(scope)
    const matches = matchRoots(candidates, serializeRootFilter(filter))
    if (matches.length > 1) {
      const texts = serializeElements(matches.map((index) => candidates[index])).map((el) => el.name || el.text)
      throw new AmbiguousMatchError(formatRootFilter(filter), texts)
    }
    return matches.length === 1 ? candidates[matches[0]] : null
  }
}

/** Drives elements in the current document: jsdom, happy-dom, or a real browser page */
export class DomDriver implements Driver {
  private readonly getRoot: () => Element | null
  private pointer: input.PointerPosition | undefined
  private held: input.PointerPosition | undefined

  /** @param options the model's options, which win over `configure` and runner defaults */
  constructor(
    root: RootSource,
    private readonly modelOptions: TestingOptions = {},
  ) {
    this.getRoot = typeof root === "function" ? root : () => root
  }

  // Resolved on each use, so `configure` calls after construction apply
  get options(): Driver["options"] {
    return resolveOptions(this.modelOptions, runnerDefaults)
  }

  private get doc() {
    return this.getRoot()?.ownerDocument ?? document
  }

  resolve(target: Target): Element[] {
    const { locate } = target
    if (locate.kind === "root") {
      const root = this.getRoot()
      return root ? [root] : []
    }

    if (locate.kind === "firstOf") {
      for (const candidate of locate.targets) {
        const matches = this.resolve(candidate)
        if (matches.length > 0) return matches
      }
      return []
    }

    const [from] = this.resolve(locate.from)
    if (!from) return []

    let elements: Element[]
    if (locate.kind === "closest") {
      const match = from.parentElement?.closest(locate.css)
      return match ? [match] : []
    }
    if (locate.kind === "document") {
      const scope = from.getRootNode() as Document | ShadowRoot
      return Array.from(scope.querySelectorAll(locate.css))
    }
    if (locate.kind === "sameId") {
      const id = from.getAttribute(locate.fromAttr)
      const scope = from.getRootNode() as Document | ShadowRoot
      return Array.from(scope.querySelectorAll(`[${locate.attr}]`)).filter((el) => el.getAttribute(locate.attr) === id)
    }
    if (locate.kind === "controlled") {
      const ids = (from.getAttribute("aria-controls") ?? "").split(/\s+/).filter(Boolean)
      const scope = from.getRootNode() as Document | ShadowRoot
      elements = ids
        .map((id) => scope.getElementById?.(id) ?? from.ownerDocument.getElementById(id))
        .filter((el): el is HTMLElement => !!el && el.matches(locate.css))
    } else {
      elements = Array.from(from.querySelectorAll(locate.css))
      if (locate.self && from.matches(locate.css)) elements.unshift(from)
    }

    if (locate.kind === "find" && locate.text != null) {
      const matches = pickByText(elements, locate.text).map((index) => elements[index])
      if (matches.length > 1)
        throw new AmbiguousMatchError(
          target.name,
          serializeElements(matches).map((el) => el.text),
        )
      return matches
    }
    return elements
  }

  private one(target: Target) {
    const [el] = this.resolve(target)
    if (!el) throw new Error(`${target.name} not found`)
    return el
  }

  /** The input adapter, loading it first when the option is a loader */
  private async inputAdapter(): Promise<InputAdapter | undefined> {
    const option = this.options.input
    return typeof option === "function" ? await option() : option || undefined
  }

  async snapshot(target: Target) {
    return serializeElements(this.resolve(target))
  }

  async click(target: Target, options: ClickOptions & { interactionType: InteractionType }) {
    const el = this.one(target)
    // The input adapter has no position or modifiers, so those clicks use built-in events
    const adapter = await this.inputAdapter()
    if (adapter && !options.position && !options.modifiers?.length) {
      await adapter.click(el, { timeout: this.options.timeout, force: options.force })
      return
    }
    const pointerType = options.interactionType === "touch" ? "touch" : "mouse"
    await input.click(el, {
      pointerType,
      force: options.force,
      delay: options.delay,
      position: options.position,
      modifiers: options.modifiers,
      wait: (ms) => this.wait(ms),
    })
  }

  async doubleClick(target: Target) {
    input.doubleClick(this.one(target))
  }

  async box(target: Target) {
    const [el] = this.resolve(target)
    if (!el) return null
    const rect = el.getBoundingClientRect()
    return { x: rect.left, y: rect.top, width: rect.width, height: rect.height }
  }

  async drag(target: Target, options: DragOptions) {
    this.held = await input.drag(this.one(target), { ...options, wait: (ms) => this.wait(ms) })
  }

  async touchDrag(target: Target, options: TouchDragOptions) {
    await input.touchDrag(this.one(target), { ...options, wait: (ms) => this.wait(ms) })
  }

  async flick(target: Target, options: FlickOptions) {
    await this.drag(target, { ...options, steps: 2 })
  }

  async waitForAnimations(target: Target) {
    await finishAnimations(this.one(target))
  }

  async dragOnto(target: Target, destination: Target, options: DragOntoOptions = {}) {
    this.held = await input.dragOnto(this.one(target), {
      ...options,
      destination: () => this.one(destination),
      wait: (ms) => this.wait(ms),
    })
  }

  async movePointerTo(target: Target, { position }: MovePointerOptions = {}) {
    this.pointer = input.movePointerTo(this.one(target), { position, pressed: !!this.held })
    if (!this.held) return
    this.held = this.pointer
    await this.wait(16)
  }

  async pressPointer() {
    if (!this.pointer) throw new Error("move the pointer with `movePointerTo` before pressing it")
    input.pressPointer(this.pointer)
    this.held = this.pointer
    await this.wait(16)
  }

  async releasePointer() {
    if (!this.held) return
    input.releasePointer(this.held)
    this.held = undefined
  }

  async wheel(target: Target, options: WheelOptions) {
    input.wheel(this.one(target), options)
  }

  async focus(target: Target) {
    input.keyboardFocus(this.one(target) as HTMLElement)
  }

  async hover(target: Target) {
    const el = this.one(target)
    const adapter = await this.inputAdapter()
    if (adapter) await adapter.hover(el, { timeout: this.options.timeout })
    else input.hover(el)
  }

  async unhover(target: Target) {
    const el = this.one(target)
    const adapter = await this.inputAdapter()
    if (adapter?.unhover) await adapter.unhover(el, { timeout: this.options.timeout })
    else input.unhover(el)
  }

  async press(key: string, target?: Target) {
    const el = target ? this.one(target) : undefined
    const adapter = await this.inputAdapter()
    if (adapter) {
      ;(el as HTMLElement | undefined)?.focus()
      await adapter.keyboard(input.toKeyboardSyntax(key))
      return
    }
    input.press(key, { doc: this.doc, target: el })
  }

  async type(text: string, target?: Target) {
    const el = target ? this.one(target) : undefined
    const adapter = await this.inputAdapter()
    if (adapter) {
      if (el) await adapter.type(el, text, { timeout: this.options.timeout })
      else await adapter.keyboard(Array.from(text).map(input.toKeyboardSyntax).join(""))
      return
    }
    if (el && this.doc.activeElement !== el) (el as HTMLElement).focus()
    for (const char of text) {
      input.press(char, { doc: this.doc, target: el })
      await this.settle()
    }
  }

  // Input adapters can't paste given text, so this always uses built-in events
  async paste(text: string) {
    input.paste(this.doc, text)
  }

  // Input adapters can't compose, so these always use built-in events
  async setComposition(text: string) {
    input.setComposition(this.doc, text)
  }

  async commitComposition(text: string) {
    input.commitComposition(this.doc, text)
  }

  async fill(target: Target, value: string) {
    // The input adapter can't clear a field, so this always uses built-in events
    input.fill(this.one(target), value)
  }

  async selectOption(target: Target, value: string) {
    input.selectOption(this.one(target), value)
  }

  async resetForm(target: Target) {
    ;(this.one(target) as HTMLFormElement).reset()
  }

  async blur(target: Target) {
    ;(this.one(target) as HTMLElement).blur()
  }

  async rightClick(target: Target, options: RightClickOptions = {}) {
    input.rightClick(this.one(target), options)
  }

  async dispatchPointer(target: Target, options: DispatchPointerOptions) {
    input.dispatchPointer(this.one(target), options)
  }

  async pointerOutside() {
    input.pointerOutside(this.doc)
  }

  async wait(ms: number) {
    if (this.options.advanceTimers) {
      await this.options.advanceTimers(ms)
      return
    }
    await new Promise((resolve) => setTimeout(resolve, ms))
  }

  async settle() {
    // Machines defer sends to a microtask, and some effects (outside-press listeners, focus) to the next frame
    await this.wait(0)
    await this.wait(16)
  }

  async checkAccessibility(targets: Target[], options: AccessibilityOptions) {
    const axe = await loadAxe()
    const elements = [...new Set(targets.flatMap((target) => this.resolve(target)))]
    if (elements.length === 0) return []
    const results = await (axe.run as (context: unknown, options: unknown) => Promise<{ violations: any[] }>)(
      { include: elements },
      axeRunOptions(options),
    )
    return toViolations(results.violations)
  }

  async findInPage(targets: Target[]) {
    const elements = targets.map((target) => this.one(target))
    const win = this.doc.defaultView
    // Effects attach their listeners on the frame after the machine starts
    const frame = () =>
      new Promise<void>((resolve) =>
        win?.requestAnimationFrame ? win.requestAnimationFrame(() => resolve()) : setTimeout(resolve, 16),
      )
    await frame()
    await frame()
    for (const el of elements) {
      el.dispatchEvent(new Event("beforematch"))
      el.removeAttribute("hidden")
    }
  }
}
