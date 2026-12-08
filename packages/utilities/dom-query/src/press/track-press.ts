import { addDomEvent, addGlobalEvent, getEventTarget } from "../event"
import { getEventPoint } from "../pointer"
import { contains, getWindow } from "../node"
import { isActiveElement } from "../focus"
import { callAll, noop } from "@zag-js/utils/functions"
import type { Point } from "../types"
import type { PressInput, PressPhase } from "./types"

export interface PressDetails {
  /**
   * What pressed it
   */
  pointerType: "mouse" | "touch" | "pen" | "keyboard"
  /**
   * Where the pointer is. For a key press, the center of the keyboard node
   */
  point: Point
  /**
   * The event behind this report: a pointer event, the key event, or the blur that cancelled a key press
   */
  event: PointerEvent | KeyboardEvent | FocusEvent
}

export interface TrackPressOptions {
  /**
   * The element pressed with a pointer
   */
  pointerNode: Element | null
  /**
   * The element pressed with a key while focused
   * @default pointerNode
   */
  keyboardNode?: Element | null | undefined
  /**
   * Which keys press it
   * @default Enter
   */
  isValidKey?(event: KeyboardEvent): boolean
  /**
   * Called when a press starts
   */
  onPressStart?(details: PressDetails): void
  /**
   * Called when a press ends, whether it counted or not
   */
  onPressEnd?(details: PressDetails): void
  /**
   * Called after `onPressEnd` when the press counted: released on the element, or the key released while focused
   */
  onPress?(details: PressDetails): void
}

/**
 * Follows presses on an element by pointer or key. Every press calls `onPressStart` and then `onPressEnd`; one that
 * counts also calls `onPress`. One press at a time: every input goes through `send`. Returns a cleanup.
 */
export function trackPress(options: TrackPressOptions) {
  const {
    pointerNode,
    keyboardNode = pointerNode,
    onPress,
    onPressStart,
    onPressEnd,
    isValidKey = (e) => e.key === "Enter",
  } = options

  if (!pointerNode) return noop

  const win = getWindow(pointerNode)

  /* -----------------------------------------------------------------------------
   * State
   * -----------------------------------------------------------------------------*/

  const state = {
    phase: "idle" as PressPhase,
    pointerId: null as number | null,
  }

  let removePointerListeners: VoidFunction = noop
  let removeKeyListeners: VoidFunction = noop

  const pointerDetails = (event: PointerEvent): PressDetails => ({
    pointerType: (event.pointerType || "mouse") as PressDetails["pointerType"],
    point: getEventPoint(event),
    event,
  })

  const keyDetails = (event: KeyboardEvent | FocusEvent): PressDetails => {
    const rect = (keyboardNode ?? pointerNode).getBoundingClientRect()
    return {
      pointerType: "keyboard",
      point: { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 },
      event,
    }
  }

  /* -----------------------------------------------------------------------------
   * Transitions: every input goes through here
   * -----------------------------------------------------------------------------*/

  function send(input: PressInput) {
    switch (input.type) {
      case "POINTER_DOWN": {
        const { event } = input
        if (state.phase === "key") return
        // another pointer while one is down; the same id means its release was missed
        if (state.phase === "pointer" && event.pointerId !== state.pointerId) return

        removePointerListeners()
        state.phase = "pointer"
        state.pointerId = event.pointerId
        removePointerListeners = addPointerListeners()

        if (isActiveElement(keyboardNode) && event.pointerType === "mouse") {
          event.preventDefault()
        }

        onPressStart?.(pointerDetails(event))
        return
      }

      case "POINTER_UP": {
        if (state.phase !== "pointer") return
        endPointerPress()
        const details = pointerDetails(input.event)
        onPressEnd?.(details)
        if (contains(pointerNode, getEventTarget<Element>(input.event))) onPress?.(details)
        return
      }

      case "POINTER_CANCEL":
        if (state.phase !== "pointer") return
        endPointerPress()
        onPressEnd?.(pointerDetails(input.event))
        return

      case "FOCUS":
        removeKeyListeners()
        removeKeyListeners = addKeyListeners()
        return

      case "BLUR":
        removeKeyListeners()
        removeKeyListeners = noop
        if (state.phase !== "key") return
        state.phase = "idle"
        onPressEnd?.(keyDetails(input.event))
        return

      case "KEY_DOWN":
        // auto-repeat lands here too, while the key phase is on
        if (state.phase !== "idle" || !isValidKey(input.event)) return
        state.phase = "key"
        onPressStart?.(keyDetails(input.event))
        return

      case "KEY_UP": {
        if (state.phase !== "key" || !isValidKey(input.event)) return
        state.phase = "idle"
        const details = keyDetails(input.event)
        onPressEnd?.(details)
        onPress?.(details)
        return
      }
    }
  }

  function endPointerPress() {
    state.phase = "idle"
    state.pointerId = null
    removePointerListeners()
    removePointerListeners = noop
  }

  /* -----------------------------------------------------------------------------
   * Listeners: they only turn DOM events into inputs
   * -----------------------------------------------------------------------------*/

  const isOurs = (event: PointerEvent) => event.pointerId === state.pointerId

  // added while a pointer is down, removed when it lifts or is cancelled; shared with other trackers on the window
  function addPointerListeners() {
    return callAll(
      addGlobalEvent<PointerEvent>(win, "pointerup", (event) => {
        if (isOurs(event)) send({ type: "POINTER_UP", event })
      }),
      addGlobalEvent<PointerEvent>(win, "pointercancel", (event) => {
        if (isOurs(event)) send({ type: "POINTER_CANCEL", event })
      }),
    )
  }

  // added while the keyboard node has focus, removed on blur
  function addKeyListeners() {
    return callAll(
      addDomEvent(keyboardNode, "keydown", (event) => send({ type: "KEY_DOWN", event })),
      addDomEvent(keyboardNode, "keyup", (event) => send({ type: "KEY_UP", event })),
      addDomEvent(keyboardNode, "blur", (event) => send({ type: "BLUR", event })),
    )
  }

  const removeStartListeners = callAll(
    addDomEvent(pointerNode, "pointerdown", (event) => send({ type: "POINTER_DOWN", event })),
    addDomEvent(keyboardNode, "focus", () => send({ type: "FOCUS" })),
  )

  if (isActiveElement(keyboardNode)) send({ type: "FOCUS" })

  return () => {
    removeStartListeners()
    removePointerListeners()
    removeKeyListeners()
    state.phase = "idle"
  }
}
