// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { connect } from "../src/navigation-menu.connect"
import { machine } from "../src/navigation-menu.machine"
import type { NavigationMenuProps } from "../src/navigation-menu.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<NavigationMenuProps> = {}) {
  return startMachine({
    machine,
    connect: (service) => connect(service, normalizeProps),
    props: { id: "nav", ...props },
  })
}

describe("@zag-js/navigation-menu trigger indicator", () => {
  test("follows its own item's open state", () => {
    const { api } = setup({ defaultValue: "products" })
    const open = api().getTriggerIndicatorProps({ value: "products" })
    const closed = api().getTriggerIndicatorProps({ value: "pricing" })

    expect(open["data-navigation-menu-trigger-indicator"]).toBe("nav")
    expect(open["aria-hidden"]).toBe(true)
    expect(open["data-state"]).toBe("open")
    expect(closed["data-state"]).toBe("closed")
  })

  test("carries orientation and disabled", () => {
    const { api } = setup({ orientation: "vertical" })
    const props = api().getTriggerIndicatorProps({ value: "products", disabled: true })

    expect(props["data-orientation"]).toBe("vertical")
    expect(props["data-disabled"]).toBe("")
  })
})
