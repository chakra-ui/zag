// @vitest-environment jsdom

import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, onTestFinished, test } from "vitest"
import * as tagsInput from "../src"

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup(props: Partial<tagsInput.Props> = {}) {
  const fieldset = document.createElement("fieldset")
  const root = document.createElement("div")
  const input = document.createElement("input")
  const hiddenInput = document.createElement("input")
  root.append(input, hiddenInput)
  fieldset.append(root)
  document.body.append(fieldset)

  const machine = new VanillaMachine(tagsInput.machine, { id: "tags", defaultValue: ["React", "Vue"], ...props })
  const api = () => tagsInput.connect(machine.service, normalizeProps)

  const render = () => {
    spreadProps(root, api().getRootProps())
    spreadProps(input, api().getInputProps())
    spreadProps(hiddenInput, api().getHiddenInputProps())
  }

  machine.subscribe(render)
  render()
  machine.start()
  onTestFinished(() => {
    machine.stop()
    fieldset.remove()
  })

  const type = async (text: string) => {
    input.focus()
    await flush()
    input.value = text
    input.dispatchEvent(new InputEvent("input", { bubbles: true }))
    await flush()
  }
  // Stays within a frame, since the browser drops focus from a disabled input on the next one
  const toggleDisabled = async () => {
    machine.updateProps({ disabled: true })
    await Promise.resolve()
    machine.updateProps({ disabled: false })
    await Promise.resolve()
  }
  const setDisabled = async (disabled: boolean) => {
    machine.updateProps({ disabled })
    await flush()
  }
  return { api, fieldset, input, root, type, setDisabled, toggleDisabled, state: machine.service.state }
}

describe("tags-input / disabled while in use", () => {
  test("a focused input loses focus", async () => {
    const { root, type, setDisabled, state } = setup()
    await type("Sol")
    await setDisabled(true)
    expect(state.matches("idle")).toBe(true)
    expect(root.hasAttribute("data-focus")).toBe(false)
  })

  test("a disabled fieldset disables it", async () => {
    const { fieldset, root, type, state } = setup()
    await type("Sol")
    fieldset.disabled = true
    await flush()
    expect(state.matches("idle")).toBe(true)
    expect(root.hasAttribute("data-disabled")).toBe(true)
  })

  test("the typed text stays and isn't added as a tag", async () => {
    const { api, type, setDisabled } = setup({ blurBehavior: "add" })
    await type("Solid")
    await setDisabled(true)
    expect(api().inputValue).toBe("Solid")
    expect(api().value).toEqual(["React", "Vue"])
  })

  test("the typed text stays when blur clears it", async () => {
    const { api, type, setDisabled } = setup({ blurBehavior: "clear" })
    await type("Solid")
    await setDisabled(true)
    expect(api().inputValue).toBe("Solid")
  })

  test("typing goes on when enabled before the browser moves focus", async () => {
    const { api, input, type, toggleDisabled, state } = setup()
    await type("Sol")
    await toggleDisabled()
    expect(document.activeElement).toBe(input)
    expect(state.matches("focused.input")).toBe(true)
    await type("Solid")
    expect(api().inputValue).toBe("Solid")
  })
})
