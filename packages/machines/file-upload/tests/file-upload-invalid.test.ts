import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect } from "../src/file-upload.connect"
import { machine } from "../src/file-upload.machine"

function render(props: Record<string, any>) {
  const service = new VanillaMachine(machine, { id: "file-upload", ...props })
  return connect(service.service, normalizeProps)
}

describe("@zag-js/file-upload invalid prop", () => {
  test("marks the root as invalid", () => {
    expect(render({ invalid: true }).getRootProps()).toHaveProperty("data-invalid", "")
  })

  test("omits data-invalid on the root by default", () => {
    expect(render({}).getRootProps()).not.toHaveProperty("data-invalid")
  })
})
