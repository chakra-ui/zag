// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, test } from "vitest"
import { connect, machine, type Props } from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<Props>) {
  const service = new VanillaMachine(machine, { id: "pin", count: 4, defaultValue: ["1", "2", "3", "4"], ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  const focusedIndex = () => service.service.context.get("focusedIndex")
  const getInputProps = (index: number) => api().getInputProps({ index })
  const focus = async (index: number) => {
    getInputProps(index).onFocus()
    await flush()
  }
  const press = async (key: string) => {
    getInputProps(focusedIndex()).onKeyDown(new KeyboardEvent("keydown", { key, cancelable: true }))
    await flush()
  }
  const paste = async (text: string) => {
    const event = Object.assign(new Event("paste", { cancelable: true }), { clipboardData: { getData: () => text } })
    getInputProps(focusedIndex()).onPaste(event)
    await flush()
  }
  return { api, focusedIndex, focus, press, paste }
}

// A paste is applied on the next frame
const flush = () => new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)))

describe("@zag-js/pin-input read-only", () => {
  test("Backspace and Delete keep the value", async () => {
    const { api, focus, press } = setup({ readOnly: true })
    await focus(3)

    await press("Backspace")
    expect(api().value).toEqual(["1", "2", "3", "4"])

    await press("Delete")
    expect(api().value).toEqual(["1", "2", "3", "4"])
  })

  test("paste keeps the value", async () => {
    const { api, focus, paste } = setup({ readOnly: true })
    await focus(0)

    await paste("9876")
    expect(api().value).toEqual(["1", "2", "3", "4"])
  })

  test("arrow keys still move focus", async () => {
    const { focusedIndex, focus, press } = setup({ readOnly: true })
    await focus(3)

    await press("ArrowLeft")
    expect(focusedIndex()).toBe(2)
  })

  test("Backspace, Delete and paste change an editable value", async () => {
    const { api, focus, press, paste } = setup({})
    await focus(3)

    await press("Backspace")
    expect(api().value).toEqual(["1", "2", "3", ""])

    await press("Delete")
    expect(api().value).toEqual(["1", "2", "", ""])

    await focus(0)
    await paste("9876")
    expect(api().value).toEqual(["9", "8", "7", "6"])
  })
})
