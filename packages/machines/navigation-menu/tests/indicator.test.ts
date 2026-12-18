// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { VanillaMachine } from "@zag-js/vanilla"
import { beforeEach, describe, expect, test, vi } from "vitest"
import * as navigationMenu from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<navigationMenu.Props> = {}) {
  const service = new VanillaMachine(navigationMenu.machine, { id: "nav", ...props })
  service.start()
  return () => navigationMenu.connect(service.service, normalizeProps)
}

describe("@zag-js/navigation-menu indicator", () => {
  beforeEach(() => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    )
  })

  test("list type is the default", () => {
    const api = setup()
    expect(api().getIndicatorProps()["data-type"]).toBe("list")
  })

  test("trigger type follows its own item's open state", () => {
    const api = setup({ defaultValue: "products" })
    const open = api().getIndicatorProps({ type: "trigger", value: "products" })
    const closed = api().getIndicatorProps({ type: "trigger", value: "pricing" })

    expect(open["data-part"]).toBe("indicator")
    expect(open["data-type"]).toBe("trigger")
    expect(open["aria-hidden"]).toBe(true)
    expect(open["data-state"]).toBe("open")
    expect(closed["data-state"]).toBe("closed")
  })

  test("trigger type carries orientation and disabled", () => {
    const api = setup({ orientation: "vertical" })
    const props = api().getIndicatorProps({ type: "trigger", value: "products", disabled: true })

    expect(props["data-orientation"]).toBe("vertical")
    expect(props["data-disabled"]).toBe("")
  })
})
