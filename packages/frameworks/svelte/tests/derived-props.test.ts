import { describe, expect, test, vi } from "vitest"
import { createMachine } from "@zag-js/core"
import { mount, settled, unmount } from "svelte"
import DerivedProp from "./DerivedProp.svelte"

// Props and scope computed from a component's $derived, read by the machine after the component unmounts
function renderDerivedProp() {
  let readAfterStop!: () => unknown[]
  let api!: { setCount: (next: number) => void }

  const machine = createMachine<any>({
    props({ props }) {
      return { ...props }
    },
    initialState() {
      return "idle"
    },
    states: {
      idle: {},
    },
    computed: {
      rootId: ({ scope }) => scope.id,
    },
    entry: ["captureRead"],
    implementations: {
      actions: {
        captureRead({ prop, computed }) {
          readAfterStop = () => [prop("value"), computed("rootId")]
        },
      },
    },
  })

  const app = mount(DerivedProp, {
    target: document.createElement("div"),
    props: {
      machine,
      onReady(value: typeof api) {
        api = value
      },
    },
  })

  return {
    setCount: (next: number) => api.setCount(next),
    readAfterStop: () => readAfterStop(),
    cleanup: () => unmount(app),
  }
}

describe("derived props after stop", () => {
  test("reads the last values when the change settled before unmount", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { setCount, readAfterStop, cleanup } = renderDerivedProp()
    await settled()

    setCount(1)
    await settled()
    await cleanup()

    const values = readAfterStop()
    const warnings = [...warn.mock.calls]
    warn.mockRestore()

    expect(values).toEqual([2, "id-1"])
    expect(warnings).toHaveLength(0)
  })

  test("reads the last values when the change is pending at unmount", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {})
    const { setCount, readAfterStop, cleanup } = renderDerivedProp()
    await settled()

    setCount(1)
    await cleanup()

    const values = readAfterStop()
    const warnings = [...warn.mock.calls]
    warn.mockRestore()

    expect(values).toEqual([2, "id-1"])
    expect(warnings).toHaveLength(0)
  })
})
