// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { connect } from "../src/rating-group.connect"
import { machine } from "../src/rating-group.machine"

function render(props: Record<string, any>) {
  return startMachine({ machine, connect, props: { id: "rating", ...props } }).api()
}

describe("@zag-js/rating-group invalid prop", () => {
  test("marks the root, label, control and items as invalid", () => {
    const api = render({ invalid: true })

    expect(api.getRootProps()).toHaveProperty("data-invalid", "")
    expect(api.getLabelProps()).toHaveProperty("data-invalid", "")
    expect(api.getControlProps()).toHaveProperty("data-invalid", "")
    expect(api.getControlProps()).toHaveProperty("aria-invalid", "true")
    expect(api.getItemProps({ index: 1 })).toHaveProperty("data-invalid", "")
  })

  test("omits invalid attributes by default", () => {
    const api = render({})

    expect(api.getRootProps()).not.toHaveProperty("data-invalid")
    expect(api.getLabelProps()).not.toHaveProperty("data-invalid")
    expect(api.getControlProps()).not.toHaveProperty("data-invalid")
    expect(api.getControlProps()).not.toHaveProperty("aria-invalid")
    expect(api.getItemProps({ index: 1 })).not.toHaveProperty("data-invalid")
  })
})
