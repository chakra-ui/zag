import { describe, expect, test } from "vitest"
import { connect } from "../src/file-upload.connect"

const render = (props: Record<string, any> = {}) => {
  const service = {
    state: { matches: () => false },
    send: () => {},
    prop: (key: string) => ({ maxFiles: 1, ...props })[key],
    computed: () => undefined,
    context: { get: () => [] },
    scope: { id: "file-upload" },
  } as any
  return connect(service, { element: (props: any) => props } as any)
}

describe("@zag-js/file-upload invalid prop", () => {
  test("marks the root as invalid", () => {
    expect(render({ invalid: true }).getRootProps()).toHaveProperty("data-invalid", "")
  })

  test("omits data-invalid on the root by default", () => {
    expect(render().getRootProps()["data-invalid"]).toBeUndefined()
  })
})
