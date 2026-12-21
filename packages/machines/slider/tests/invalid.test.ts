import { describe, expect, test } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

function getThumbs(invalid: boolean) {
  const slider = new VanillaMachine(machine, { id: "slider", defaultValue: [20, 80], invalid })
  const api = connect(slider.service, normalizeProps)
  return [0, 1].map((index) => api.getThumbProps({ index }))
}

describe("@zag-js/slider invalid", () => {
  test("marks every thumb of an invalid slider", () => {
    const thumbs = getThumbs(true)
    expect(thumbs.map((thumb) => thumb["data-invalid"])).toEqual(["", ""])
    expect(thumbs.map((thumb) => thumb["aria-invalid"])).toEqual(["true", "true"])
  })

  test("leaves the thumbs of a valid slider unmarked", () => {
    const thumbs = getThumbs(false)
    expect(thumbs.map((thumb) => thumb["data-invalid"])).toEqual([undefined, undefined])
    expect(thumbs.map((thumb) => thumb["aria-invalid"])).toEqual([undefined, undefined])
  })
})
