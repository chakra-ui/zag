// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import { groupMachine } from "../src/toast-group.machine"
import { createToastStore } from "../src/toast.store"
import type { Placement } from "../src/toast.types"
import { getGroupPlacementStyle } from "../src/toast.utils"

const ASYMMETRIC_OFFSETS = {
  top: "10px",
  bottom: "12px",
  left: "16px",
  right: "24px",
}

const services: VanillaMachine<any>[] = []

afterEach(() => {
  services.forEach((service) => service.stop())
  services.length = 0
})

function getStyle(placement: Placement, dir: "ltr" | "rtl") {
  const store = createToastStore({ placement, offsets: ASYMMETRIC_OFFSETS })
  const group = new VanillaMachine(groupMachine, { id: "group", dir, store })
  services.push(group)
  group.start()
  return getGroupPlacementStyle(group.service, placement)
}

describe("@zag-js/toast group placement (LTR & RTL)", () => {
  test("positions top/bottom start, center, and end with logical properties in LTR", () => {
    expect(getStyle("top-start", "ltr")).toMatchObject({
      alignItems: "flex-start",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineStart: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })
    expect(getStyle("top-start", "ltr").insetInlineEnd).toBeUndefined()

    expect(getStyle("top", "ltr")).toMatchObject({
      alignItems: "center",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineStart: "calc(env(safe-area-inset-left, 0px) + 16px)",
      insetInlineEnd: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })

    expect(getStyle("top-end", "ltr")).toMatchObject({
      alignItems: "flex-end",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineEnd: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })
    expect(getStyle("top-end", "ltr").insetInlineStart).toBeUndefined()

    expect(getStyle("bottom-start", "ltr")).toMatchObject({
      alignItems: "flex-start",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineStart: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })
    expect(getStyle("bottom-start", "ltr").insetInlineEnd).toBeUndefined()

    expect(getStyle("bottom", "ltr")).toMatchObject({
      alignItems: "center",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineStart: "calc(env(safe-area-inset-left, 0px) + 16px)",
      insetInlineEnd: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })

    expect(getStyle("bottom-end", "ltr")).toMatchObject({
      alignItems: "flex-end",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineEnd: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })
    expect(getStyle("bottom-end", "ltr").insetInlineStart).toBeUndefined()
  })

  test("does not double-flip logical inline placement in RTL", () => {
    expect(getStyle("top-start", "rtl")).toMatchObject({
      alignItems: "flex-start",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineStart: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })
    expect(getStyle("top-start", "rtl").insetInlineEnd).toBeUndefined()

    expect(getStyle("top", "rtl")).toMatchObject({
      alignItems: "center",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineStart: "calc(env(safe-area-inset-right, 0px) + 24px)",
      insetInlineEnd: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })

    expect(getStyle("top-end", "rtl")).toMatchObject({
      alignItems: "flex-end",
      top: "max(env(safe-area-inset-top, 0px), 10px)",
      insetInlineEnd: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })
    expect(getStyle("top-end", "rtl").insetInlineStart).toBeUndefined()

    expect(getStyle("bottom-start", "rtl")).toMatchObject({
      alignItems: "flex-start",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineStart: "calc(env(safe-area-inset-right, 0px) + 24px)",
    })
    expect(getStyle("bottom-start", "rtl").insetInlineEnd).toBeUndefined()

    expect(getStyle("bottom", "rtl")).toMatchObject({
      alignItems: "center",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineStart: "calc(env(safe-area-inset-right, 0px) + 24px)",
      insetInlineEnd: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })

    expect(getStyle("bottom-end", "rtl")).toMatchObject({
      alignItems: "flex-end",
      bottom: "max(env(safe-area-inset-bottom, 0px), 12px)",
      insetInlineEnd: "calc(env(safe-area-inset-left, 0px) + 16px)",
    })
    expect(getStyle("bottom-end", "rtl").insetInlineStart).toBeUndefined()
  })
})
