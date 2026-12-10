// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/floating-panel.connect"
import { machine } from "../src/floating-panel.machine"
import type { FloatingPanelProps } from "../src/floating-panel.types"

function setup(props: Partial<FloatingPanelProps> = {}) {
  return startMachine({
    machine,
    connect: (service, normalize) => connect(service, normalize),
    props: { id: "panel", defaultOpen: true, ...props },
  })
}

function resizeWindow(width: number, height: number) {
  Object.assign(window, { innerWidth: width, innerHeight: height })
  window.dispatchEvent(new Event("resize"))
}

describe("floating-panel / rect change reasons", () => {
  test("setPosition and setSize report script", async () => {
    const onPositionChange = vi.fn()
    const onSizeChange = vi.fn()
    const { api, act } = setup({ onPositionChange, onSizeChange })

    await act(() => api().setPosition({ x: 40, y: 50 }))
    expect(onPositionChange).toHaveBeenLastCalledWith({ position: { x: 40, y: 50 }, reason: "script" })

    await act(() => api().setSize({ width: 200, height: 150 }))
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 200, height: 150 }, reason: "script" })
  })

  test("maximize and restore report stage", async () => {
    const onSizeChange = vi.fn()
    const { api, act } = setup({ onSizeChange, defaultSize: { width: 200, height: 150 } })

    await act(() => api().maximize())
    expect(onSizeChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: "stage" }))

    await act(() => api().restore())
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 200, height: 150 }, reason: "stage" })
  })

  test("a boundary change reports boundary, even right after a scripted one", async () => {
    resizeWindow(1024, 768)
    const onSizeChange = vi.fn()
    const { api, act } = setup({ onSizeChange, defaultPosition: { x: 0, y: 0 } })

    await act(() => api().setSize({ width: 600, height: 300 }))
    expect(onSizeChange).toHaveBeenLastCalledWith(expect.objectContaining({ reason: "script" }))

    await act(() => resizeWindow(400, 768))
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 400, height: 300 }, reason: "boundary" })
  })

  test("a locked panel keeps its ratio when the boundary shrinks", async () => {
    resizeWindow(1024, 768)
    const onSizeChange = vi.fn()
    const { act } = setup({
      onSizeChange,
      lockAspectRatio: true,
      defaultPosition: { x: 0, y: 0 },
      defaultSize: { width: 600, height: 300 },
    })

    await act(() => resizeWindow(400, 768))
    expect(onSizeChange).toHaveBeenLastCalledWith({ size: { width: 400, height: 200 }, reason: "boundary" })
  })
})
