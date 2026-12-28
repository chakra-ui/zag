// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import { connect, machine, type Api } from "../src"

function getContextReads(getProps: (api: Api) => unknown) {
  const reads = new Set<string>()
  const { api } = startMachine({
    machine,
    props: { id: "tabs", defaultValue: "one" },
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

function expectNoIndicatorReads(getProps: (api: Api) => unknown) {
  const reads = getContextReads(getProps)
  expect(reads).not.toContain("ssr")
  expect(reads).not.toContain("indicatorRect")
}

test("the root doesn't depend on the indicator's measurements", () => {
  expectNoIndicatorReads((api) => api.getRootProps())
})

test("the list doesn't depend on the indicator's measurements", () => {
  expectNoIndicatorReads((api) => api.getListProps())
})

test("the content doesn't depend on the indicator's measurements", () => {
  expectNoIndicatorReads((api) => api.getContentProps({ value: "one" }))
})

test("the trigger tracks whether the indicator is pending", () => {
  const reads = getContextReads((api) => api.getTriggerProps({ value: "one" }))
  expect(reads).toContain("ssr")
  expect(reads).toContain("indicatorRect")
})
