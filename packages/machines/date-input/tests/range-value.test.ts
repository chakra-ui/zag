// @vitest-environment jsdom

import { CalendarDate, type DateValue } from "@internationalized/date"
import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test } from "vitest"
import * as dateInput from "../src"

const END = new CalendarDate(2025, 2, 20)

async function typeEndDateFirst(props: Partial<dateInput.Props>) {
  const { send, api } = startMachine({
    machine: dateInput.machine,
    connect: dateInput.connect,
    props: { id: "d", locale: "en-US", selectionMode: "range", ...props },
  })

  await send({ type: "SEGMENT.FOCUS", dateIndex: 1, segmentType: "month" })
  await send({ type: "SEGMENT.PASTE", value: "2025-02-20" })
  await send({ type: "SEGMENT.BLUR", index: -1 })
  return api().value
}

describe("date-input / range value", () => {
  test("an end date without a start date stays within min and max", async () => {
    const value = await typeEndDateFirst({ min: new CalendarDate(2025, 3, 1) })
    expect(value[0]).toBeUndefined()
    expect(value[1].toString()).toBe("2025-03-20")
  })

  test("a controlled range can have an end date without a start date", async () => {
    const value = await typeEndDateFirst({ value: [undefined, END] as unknown as DateValue[] })
    expect(value[0]).toBeUndefined()
    expect(value[1].toString()).toBe("2025-02-20")
  })
})
