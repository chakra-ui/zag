// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { connect } from "../src/navigation-menu.connect"
import * as dom from "../src/navigation-menu.dom"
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

describe("@zag-js/navigation-menu indicator", () => {
  test("list type is the default", () => {
    const { api } = setup()
    expect(api().getIndicatorProps()["data-type"]).toBe("list")
  })

  test("trigger type follows its own item's open state", () => {
    const { api } = setup({ defaultValue: "products" })
    const open = api().getIndicatorProps({ type: "trigger", value: "products" })
    const closed = api().getIndicatorProps({ type: "trigger", value: "pricing" })

    expect(open["data-navigation-menu-indicator"]).toBe("nav")
    expect(open["data-type"]).toBe("trigger")
    expect(open["aria-hidden"]).toBe(true)
    expect(open["data-state"]).toBe("open")
    expect(closed["data-state"]).toBe("closed")
  })

  test("trigger type carries orientation and disabled", () => {
    const { api } = setup({ orientation: "vertical" })
    const props = api().getIndicatorProps({ type: "trigger", value: "products", disabled: true })

    expect(props["data-orientation"]).toBe("vertical")
    expect(props["data-disabled"]).toBe("")
  })

  test("trigger indicators are never measured as the list indicator", () => {
    document.body.innerHTML = `
      <span data-navigation-menu-indicator="nav" data-type="trigger"></span>
      <div data-navigation-menu-indicator="nav" data-type="list" id="list"></div>`
    const { service } = setup()
    expect(dom.getIndicatorEl(service.service.scope, null)?.id).toBe("list")
  })
})
