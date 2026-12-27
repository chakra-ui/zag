import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/date-picker.connect"
import { machine } from "../src/date-picker.machine"

function render(props: Record<string, any>) {
  const service = new VanillaMachine(machine, { id: "date-picker", ...props })
  return connect(service.service, normalizeProps)
}

describe("@zag-js/date-picker invalid prop", () => {
  test("marks the root and trigger as invalid", () => {
    const api = render({ invalid: true })

    expect(api.getRootProps()).toHaveProperty("data-invalid", "")
    expect(api.getTriggerProps()).toHaveProperty("data-invalid", "")
  })

  test("omits data-invalid on the root and trigger by default", () => {
    const api = render({})

    expect(api.getRootProps()).not.toHaveProperty("data-invalid")
    expect(api.getTriggerProps()).not.toHaveProperty("data-invalid")
  })
})
