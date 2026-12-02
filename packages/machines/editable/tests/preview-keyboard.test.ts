// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/editable.connect"
import { machine } from "../src/editable.machine"
import type { EditableProps } from "../src/editable.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<EditableProps> = {}) {
  const service = new VanillaMachine(machine, { id: "editable", defaultValue: "Jane Doe", ...props })
  service.start()
  const getPreviewProps = () => connect(service.service, normalizeProps).getPreviewProps() as Record<string, any>
  const press = async (key: string) => {
    getPreviewProps().onKeyDown(new KeyboardEvent("keydown", { key, cancelable: true }))
    await Promise.resolve()
  }
  const getState = () => service.state.get()
  return { getPreviewProps, press, getState }
}

describe("@zag-js/editable preview keyboard", () => {
  test("click mode: preview is a button named by its value", () => {
    const { getPreviewProps } = setup({ activationMode: "click" })
    expect(getPreviewProps().role).toBe("button")
    expect(getPreviewProps()["aria-label"]).toBeUndefined()
    expect(getPreviewProps().children).toBe("Jane Doe")
  })

  test("dblclick mode: preview is a button named by its value", () => {
    const { getPreviewProps } = setup({ activationMode: "dblclick" })
    expect(getPreviewProps().role).toBe("button")
    expect(getPreviewProps()["aria-label"]).toBeUndefined()
    expect(getPreviewProps().children).toBe("Jane Doe")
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

  test("focus mode: preview keeps its label and ignores Enter", async () => {
    const { getPreviewProps, press, getState } = setup({ activationMode: "focus" })
    expect(getPreviewProps().role).toBeUndefined()
    expect(getPreviewProps()["aria-label"]).toBe("edit")
    await press("Enter")
    expect(getState()).toBe("preview")
  })

  test("none mode: preview keeps its label and ignores Enter", async () => {
    const { getPreviewProps, press, getState } = setup({ activationMode: "none" })
    expect(getPreviewProps().role).toBeUndefined()
    expect(getPreviewProps()["aria-label"]).toBe("edit")
    await press("Enter")
    expect(getState()).toBe("preview")
  })

  test("disabled: Enter does not start editing", async () => {
    const { press, getState } = setup({ activationMode: "click", disabled: true })
    await press("Enter")
    expect(getState()).toBe("preview")
  })

  test("read-only: Enter does not start editing", async () => {
    const { press, getState } = setup({ activationMode: "click", readOnly: true })
    await press("Enter")
    expect(getState()).toBe("preview")
  })
})
