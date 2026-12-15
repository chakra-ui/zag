// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/date-picker.connect"
import { machine } from "../src/date-picker.machine"
import type { DatePickerProps } from "../src/date-picker.types"

const normalizeProps = createNormalizer((props) => props) as any

// The vanilla machine handles sent events in a microtask
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup(props: Partial<DatePickerProps> = {}) {
  const service = new VanillaMachine(machine, {
    id: "date-picker",
    locale: "en-US",
    selectionMode: "range",
    ...props,
  })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
}

describe("@zag-js/date-picker week presets", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    // Wednesday, June 12, 2024
    vi.setSystemTime(Date.UTC(2024, 5, 12, 12))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  test("start the week on the locale's first day by default", () => {
    const { api } = setup()
    expect(api().getRangePresetValue("thisWeek").map(String)).toEqual(["2024-06-09", "2024-06-15"])
  })

  test("start the week on startOfWeek", () => {
    const { api } = setup({ startOfWeek: 1 })
    expect(api().getRangePresetValue("thisWeek").map(String)).toEqual(["2024-06-10", "2024-06-16"])
    expect(api().getRangePresetValue("lastWeek").map(String)).toEqual(["2024-06-03", "2024-06-09"])
  })

  test("select the week that starts on startOfWeek from a preset trigger", async () => {
    const { api } = setup({ startOfWeek: 1 })
    const trigger = api().getPresetTriggerProps({ value: "thisWeek" })
    expect(trigger["aria-label"]).toContain("June 10, 2024")
    trigger.onClick({ defaultPrevented: false } as any)
    await flush()
    expect(api().value.map(String)).toEqual(["2024-06-10", "2024-06-16"])
  })
})
