// @vitest-environment jsdom

import { parseDate } from "@internationalized/date"
import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/date-picker.connect"
import { machine } from "../src/date-picker.machine"
import type { DatePickerProps } from "../src/date-picker.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<DatePickerProps> = {}) {
  const service = new VanillaMachine(machine, { id: "date-picker", locale: "en-US", timeZone: "UTC", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
}

describe("@zag-js/date-picker format", () => {
  beforeEach(() => {
    // A host west of UTC, where midnight UTC is still the previous day
    vi.stubEnv("TZ", "America/Los_Angeles")
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test("formats in the picker's time zone, not the host's", () => {
    const { api } = setup()
    const value = parseDate("2026-12-01")
    expect(api().format(value)).toBe("December 2026")
    expect(api().format(value, { dateStyle: "full" })).toBe("Tuesday, December 1, 2026")
  })

  test("formats in a time zone ahead of the host", () => {
    const { api } = setup({ timeZone: "Pacific/Kiritimati" })
    const value = parseDate("2026-12-01")
    expect(api().format(value)).toBe("December 2026")
    expect(api().format(value, { dateStyle: "full" })).toBe("Tuesday, December 1, 2026")
  })

  test("lets an explicit timeZone option win", () => {
    const { api } = setup()
    const value = parseDate("2026-12-01")
    expect(api().format(value, { dateStyle: "full", timeZone: "America/New_York" })).toBe("Monday, November 30, 2026")
  })
})

describe("@zag-js/date-picker preset trigger label", () => {
  beforeEach(() => {
    vi.stubEnv("TZ", "America/Los_Angeles")
  })

  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test("formats the dates in the picker's time zone", () => {
    const { api } = setup()
    const props = api().getPresetTriggerProps({ value: [parseDate("2026-12-01"), parseDate("2026-12-07")] })
    expect(props["aria-label"]).toBe("select December 1, 2026 to December 7, 2026")
  })

  test("formats the dates in the picker's locale", () => {
    const { api } = setup({ locale: "fr-FR" })
    const props = api().getPresetTriggerProps({ value: [parseDate("2026-12-01"), parseDate("2026-12-07")] })
    expect(props["aria-label"]).toBe("select 1 décembre 2026 to 7 décembre 2026")
  })
})
