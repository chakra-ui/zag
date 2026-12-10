import { expect, test } from "vitest"
import { CalendarDate } from "@internationalized/date"
import { getWeekdayFormats } from "../../src/date"

test("getWeekdayFormats", () => {
  expect(getWeekdayFormats("en", "UTC")(new CalendarDate(2020, 1, 1))).toMatchInlineSnapshot(`
    {
      "long": "Wednesday",
      "narrow": "W",
      "short": "Wed",
      "value": $2aaf608024c21ca1$export$99faa760c7908e4f {
        "calendar": $93635573935797de$export$80ee6245ec4f29ec {
          "identifier": "gregory",
        },
        "day": 1,
        "era": "AD",
        "month": 1,
        "year": 2020,
      },
    }
  `)
})
