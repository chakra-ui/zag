// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { connect } from "../src/editable.connect"
import { machine } from "../src/editable.machine"
import type { EditableProps } from "../src/editable.types"

// Keeps prop names as written (`onKeyDown`, `tabIndex`), so tests can use them
const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<EditableProps> = {}) {
  const { api, act, service } = startMachine({
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: { id: "editable", getValueText: () => "Jane Doe", ...props },
  })
  const getPreviewProps = () => api().getPreviewProps() as Record<string, any>
  const press = (key: string) =>
    act(() => getPreviewProps().onKeyDown(new KeyboardEvent("keydown", { key, cancelable: true })))
  const getState = () => service.state.get()
  return { act, getPreviewProps, press, getState }
}

describe("@zag-js/editable preview keyboard", () => {
  test("click mode: preview is a button", () => {
    const { getPreviewProps } = setup({ activationMode: "click" })
    expect(getPreviewProps().role).toBe("button")
    expect(getPreviewProps()["aria-label"]).toBeUndefined()
  })

  test("dblclick mode: preview is a button", () => {
    const { getPreviewProps } = setup({ activationMode: "dblclick" })
    expect(getPreviewProps().role).toBe("button")
    expect(getPreviewProps()["aria-label"]).toBeUndefined()
  })

  test("click mode: Enter starts editing", async () => {
    const { press, getState } = setup({ activationMode: "click" })
    await press("Enter")
    expect(getState()).toBe("edit")
  })

  test("click mode: Space starts editing", async () => {
    const { press, getState } = setup({ activationMode: "click" })
    await press(" ")
    expect(getState()).toBe("edit")
  })

  test("dblclick mode: Enter starts editing", async () => {
    const { press, getState } = setup({ activationMode: "dblclick" })
    await press("Enter")
    expect(getState()).toBe("edit")
  })

  test("dblclick mode: Space starts editing", async () => {
    const { press, getState } = setup({ activationMode: "dblclick" })
    await press(" ")
    expect(getState()).toBe("edit")
  })

  test("default mode: preview is a button that starts editing on click", async () => {
    const { act, getPreviewProps, getState } = setup()
    expect(getPreviewProps().role).toBe("button")
    await act(() => getPreviewProps().onClick())
    expect(getState()).toBe("edit")
  })

  test("F2 starts editing", async () => {
    const { press, getState } = setup({ activationMode: "dblclick" })
    await press("F2")
    expect(getState()).toBe("edit")
  })

  test("manual mode: preview is plain text and ignores Enter", async () => {
    const { getPreviewProps, press, getState } = setup({ activationMode: "manual" })
    expect(getPreviewProps().role).toBeUndefined()
    expect(getPreviewProps().tabIndex).toBeUndefined()
    await press("Enter")
    expect(getState()).toBe("preview")
  })

  test("disabled: Enter does not start editing", async () => {
    const { press, getState } = setup({ activationMode: "click", disabled: true })
    await press("Enter")
    expect(getState()).toBe("preview")
  })
})
