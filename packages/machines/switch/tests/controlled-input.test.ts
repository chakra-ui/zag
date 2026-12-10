// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/switch.connect"
import { machine } from "../src/switch.machine"

let service: VanillaMachine<any>
let form: HTMLFormElement
let input: HTMLInputElement

function render(props: Record<string, any>) {
  service = new VanillaMachine(machine, { id: "c", name: "choice", value: "yes", ...props })
  form = document.body.appendChild(document.createElement("form"))
  input = form.appendChild(document.createElement("input"))
  spreadProps(input, connect(service.service, normalizeProps).getHiddenInputProps())
  service.start()
}

async function flush() {
  await new Promise((resolve) => setTimeout(resolve))
}

const submitted = () => new FormData(form).getAll("choice")

afterEach(() => {
  service.stop()
  form.remove()
})

describe("switch / controlled hidden input", () => {
  test("stays unchecked when the parent rejects a toggle", async () => {
    const onCheckedChange = vi.fn()
    render({ checked: false, onCheckedChange })

    input.click()
    await flush()

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(false)
    expect(submitted()).toEqual([])
  })

  test("keeps the value the parent accepts", async () => {
    render({
      checked: false,
      onCheckedChange({ checked }: { checked: boolean }) {
        service.updateProps({ checked })
      },
    })

    input.click()
    await flush()

    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })

  test("stays checked when the parent rejects an uncheck", async () => {
    render({ checked: true })

    input.click()
    await flush()

    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })
})

describe("switch / uncontrolled hidden input", () => {
  test("follows the toggle", async () => {
    const onCheckedChange = vi.fn()
    render({ onCheckedChange })

    input.click()
    await flush()

    expect(onCheckedChange).toHaveBeenCalledWith({ checked: true })
    expect(input.checked).toBe(true)
    expect(submitted()).toEqual(["yes"])
  })
})
