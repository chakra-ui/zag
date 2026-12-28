// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import { connect, machine, type Api } from "../src"

function getContextReads(getProps: (api: Api) => unknown) {
  const reads = new Set<string>()
  const { api } = startMachine({
    machine,
    props: { id: "view", defaultValue: "one" },
    connect(service, normalize) {
      const get: typeof service.context.get = (key) => {
        reads.add(key)
        return service.context.get(key)
      }
      return connect({ ...service, context: { ...service.context, get } }, normalize)
    },
  })
  getProps(api())
  return reads
}

test.each<[string, (api: Api) => unknown]>([
  ["root", (api) => api.getRootProps()],
  ["label", (api) => api.getLabelProps()],
  ["hidden input", (api) => api.getHiddenInputProps()],
])("the %s doesn't depend on the indicator's measurements", (_part, getProps) => {
  const reads = getContextReads(getProps)
  expect(reads).not.toContain("ssr")
  expect(reads).not.toContain("indicatorRect")
})

test("the item tracks whether the indicator is pending", () => {
  const reads = getContextReads((api) => api.getItemProps({ value: "one" }))
  expect(reads).toContain("ssr")
  expect(reads).toContain("indicatorRect")
})
