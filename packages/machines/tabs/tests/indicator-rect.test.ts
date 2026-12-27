// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, expect, test, vi } from "vitest"
import { spreadProps, VanillaMachine } from "@zag-js/vanilla"
import * as tabs from "../src"

const normalizeProps = createNormalizer((props) => props) as any

afterEach(() => {
  document.body.innerHTML = ""
  vi.unstubAllGlobals()
})

test("setIndicatorRect moves the indicator to the given tab", async () => {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("ResizeObserver", Observer)

  const service = new VanillaMachine(tabs.machine, { id: "tabs", defaultValue: "a" })
  service.start()
  const api = () => tabs.connect(service.service, normalizeProps)

  const listEl = document.body.appendChild(document.createElement("div"))
  spreadProps(listEl, api().getListProps())
  for (const [index, value] of ["a", "b"].entries()) {
    const triggerEl = listEl.appendChild(document.createElement("button"))
    spreadProps(triggerEl, api().getTriggerProps({ value }))
    Object.defineProperty(triggerEl, "offsetLeft", { value: index * 100 })
    Object.defineProperty(triggerEl, "offsetWidth", { value: 90 })
  }
  const indicatorEl = listEl.appendChild(document.createElement("div"))
  spreadProps(indicatorEl, api().getIndicatorProps())

  api().setIndicatorRect("b")
  await Promise.resolve()

  expect(api().getIndicatorProps().style).toMatchObject({ "--left": "100px", "--width": "90px" })
  service.stop()
})
