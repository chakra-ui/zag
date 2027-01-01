// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as tagsInput from "../src"

function setup(props: Partial<tagsInput.Props> = {}) {
  const mounted = mountMachine({
    machine: tagsInput.machine,
    connect: tagsInput.connect,
    props: { id: "tags", defaultValue: ["React", "Vue"], ...props },
    render(bind) {
      const root = document.createElement("fieldset")
      const rootEl = root.appendChild(document.createElement("div"))
      const label = rootEl.appendChild(document.createElement("label"))
      const control = rootEl.appendChild(document.createElement("div"))
      const input = control.appendChild(document.createElement("input"))
      const hiddenInput = rootEl.appendChild(document.createElement("input"))
      bind(rootEl, (api) => api.getRootProps())
      bind(label, (api) => api.getLabelProps())
      bind(control, (api) => api.getControlProps())
      bind(input, (api) => api.getInputProps())
      bind(hiddenInput, (api) => api.getHiddenInputProps())
      return { root, fieldset: root, label, input }
    },
  })
  const { act, service, setProps, input } = mounted
  const type = async (text: string) => {
    await act(() => input.focus())
    await act(() => {
      input.value = text
      input.dispatchEvent(new InputEvent("input", { bubbles: true }))
    })
  }
  // Stays within a frame, since the browser drops focus from a disabled input on the next one
  const toggleDisabled = async () => {
    service.updateProps({ id: "tags", disabled: true })
    await Promise.resolve()
    await setProps({ disabled: false })
  }
  return { ...mounted, type, toggleDisabled }
}

test("a focused input loses focus when disabled", async () => {
  const { label, type, setProps } = setup()
  await type("Sol")
  expect(label.hasAttribute("data-focus")).toBe(true)
  await setProps({ disabled: true })
  expect(label.hasAttribute("data-focus")).toBe(false)
})

test("a focused input loses focus when its fieldset is disabled", async () => {
  const { act, fieldset, label, type } = setup()
  await type("Sol")
  await act(() => {
    fieldset.disabled = true
  })
  expect(label.hasAttribute("data-disabled")).toBe(true)
  expect(label.hasAttribute("data-focus")).toBe(false)
})

test("keeps the typed text and doesn't add it as a tag when disabled", async () => {
  const { api, type, setProps } = setup({ blurBehavior: "add" })
  await type("Solid")
  await setProps({ disabled: true })
  expect(api().inputValue).toBe("Solid")
  expect(api().value).toEqual(["React", "Vue"])
})

test("keeps the typed text when disabled and blur clears it", async () => {
  const { api, type, setProps } = setup({ blurBehavior: "clear" })
  await type("Solid")
  await setProps({ disabled: true })
  expect(api().inputValue).toBe("Solid")
})

test("typing goes on when enabled before the browser moves focus", async () => {
  const { api, input, label, type, toggleDisabled } = setup()
  await type("Sol")
  await toggleDisabled()
  expect(document.activeElement).toBe(input)
  expect(label.hasAttribute("data-focus")).toBe(true)
  await type("Solid")
  expect(api().inputValue).toBe("Solid")
})
