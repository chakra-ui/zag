// @vitest-environment jsdom

import { afterEach, describe, expect, test } from "vitest"
import { VanillaMachine, normalizeProps } from "../../../frameworks/vanilla/src"
import * as tooltip from "../src"

let machine: VanillaMachine<any> | undefined

const flush = () => Promise.resolve()

afterEach(() => {
  machine?.stop()
  machine = undefined
})

function setup(props: Partial<tooltip.Props> = {}) {
  machine = new VanillaMachine(tooltip.machine, {
    id: "t",
    openDelay: 0,
    closeDelay: 0,
    ...props,
  })
  machine.start()
  const api = () => tooltip.connect(machine!.service, normalizeProps)
  const triggerId = "tooltip:t:trigger"
  const pressEscape = async () => {
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }))
    await flush()
  }
  const pointerMove = async (id = triggerId) => {
    machine!.send({ type: "pointer.move", triggerId: id })
    await flush()
  }
  const pointerLeave = async () => {
    machine!.send({ type: "pointer.leave" })
    await flush()
  }
  return { api, pressEscape, pointerMove, pointerLeave, triggerId }
}

describe("@zag-js/tooltip escape and pointer move", () => {
  test("opened by focus, hovered, dismissed with Escape: stays closed on pointer move until pointer leaves", async () => {
    const { api, pressEscape, pointerMove, pointerLeave, triggerId } = setup()

    machine!.send({ type: "open", src: "trigger.focus", triggerId })
    await flush()
    expect(api().open).toBe(true)

    await pointerMove()
    expect(api().open).toBe(true)

    await pressEscape()
    expect(api().open).toBe(false)

    await pointerMove()
    expect(api().open).toBe(false)

    await pointerLeave()
    await pointerMove()
    expect(machine!.state.get()).toBe("opening")
  })

  test("opened via defaultOpen, hovered, dismissed with Escape: stays closed until pointer leaves", async () => {
    const { api, pressEscape, pointerMove, pointerLeave } = setup({ defaultOpen: true })
    expect(api().open).toBe(true)

    await pointerMove()
    await pressEscape()
    expect(api().open).toBe(false)

    await pointerMove()
    expect(api().open).toBe(false)

    await pointerLeave()
    await pointerMove()
    expect(machine!.state.get()).toBe("opening")
  })
})
