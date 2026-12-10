// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/password-input.connect"
import { machine } from "../src/password-input.machine"
import type { PasswordInputProps } from "../src/password-input.types"

function setup(props: Partial<PasswordInputProps> = {}) {
  return mountMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "pw", ...props },
    render(bind) {
      const form = document.createElement("form")
      const input = form.appendChild(document.createElement("input"))
      bind(input, (api) => api.getInputProps())
      return { root: form, form }
    },
  })
}

describe("@zag-js/password-input", () => {
  test("pressing the trigger reports trigger-click", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act } = setup({ onVisibilityChange })
    const trigger = api().getVisibilityTriggerProps() as any
    await act(() => trigger.onclick({ nativeEvent: new MouseEvent("click", { detail: 0 }) }))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "trigger-click" })
  })

  test("setVisible reports script", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act } = setup({ onVisibilityChange })
    await act(() => api().setVisible(true))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "script" })
  })

  test("submitting the form hides the password", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act, form } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => form.dispatchEvent(new Event("submit", { cancelable: true })))
    expect(api().visible).toBe(false)
    expect((api().getInputProps() as any).type).toBe("password")
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "form-submit" })
  })

  test("resetting the form restores defaultVisible", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act, form } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => api().setVisible(false))
    await act(() => form.dispatchEvent(new Event("reset", { cancelable: true })))
    expect(api().visible).toBe(true)
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: true, reason: "form-reset" })
  })

  test("hiding the page hides the password", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act } = setup({ defaultVisible: true, onVisibilityChange })
    await act(() => window.dispatchEvent(new Event("pagehide")))
    expect(api().visible).toBe(false)
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "page-hide" })
  })

  test("queued toggles use the latest state", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act } = setup({ onVisibilityChange })
    await act(() => {
      api().toggleVisible()
      api().toggleVisible()
    })
    expect(api().visible).toBe(false)
    expect(onVisibilityChange.mock.calls.map(([details]) => details.visible)).toEqual([true, false])
  })

  test("a controlled parent decides whether to hide on submit", async () => {
    const onVisibilityChange = vi.fn()
    const { api, act, form } = setup({ visible: true, onVisibilityChange })
    await act(() => form.dispatchEvent(new Event("submit", { cancelable: true })))
    expect(onVisibilityChange).toHaveBeenLastCalledWith({ visible: false, reason: "form-submit" })
    expect(api().visible).toBe(true)
    expect((api().getInputProps() as any).type).toBe("text")
  })
})
