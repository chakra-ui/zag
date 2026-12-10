import { describe, expect, test } from "vitest"
import { render } from "@solidjs/testing-library"
import { mergeProps } from "../src"

describe("mergeProps class", () => {
  test("keeps a class array", () => {
    const { getByRole } = render(() => (
      <button {...mergeProps({ class: "zag" }, { class: ["user", "extra"] })}>Trigger</button>
    ))

    expect(getByRole("button").getAttribute("class")).toBe("zag user extra")
  })

  test("keeps a class object", () => {
    const { getByRole } = render(() => (
      <button {...mergeProps({ class: "zag" }, { class: { user: true, off: false } })}>Trigger</button>
    ))

    expect(getByRole("button").getAttribute("class")).toBe("zag user")
  })

  test("keeps a class array as the only class", () => {
    const { getByRole } = render(() => (
      <button {...mergeProps({ id: "x" }, { class: ["user", { extra: true }] })}>Trigger</button>
    ))

    expect(getByRole("button").getAttribute("class")).toBe("user extra")
  })
})
