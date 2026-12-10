import { describe, expect, test, vi } from "vitest"
import { act, render } from "@testing-library/react"
import { createMachine, type Machine } from "@zag-js/core"
import { StrictMode, useImperativeHandle, useRef } from "react"
import { useMachine } from "../src"
import { flush } from "./render"

interface TestHandle {
  send: (event: any) => void
  state: string
}

function TestRig({ machine, handle }: { machine: Machine<any>; handle: { current: TestHandle | null } }) {
  const service = useMachine<any>(machine)
  const ref = useRef<TestHandle | null>(null)
  useImperativeHandle<TestHandle | null, TestHandle>(ref, () => ({
    send: service.send,
    state: service.state.get() as string,
  }))
  // expose via the passed-in container so the test can reach it without a forwardRef chain
  handle.current = ref.current ?? {
    send: service.send,
    state: service.state.get() as string,
  }
  return null
}

function renderStrict(machine: Machine<any>) {
  const handle: { current: TestHandle | null } = { current: null }
  const utils = render(
    <StrictMode>
      <TestRig machine={machine} handle={handle} />
    </StrictMode>,
  )
  return { ...utils, handle }
}

describe("React Strict Mode", () => {
  test("the double mount starts entry effects once, and closing cleans them up", async () => {
    // chakra-ui/chakra-ui#10793: the mount → cleanup → mount cycle must leave no setup without
    // its cleanup, or resources like body styles and layer-stack entries leak
    const setupSpy = vi.fn()
    const cleanupSpy = vi.fn()

    const machine = createMachine<any>({
      initialState() {
        return "open"
      },
      states: {
        open: {
          effects: ["track"],
          on: {
            CLOSE: { target: "closed" },
          },
        },
        closed: {},
      },
      implementations: {
        effects: {
          track() {
            setupSpy()
            return () => cleanupSpy()
          },
        },
      },
    })

    const { handle } = renderStrict(machine)
    await flush()

    // the discarded first mount never starts, so effects don't run twice side by side
    expect(setupSpy).toHaveBeenCalledTimes(1)
    expect(cleanupSpy).not.toHaveBeenCalled()

    await act(async () => handle.current!.send({ type: "CLOSE" }))
    await flush()

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })

  test("mutations made by entry effects are fully reverted on close", async () => {
    // Mirrors the original chakra issue: dialog locks body scroll, then under Strict Mode
    // the body must be fully restored after the dialog closes.
    let lockCount = 0
    const ATTR = "data-test-lock"

    const machine = createMachine<any>({
      initialState() {
        return "open"
      },
      states: {
        open: {
          effects: ["lockScroll"],
          on: {
            CLOSE: { target: "closed" },
          },
        },
        closed: {},
      },
      implementations: {
        effects: {
          lockScroll() {
            lockCount++
            document.body.setAttribute(ATTR, "")
            return () => {
              lockCount--
              if (lockCount === 0) document.body.removeAttribute(ATTR)
            }
          },
        },
      },
    })

    const { handle } = renderStrict(machine)
    await flush()

    expect(document.body.hasAttribute(ATTR)).toBe(true)
    expect(lockCount).toBe(1)

    await act(async () => handle.current!.send({ type: "CLOSE" }))
    await flush()

    expect(lockCount).toBe(0)
    expect(document.body.hasAttribute(ATTR)).toBe(false)
  })

  test("unmount under Strict Mode also fires every entry-effect cleanup", async () => {
    let lockCount = 0

    const machine = createMachine<any>({
      initialState() {
        return "open"
      },
      states: {
        open: {
          effects: ["lockScroll"],
        },
      },
      implementations: {
        effects: {
          lockScroll() {
            lockCount++
            return () => {
              lockCount--
            }
          },
        },
      },
    })

    const { unmount } = renderStrict(machine)
    await flush()

    expect(lockCount).toBe(1)

    await act(async () => unmount())
    await flush()

    expect(lockCount).toBe(0)
  })

  test("root-level (machine.effects) start once and clean up under Strict Mode", async () => {
    const setupSpy = vi.fn()
    const cleanupSpy = vi.fn()

    const machine = createMachine<any>({
      initialState() {
        return "idle"
      },
      effects: ["rootEffect"],
      states: {
        idle: {},
      },
      implementations: {
        effects: {
          rootEffect() {
            setupSpy()
            return () => cleanupSpy()
          },
        },
      },
    })

    const { unmount } = renderStrict(machine)
    await flush()

    expect(setupSpy).toHaveBeenCalledTimes(1)

    await act(async () => unmount())
    await flush()

    expect(cleanupSpy).toHaveBeenCalledTimes(1)
  })

  test("unmounting before the machine starts leaves no entry-effect mutations behind", async () => {
    // A dialog that mounts and unmounts in the same tick must not apply its scroll lock
    const ATTR = "data-test-lock"
    const lockScroll = vi.fn(() => {
      document.body.setAttribute(ATTR, "")
      return () => document.body.removeAttribute(ATTR)
    })

    const machine = createMachine<any>({
      initialState() {
        return "open"
      },
      states: {
        open: {
          effects: ["lockScroll"],
        },
      },
      implementations: {
        effects: { lockScroll },
      },
    })

    const { unmount } = renderStrict(machine)
    unmount()
    await flush()

    expect(lockScroll).not.toHaveBeenCalled()
    expect(document.body.hasAttribute(ATTR)).toBe(false)
  })

  test("watch does not track the double mount as a change", async () => {
    const notify = vi.fn()

    const machine = createMachine<any>({
      initialState() {
        return "idle"
      },
      states: {
        idle: {},
      },
      context({ bindable }) {
        return { value: bindable(() => ({ defaultValue: "foo" })) }
      },
      watch({ track, context, action }) {
        track([() => context.get("value")], () => {
          action(["notify"])
        })
      },
      implementations: {
        actions: {
          notify,
        },
      },
    })

    renderStrict(machine)
    await flush()

    expect(notify).not.toHaveBeenCalled()
  })
})
