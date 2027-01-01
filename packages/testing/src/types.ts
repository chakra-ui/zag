export type InteractionType = "mouse" | "keyboard" | "touch"

/**
 * Real input from a test runner, like `userEvent` from `vitest/browser` or a `@testing-library/user-event` instance.
 * Keys use the user-event syntax: `{Escape}`, `{ArrowDown}`.
 */
export interface InputOptions {
  /** How long the input may wait for the element to be actionable, in ms */
  timeout: number
  /** Skip the actionability checks */
  force?: boolean | undefined
}

export interface InputAdapter {
  click(element: Element, options: InputOptions): Promise<unknown>
  hover(element: Element, options: InputOptions): Promise<unknown>
  unhover?(element: Element, options: InputOptions): Promise<unknown>
  keyboard(text: string): Promise<unknown>
  type(element: Element, text: string, options: InputOptions): Promise<unknown>
}

export interface AccessibilityOptions {
  /** axe rule ids to skip, like `color-contrast`. Added to the ones set with `configure` */
  disableRules?: string[] | undefined
}

export interface AccessibilityViolation {
  /** The axe rule id, like `button-name` */
  id: string
  impact: string | null
  help: string
  /** HTML of each element that failed */
  nodes: string[]
}

export interface TestingOptions {
  /** The input path actions take. @default "mouse" */
  interactionType?: InteractionType | undefined
  /** How long assertions retry and actions wait for their target, in ms. @default 1000 */
  timeout?: number | undefined
  /** How long to wait between retries, in ms. @default 20 */
  interval?: number | undefined
  /** Advances fake timers. Set it when the test fakes timers, so waits don't hang */
  advanceTimers?: ((ms: number) => unknown) | undefined
  /**
   * Real input for the DOM driver, or a function that loads it. `false`, or a loader that finds none, makes the DOM
   * driver dispatch full event sequences itself
   */
  input?: InputAdapter | (() => Promise<InputAdapter | undefined>) | false | undefined
  /** Defaults for `checkAccessibility` */
  accessibility?: AccessibilityOptions | undefined
}

export interface ResolvedOptions extends TestingOptions {
  interactionType: InteractionType
  timeout: number
  interval: number
}

export interface ModelOptions extends TestingOptions {
  /** The name used in step logs and errors, like `Country` in `Select(Country)`. Defaults to the root filter's text */
  name?: string | undefined
}

export interface CallOptions {
  interactionType?: InteractionType | undefined
}

export interface ClickOptions extends CallOptions {
  /** Time between press and release, in ms */
  delay?: number | undefined
  /**
   * Click even when the element isn't actionable (disabled, covered, moving), to check that nothing happens. Real input
   * otherwise waits for the element to be enabled
   */
  force?: boolean | undefined
  /** Where to press, in px from the element's top-left corner. Defaults to the center */
  position?: Point | undefined
  /** Keys held during the click, like `Shift` to extend a selection */
  modifiers?: Modifier[] | undefined
}

export interface RightClickOptions {
  /** Where to press, in px from the element's top-left corner. Defaults to the center */
  position?: Point | undefined
}

export interface DispatchPointerOptions {
  type: "pointerdown" | "pointermove" | "pointerup"
  pointerType: "mouse" | "touch" | "pen"
  /** In px from the element's top-left corner. Defaults to the center */
  position?: Point | undefined
}

/** `ControlOrMeta` is `Meta` on macOS, else `Control` */
export type Modifier = "Alt" | "Control" | "ControlOrMeta" | "Meta" | "Shift"

export interface Point {
  x: number
  y: number
}

/** An element's box in the viewport, in px */
export interface Box extends Point {
  width: number
  height: number
}

export interface WheelOptions {
  /** Horizontal scroll amount, in px */
  deltaX?: number | undefined
  /** Vertical scroll amount, in px */
  deltaY?: number | undefined
}

export interface MovePointerOptions {
  /** Where to move, in px from the element's top-left corner; it may be outside the element. Defaults to the center */
  position?: Point | undefined
}

export interface DragOptions {
  /** Where to press, in px from the element's top-left corner */
  from: Point
  /** Where to release, in px from the element's top-left corner when the drag starts */
  to: Point
  /** Pointer moves between press and release. @default 1 */
  steps?: number | undefined
  /** Lift the pointer at the end. Turn off to check the gesture mid-drag, then call `releasePointer`. @default true */
  release?: boolean | undefined
}

export interface TouchDragOptions {
  /** Where to press, in px from the element's top-left corner */
  from: Point
  /** Where to release, in px from the element's top-left corner when the drag starts */
  to: Point
  /** Finger moves between press and release. @default 1 */
  steps?: number | undefined
}

export interface FlickOptions {
  /** Where to press, in px from the element's top-left corner */
  from: Point
  /** Where to release, in px from the element's top-left corner when the flick starts */
  to: Point
}

export interface DragOntoOptions {
  /** Pointer moves between press and release. @default 1 */
  steps?: number | undefined
  /** Lift the pointer at the end. Turn off to check the gesture mid-drag, then call `releasePointer`. @default true */
  release?: boolean | undefined
}

/**
 * Text to find something by. A string matches the whole text after whitespace is collapsed; when nothing matches
 * exactly, it matches as a case-insensitive substring, unless `exact` is set. A RegExp is tested against the text.
 * More than one match is an error, so a test never acts on the wrong element.
 */
export type TextMatch = string | RegExp

export interface TextMatchOptions {
  /** Only match the whole text, never a substring. @default false */
  exact?: boolean | undefined
}

/** A `TextMatch` in a form that can be sent into the page */
export type SerializedTextMatch =
  | { kind: "string"; value: string; exact: boolean }
  | { kind: "regexp"; source: string; flags: string }

/** How to find the component's root. More than one match is an error */
export interface RootFilter extends TextMatchOptions {
  /** Matches `data-testid` on the root or inside it */
  testId?: string | undefined
  /** Matches the accessible name of the root or a labelled part inside it, like the select's trigger */
  label?: TextMatch | undefined
  /** Matches the root's text */
  text?: TextMatch | undefined
}

export interface ElementSnapshot {
  tag: string
  /** Explicit or implicit ARIA role */
  role: string | null
  /** Accessible name */
  name: string
  attrs: Record<string, string>
  /** Normalized text, without script and style content */
  text: string
  /** Rendered, not `visibility: hidden`, with a non-empty box. Opacity doesn't count */
  visible: boolean
  focused: boolean
  /** Focus is on the element or inside it, shadow roots included */
  focusWithin: boolean
  /** Focused and matching `:focus-visible`, so the browser draws a focus ring */
  focusVisible: boolean
  /** Native or `aria-checked`; `null` when the element can't be checked */
  checked: boolean | "mixed" | null
  value: string | null
  /** Native disabled, or `aria-disabled` on the element or an ancestor */
  disabled: boolean
  selectedValues: string[] | null
  /** The text selection of an input or textarea, `null` for other elements */
  selection: { start: number; end: number } | null
  /** Scroll offsets and how far the element can scroll, in px. `left` is negative when scrolled in right-to-left */
  scroll: { top: number; left: number; maxTop: number; maxLeft: number }
}

/** Where a target is found, resolved again on every use */
export type Locate =
  | { kind: "root" }
  | { kind: "find"; from: Target; css: string; self?: boolean | undefined; text?: SerializedTextMatch | undefined }
  | { kind: "controlled"; from: Target; css: string }
  | { kind: "closest"; from: Target; css: string }
  /** Anywhere in `from`'s document or shadow root, for portalled parts nothing links to */
  | { kind: "document"; from: Target; css: string }
  /** Anywhere in `from`'s document, with the machine id in `attr` that `from` has in `fromAttr` */
  | { kind: "sameId"; from: Target; fromAttr: string; attr: string }
  /** The first of these targets that is in the page */
  | { kind: "firstOf"; targets: Target[] }

export interface Target {
  readonly name: string
  readonly locate: Locate
}

export interface Driver {
  readonly options: ResolvedOptions
  /** Elements the target matches right now, in document order */
  snapshot(target: Target): Promise<ElementSnapshot[]>
  click(target: Target, options: ClickOptions & { interactionType: InteractionType }): Promise<void>
  /** Two clicks in a row, firing `dblclick` */
  doubleClick(target: Target): Promise<void>
  focus(target: Target): Promise<void>
  hover(target: Target): Promise<void>
  /** Moves the pointer off the element */
  unhover(target: Target): Promise<void>
  /** Presses a key on the target, or on the focused element */
  press(key: string, target?: Target): Promise<void>
  type(text: string, target?: Target): Promise<void>
  /** Pastes text into the focused element */
  paste(text: string): Promise<void>
  /** Replaces the pending IME text in the focused field, starting a composition when there is none */
  setComposition(text: string): Promise<void>
  /** Ends the composition with this text */
  commitComposition(text: string): Promise<void>
  /** Focuses a text field and replaces its value with one input event, like typing over a full selection */
  fill(target: Target, value: string): Promise<void>
  /** Chooses an option of a native `select` by its value */
  selectOption(target: Target, value: string): Promise<void>
  /** Resets the target, a form, like its reset button does */
  resetForm(target: Target): Promise<void>
  /** Moves focus off the target, firing `blur` and `focusout` */
  blur(target: Target): Promise<void>
  /** A right-button click, which fires `contextmenu` */
  rightClick(target: Target, options?: RightClickOptions): Promise<void>
  /** Fires one pointer event on the target, for gestures real input can't express, like a touch held in place */
  dispatchPointer(target: Target, options: DispatchPointerOptions): Promise<void>
  pointerOutside(): Promise<void>
  /** The first match's box, or `null` when nothing matches */
  box(target: Target): Promise<Box | null>
  /** Presses a pointer on the target, moves it and releases it */
  drag(target: Target, options: DragOptions): Promise<void>
  /** Drags the target with a finger. In Playwright, Chromium only */
  touchDrag(target: Target, options: TouchDragOptions): Promise<void>
  /** Presses a pointer on the target, moves it and releases it while it's still moving fast. In Playwright, Chromium only */
  flick(target: Target, options: FlickOptions): Promise<void>
  /**
   * Presses a pointer on the target's center, moves onto `destination`'s center and releases there. `destination` is
   * found once the pointer is down, so pressing may render it, like an item in a popup the press opens
   */
  dragOnto(target: Target, destination: Target, options?: DragOntoOptions): Promise<void>
  /** Moves the pointer over the target, pressed or not */
  movePointerTo(target: Target, options?: MovePointerOptions): Promise<void>
  /** Presses the pointer where it is, after `movePointerTo`, and leaves it down */
  pressPointer(): Promise<void>
  /** Lifts a pointer left down by `pressPointer`, or by a drag with `release: false`, where it is */
  releasePointer(): Promise<void>
  /** Turns the mouse wheel with the pointer over the target's center */
  wheel(target: Target, options: WheelOptions): Promise<void>
  /** Waits until every animation on the target and inside it has finished */
  waitForAnimations(target: Target): Promise<void>
  /** Waits `ms`, advancing fake timers when configured */
  wait(ms: number): Promise<void>
  /** Lets deferred work run after an action */
  settle(): Promise<void>
  /**
   * Does what the browser does when find-in-page matches text in `hidden="until-found"` content: fires `beforematch`,
   * then removes `hidden`. All targets in one task, after the page's next frame
   */
  findInPage(targets: Target[]): Promise<void>
  /** Runs axe on the elements the targets match. Needs `axe-core` installed */
  checkAccessibility(targets: Target[], options: AccessibilityOptions): Promise<AccessibilityViolation[]>
}
