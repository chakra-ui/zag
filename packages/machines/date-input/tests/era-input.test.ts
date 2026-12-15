// @vitest-environment jsdom

import { CalendarDate, JapaneseCalendar, toCalendar } from "@internationalized/date"
import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { describe, expect, test } from "vitest"
import { connect } from "../src/date-input.connect"
import { machine } from "../src/date-input.machine"
import type { DateInputProps } from "../src/date-input.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<DateInputProps> = {}) {
  const service = new VanillaMachine(machine, { id: "date-input", locale: "en-US", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api, service }
}

// The vanilla machine handles sent events in a microtask
const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

async function typeInEra(ctx: ReturnType<typeof setup>, input: string) {
  const { api, service } = ctx
  const segments = api().getSegments()
  const segmentIndex = segments.findIndex((segment) => segment.type === "era")
  expect(segmentIndex).toBeGreaterThan(-1)
  service.send({ type: "SEGMENT.FOCUS", dateIndex: 0, segmentIndex })
  await flush()
  service.send({ type: "SEGMENT.INPUT", segment: segments[segmentIndex], input })
  await flush()
}

describe("@zag-js/date-input era input", () => {
  test("typing the start of AD on a BC date switches the era to AD", async () => {
    const ctx = setup({ defaultValue: [new CalendarDate("BC", 5, 3, 1)] })
    await typeInEra(ctx, "a")
    expect(ctx.api().value[0]?.era).toBe("AD")
    expect(ctx.api().value[0]?.year).toBe(5)
  })

  test("typing the start of another Japanese era switches to that era", async () => {
    const reiwa = toCalendar(new CalendarDate(2019, 6, 1), new JapaneseCalendar())
    const ctx = setup({ locale: "en-US-u-ca-japanese", defaultValue: [reiwa] })
    await typeInEra(ctx, "h")
    expect(ctx.api().value[0]?.era).toBe("heisei")
  })

  test("typing the start of BC keeps the era BC", async () => {
    const ctx = setup({ defaultValue: [new CalendarDate("BC", 5, 3, 1)] })
    await typeInEra(ctx, "b")
    expect(ctx.api().value[0]?.era).toBe("BC")
  })

  test("matches era names in the input's time zone, not the host's", async () => {
    // Midnight on January 1 in Auckland (local mean time UTC+11:39 in year 1) is still December 31 of the previous
    // year in UTC and every zone west of it, so a formatter in the host's zone reads AD 1 as BC
    const ctx = setup({ timeZone: "Pacific/Auckland", defaultValue: [new CalendarDate("BC", 5, 1, 1)] })
    await typeInEra(ctx, "a")
    expect(ctx.api().value[0]?.era).toBe("AD")
  })
})
