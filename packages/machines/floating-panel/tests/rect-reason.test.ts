// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/floating-panel.connect"
import { machine } from "../src/floating-panel.machine"
import type { FloatingPanelProps } from "../src/floating-panel.types"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<FloatingPanelProps> = {}) {
  const service = new VanillaMachine(machine, { id: "panel", defaultOpen: true, ...props })
  service.start()
  const api = () => connect(service.service, normalizeProps)
  return { api }
}

async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

async function resizeWindow(width: number, height: number) {
  Object.assign(window, { innerWidth: width, innerHeight: height })
  await act(() => window.dispatchEvent(new Event("resize")))
}

describe("floating-panel / rect change reasons", () => {
  test("setPosition and setSize report script", async () => {
    const onPositionChange = vi.fn()
    const onSizeChange = vi.fn()
    const { api } = setup({ onPositionChange, onSizeChange })

    await act(() => api().setPosition({ x: 40, y: 50 }))
    expect(onPositionChange).toHaveBeenLastCalledWith({ position: { x: 40, y: 50 }, reason: "script" })

    await act(() => api().setSize({ width: 200, height: 150 }))
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 200, height: 150 }, reason: "script" })
  })

  test("maximize and restore report stage", async () => {
    const onSizeChange = vi.fn()
    const { api } = setup({ onSizeChange, defaultSize: { width: 200, height: 150 } })

    await act(() => api().maximize())
    expect(onSizeChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: "stage" }))

    await act(() => api().restore())
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 200, height: 150 }, reason: "stage" })
  })

  test("a boundary change reports boundary, even right after a scripted one", async () => {
    await resizeWindow(1024, 768)
    const onSizeChange = vi.fn()
    const { api } = setup({ onSizeChange, defaultPosition: { x: 0, y: 0 } })

    await act(() => api().setSize({ width: 600, height: 300 }))
    expect(onSizeChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: "script" }))

    await resizeWindow(400, 768)
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 400, height: 300 }, reason: "boundary" })
  })

  test("a locked panel keeps its ratio when the boundary shrinks", async () => {
    await resizeWindow(1024, 768)
    const onSizeChange = vi.fn()
    setup({
      onSizeChange,
      lockAspectRatio: true,
      defaultPosition: { x: 0, y: 0 },
      defaultSize: { width: 600, height: 300 },
    })

    await resizeWindow(400, 768)
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 400, height: 200 }, reason: "boundary" })
  })
})
