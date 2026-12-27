import { describe, expect, test } from "vitest"
import { act } from "@testing-library/preact"
import { createMachine } from "@zag-js/core"
import { flush, renderMachine } from "./render"

describe("bindable", () => {
  test("reads see a value set earlier in the same task", async () => {
    const machine = createMachine<any>({
      initialState() {
        return "idle"
      },
      context({ bindable }) {
        return { count: bindable(() => ({ defaultValue: 0 })) }
      },
      states: {
        idle: {
          on: {
            INC: { actions: ["inc"] },
          },
        },
      },
      implementations: {
        actions: {
          inc({ context }) {
            context.set("count", context.get("count") + 1)
          },
        },
      },
    })

    const { result } = renderMachine(machine)
    await flush()

    // e.g. several `transitionend` events dispatched before a render
    await act(async () => {
      result.current.send({ type: "INC" })
      result.current.send({ type: "INC" })
      result.current.send({ type: "INC" })
    })

    expect(result.current.context.get("count")).toBe(3)
  })

  describe("several sets before a render", () => {
    const setup = async (params: { value?: number } = {}) => {
      const onChange = vi.fn()
      const machine = createMachine<any>({
        initialState() {
          return "idle"
        },
        context({ bindable }) {
          return { count: bindable(() => ({ defaultValue: 0, onChange, ...params })) }
        },
        states: {
          idle: {
            on: {
              SET: { actions: ["set"] },
              INC: { actions: ["inc"] },
            },
          },
        },
        implementations: {
          actions: {
            set({ context, event }) {
              context.set("count", event.value)
            },
            inc({ context }) {
              context.set("count", (prev: number) => prev + 1)
            },
          },
        },
      })
      const { result } = renderMachine(machine)
      await act(async () => {})
      return { result, onChange }
    }

    test("updaters receive the latest value", async () => {
      const { result } = await setup()
      await act(async () => {
        result.current.send({ type: "INC" })
        result.current.send({ type: "INC" })
      })
      expect(result.current.context.get("count")).toBe(2)
    })

    test("going back to the first value is reported", async () => {
      const { result, onChange } = await setup()
      await act(async () => {
        result.current.send({ type: "SET", value: 5 })
        result.current.send({ type: "SET", value: 0 })
      })
      expect(onChange).toHaveBeenCalledTimes(2)
      expect(onChange).toHaveBeenLastCalledWith(0, 5)
    })

    test("a repeated value is reported once", async () => {
      const { result, onChange } = await setup()
      await act(async () => {
        result.current.send({ type: "SET", value: 5 })
        result.current.send({ type: "SET", value: 5 })
      })
      expect(onChange).toHaveBeenCalledTimes(1)
    })

    test("a controlled value is compared with the prop", async () => {
      const { result, onChange } = await setup({ value: 0 })
      await act(async () => {
        result.current.send({ type: "SET", value: 5 })
        result.current.send({ type: "SET", value: 6 })
      })
      expect(result.current.context.get("count")).toBe(0)
      expect(onChange).toHaveBeenLastCalledWith(6, 0)
    })
  })
})
