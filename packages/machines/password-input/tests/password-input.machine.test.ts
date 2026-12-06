// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/password-input.connect"
import { machine } from "../src/password-input.machine"
import type { PasswordInputProps } from "../src/password-input.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<PasswordInputProps> = {}) {
  const form = document.createElement("form")
  const input = document.createElement("input")
  input.setAttribute("data-password-input-input", "pw")
  input.type = props.defaultVisible ? "text" : "password"
  form.append(input)
  document.body.append(form)

  const service = new VanillaMachine(machine, { id: "pw", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, form, input }
}

/** Runs a call and waits for the machine to handle it */
async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

afterEach(() => {
  document.body.innerHTML = ""
})

describe("@zag-js/password-input", () => {
  test("pressing the trigger reports trigger-click", async () => {
    const onVisibilityChange = vi.fn()
    const { api } = setup({ onVisibilityChange })
    const trigger = api().getVisibilityTriggerProps() as any
    await act(() => trigger.onClick({ nativeEvent: new MouseEvent("click", { detail: 0 }) }))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "trigger-click" })
  })

  test("setVisible reports script", async () => {
    const onVisibilityChange = vi.fn()
    const { api } = setup({ onVisibilityChange })
    await act(() => api().setVisible(true))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "script" })
  })

  test("submitting the form hides the password", async () => {
    const onVisibilityChange = vi.fn()
    const { api, form } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => form.dispatchEvent(new Event("submit", { cancelable: true })))
    expect(api().visible).toBe(false)
    expect((api().getInputProps() as any).type).toBe("password")
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "form-submit" })
  })

  test("resetting the form restores defaultVisible", async () => {
    const onVisibilityChange = vi.fn()
    const { api, form } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => api().setVisible(false))
    await act(() => form.dispatchEvent(new Event("reset", { cancelable: true })))
    expect(api().visible).toBe(true)
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "form-reset" })
  })

  test("hiding the page hides the password", async () => {
    const onVisibilityChange = vi.fn()
    const { api } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => window.dispatchEvent(new Event("pagehide")))
    expect(api().visible).toBe(false)
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "page-hide" })
  })

  test("queued toggles use the latest state", async () => {
    const onVisibilityChange = vi.fn()
    const { api } = setup({ onVisibilityChange })
    await act(() => {
      api().toggleVisible()
      api().toggleVisible()
    })
    expect(api().visible).toBe(false)
    expect(onVisibilityChange.mock.calls.map(([details]) => details.visible)).toEqual([true, false])
  })

  test("a controlled parent decides whether to hide on submit", async () => {
    const onVisibilityChange = vi.fn()
    const { api, form } = setup({ visible: true, onVisibilityChange })
    await act(() => form.dispatchEvent(new Event("submit", { cancelable: true })))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "form-submit" })
    expect(api().visible).toBe(true)
    expect((api().getInputProps() as any).type).toBe("text")
  })
})
