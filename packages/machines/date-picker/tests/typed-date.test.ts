// @vitest-environment jsdom

import { parseDate } from "@internationalized/date"
import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, describe, expect, test, vi } from "vitest"
import { connect } from "../src/date-picker.connect"
import { machine } from "../src/date-picker.machine"
import type { DatePickerProps } from "../src/date-picker.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<DatePickerProps> = {}) {
  const service = new VanillaMachine(machine, { id: "date-picker", locale: "en-US", ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps) as any

  const typeText = async (value: string) => {
    api().getInputProps().onFocus()
    api().getInputProps().onInput({ currentTarget: { value } })
    await Promise.resolve()
  }

  const blurInput = async (value: string) => {
    api().getInputProps().onBlur({ currentTarget: { value } })
    await Promise.resolve()
  }

  const pressEnter = async (value: string) => {
    api()
      .getInputProps()
      .onKeyDown({ key: "Enter", currentTarget: { value }, preventDefault() {} })
    await Promise.resolve()
  }

  const getValue = () => api().value.map(String)
  const getInputText = () => service.service.context.get("inputValue").value
  return { typeText, blurInput, pressEnter, getValue, getInputText }
}

describe("date-picker / typed date", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  test("keeps the characters of an ISO date", async () => {
    vi.stubEnv("TZ", "America/New_York")
    const { typeText, blurInput, getValue, getInputText } = setup()
    await typeText("2024-01-15")
    expect(getInputText()).toBe("2024-01-15")

    await blurInput("2024-01-15")
    expect(getValue()).toEqual(["2024-01-15"])
    expect(getInputText()).toBe("01/15/2024")
  })

  test("leaving text that isn't a date selects nothing", async () => {
    const { typeText, blurInput, getValue, getInputText } = setup()
    await typeText("99/99")
    await blurInput("99/99")
    expect(getValue()).toEqual([])
    expect(getInputText()).toBe("")
  })

  test("leaving text that isn't a date puts the selected date back", async () => {
    const { typeText, blurInput, getValue, getInputText } = setup({ defaultValue: [parseDate("2024-01-15")] })
    await typeText("99/99")
    await blurInput("99/99")
    expect(getValue()).toEqual(["2024-01-15"])
    expect(getInputText()).toBe("01/15/2024")
  })

  test("Enter on text that isn't a date puts the selected date back", async () => {
    const { typeText, pressEnter, getValue, getInputText } = setup({ defaultValue: [parseDate("2024-01-15")] })
    await typeText("99/99")
    await pressEnter("99/99")
    expect(getValue()).toEqual(["2024-01-15"])
    expect(getInputText()).toBe("01/15/2024")
  })

  test("still moves a date past the limit to the limit", async () => {
    const { typeText, blurInput, getValue } = setup({ max: parseDate("2024-01-10") })
    await typeText("01/15/2024")
    await blurInput("01/15/2024")
    expect(getValue()).toEqual(["2024-01-10"])
  })

  test("leaving a Thai input keeps the year", async () => {
    const { blurInput, getValue } = setup({ locale: "th-TH", defaultValue: [parseDate("2024-01-15")] })
    await blurInput("15/01/2567")
    expect(getValue()).toEqual(["2024-01-15"])
  })
})
