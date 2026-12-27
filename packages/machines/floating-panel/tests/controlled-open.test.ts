// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as floatingPanel from "../src"

const normalizeProps = createNormalizer((props) => props) as any

const settle = async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve()
}

function setup(props: Partial<floatingPanel.Props>) {
  const onOpenChange = vi.fn()
  const service = new VanillaMachine(floatingPanel.machine, { id: "panel", onOpenChange, ...props })
  service.start()
  const api = () => floatingPanel.connect(service.service, normalizeProps)
  return { api, onOpenChange, service }
}

describe("@zag-js/floating-panel controlled open", () => {
  test("stays open until the open prop changes", async () => {
    const { api, onOpenChange, service } = setup({ open: true })
    api().setOpen(false)
    await settle()
    expect(onOpenChange).toHaveBeenLastCalledWith({ open: false })
    expect(api().open).toBe(true)

    service.updateProps({ open: false })
    await settle()
    expect(api().open).toBe(false)
  })

  test("resets the position when it closes", async () => {
    const { api, service } = setup({ open: true, defaultPosition: { x: 10, y: 20 } })
    api().setPosition({ x: 50, y: 60 })
    await settle()
    expect(api().position).toEqual({ x: 50, y: 60 })

    api().setOpen(false)
    service.updateProps({ open: false })
    await settle()
    expect(api().position).toEqual({ x: 10, y: 20 })
  })

  test("closes right away when uncontrolled", async () => {
    const { api } = setup({ defaultOpen: true })
    api().setOpen(false)
    await settle()
    expect(api().open).toBe(false)
  })
})
