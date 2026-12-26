import { afterEach, describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/progress.connect"
import { machine } from "../src/progress.machine"

let service: VanillaMachine<any>

function render(props: Record<string, any>) {
  service = new VanillaMachine(machine, { id: "progress", ...props })
  service.start()
  return () => connect(service.service, normalizeProps)
}

const flush = () => Promise.resolve()

afterEach(() => {
  service.stop()
})

describe("@zag-js/progress setValue", () => {
  test("setToMin reaches a negative min", async () => {
    const api = render({ min: -50, max: 50, defaultValue: 10 })
    api().setToMin()
    await flush()
    expect(api().value).toBe(-50)
    expect(api().percent).toBe(0)
  })

  test("keeps a value between a negative min and zero", async () => {
    const api = render({ min: -50, max: 50, defaultValue: 10 })
    api().setValue(-20)
    await flush()
    expect(api().value).toBe(-20)
  })

  test("clamps a value below a positive min to the min", async () => {
    const api = render({ min: 20, max: 120, defaultValue: 30 })
    api().setValue(10)
    await flush()
    expect(api().value).toBe(20)
    expect(api().percent).toBe(0)
  })

  test("still clamps to the default range", async () => {
    const api = render({ defaultValue: 50 })
    api().setValue(-10)
    await flush()
    expect(api().value).toBe(0)
    api().setValue(150)
    await flush()
    expect(api().value).toBe(100)
    api().setValue(null)
    await flush()
    expect(api().value).toBe(null)
  })
})
