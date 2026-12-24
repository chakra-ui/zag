// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import { connect } from "../src/file-upload.connect"
import { machine } from "../src/file-upload.machine"

function render(props: Record<string, any>) {
  return startMachine({ machine, connect, props: { id: "upload", ...props } }).api()
}

describe("@zag-js/file-upload invalid prop", () => {
  test("marks the root as invalid", () => {
    const api = render({ invalid: true })

    expect(api.getRootState().invalid).toBe(true)
    expect(api.getRootProps()).toHaveProperty("data-invalid", "")
  })

  test("omits data-invalid on the root by default", () => {
    const api = render({})

    expect(api.getRootState().invalid).toBe(false)
    expect(api.getRootProps()).not.toHaveProperty("data-invalid")
  })
})
