// @vitest-environment jsdom

import { afterEach, describe, expect, test, vi } from "vitest"
import { normalizeProps, spreadProps, VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/radio-group.connect"
import { machine } from "../src/radio-group.machine"

const fruits = ["apple", "banana", "grape"]

let service: VanillaMachine<any>
let form: HTMLFormElement
let inputs: Record<string, HTMLInputElement>

const api = () => connect(service.service, normalizeProps)

function render(props: Record<string, any>) {
  service = new VanillaMachine(machine, { id: "r", name: "fruit", ...props })
  form = document.body.appendChild(document.createElement("form"))
  const root = form.appendChild(document.createElement("div"))
  spreadProps(root, api().getRootProps())
  inputs = {}
  for (const value of fruits) {
    inputs[value] = root.appendChild(document.createElement("input"))
    spreadProps(inputs[value], api().getItemHiddenInputProps({ value }))
  }
  service.start()
}

async function flush() {
  await new Promise((resolve) => setTimeout(resolve))
}

const submitted = () => new FormData(form).getAll("fruit")

afterEach(() => {
  service.stop()
  form.remove()
})

describe("radio-group / controlled hidden inputs", () => {
  test("stay on the controlled value when the parent rejects a pick", async () => {
    const onValueChange = vi.fn()
    render({ value: "banana", onValueChange })

    inputs.apple.click()
    await flush()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(onValueChange).toHaveBeenCalledWith({ value: "apple" })
    expect(api().value).toBe("banana")
    expect(inputs.apple.checked).toBe(false)
    expect(inputs.banana.checked).toBe(true)
    expect(submitted()).toEqual(["banana"])
  })

  test("follow the value the parent accepts", async () => {
    const onValueChange = vi.fn(({ value }: { value: string | null }) => service.updateProps({ value }))
    render({ value: "banana", onValueChange })

    inputs.apple.click()
    await flush()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(inputs.apple.checked).toBe(true)
    expect(submitted()).toEqual(["apple"])
  })

  test("follow a value the parent accepts later", async () => {
    render({ value: "banana" })

    inputs.apple.click()
    await flush()
    expect(submitted()).toEqual(["banana"])

    service.updateProps({ value: "apple" })
    await flush()

    expect(submitted()).toEqual(["apple"])
  })

  test("follow another value the parent picks instead", async () => {
    render({ value: "banana", onValueChange: () => service.updateProps({ value: "grape" }) })

    inputs.apple.click()
    await flush()

    expect(submitted()).toEqual(["grape"])
  })

  test("stay unchecked when the parent rejects the first pick", async () => {
    render({ value: null })

    inputs.apple.click()
    await flush()

    expect(inputs.apple.checked).toBe(false)
    expect(submitted()).toEqual([])
  })
})

describe("radio-group / uncontrolled hidden inputs", () => {
  test("follow the pick", async () => {
    const onValueChange = vi.fn()
    render({ defaultValue: "banana", onValueChange })

    inputs.apple.click()
    await flush()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(inputs.apple.checked).toBe(true)
    expect(submitted()).toEqual(["apple"])
  })
})

describe("radio-group / setValue", () => {
  test("reports the change once when the parent accepts it", async () => {
    const onValueChange = vi.fn(({ value }: { value: string | null }) => service.updateProps({ value }))
    render({ value: "banana", onValueChange })

    api().setValue("apple")
    await flush()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(submitted()).toEqual(["apple"])
  })

  test("reports the change once when uncontrolled", async () => {
    const onValueChange = vi.fn()
    render({ defaultValue: "banana", onValueChange })

    api().setValue("apple")
    await flush()

    expect(onValueChange).toHaveBeenCalledTimes(1)
    expect(submitted()).toEqual(["apple"])
  })
})
