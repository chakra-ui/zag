// @vitest-environment jsdom

import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, test, vi } from "vitest"
import { connect, machine, type Props } from "../src"

function setup(props: Partial<Props>) {
  const service = new VanillaMachine(machine, { id: "number-input", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, send: service.send }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

describe("@zag-js/number-input onValueInvalid", () => {
  test("is called when the value moves out of range", async () => {
    const onValueInvalid = vi.fn()
    const { api } = setup({ min: 0, max: 10, defaultValue: "5", allowOverflow: true, onValueInvalid })

    api().setValue(20)
    await flush()

    expect(onValueInvalid).toHaveBeenCalledTimes(1)
    expect(onValueInvalid).toHaveBeenLastCalledWith({ reason: "rangeOverflow", value: "20", valueAsNumber: 20 })
  })

  test("is not called when the value moves back into range", async () => {
    const onValueInvalid = vi.fn()
    const { api } = setup({ min: 0, max: 10, defaultValue: "5", allowOverflow: true, onValueInvalid })

    api().setValue(20)
    await flush()
    api().setValue(5)
    await flush()

    expect(api().invalid).toBe(false)
    expect(onValueInvalid).toHaveBeenCalledTimes(1)
  })

  test("is not called when a decrement brings the value back to max", async () => {
    const onValueInvalid = vi.fn()
    const { api } = setup({ min: 0, max: 10, defaultValue: "11", allowOverflow: true, onValueInvalid })

    api().decrement()
    await flush()

    expect(api().value).toBe("10")
    expect(onValueInvalid).not.toHaveBeenCalled()
  })

  test("reports a typed value with its reason before clamping it on blur", async () => {
    const onValueInvalid = vi.fn()
    const { api, send } = setup({ min: 0, max: 10, onValueInvalid })

    send({ type: "INPUT.FOCUS" })
    send({ type: "INPUT.CHANGE", value: "20", hint: "set" })
    await flush()
    send({ type: "INPUT.BLUR" })
    await flush()

    expect(api().value).toBe("10")
    expect(onValueInvalid).toHaveBeenCalledTimes(1)
    expect(onValueInvalid).toHaveBeenLastCalledWith({ reason: "rangeOverflow", value: "20", valueAsNumber: 20 })
  })
})
