// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/image-cropper.connect"
import { machine } from "../src/image-cropper.machine"

const normalizeProps = createNormalizer((props) => props) as any

function setup() {
  const service = new VanillaMachine(machine, { id: "cropper" })
  service.start()
  return () => connect(service.service, normalizeProps)
}

async function act(fn: () => void) {
  fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
}

describe("image-cropper / rotation", () => {
  test("rotateBy(-90) from 0 turns counter-clockwise to 270", async () => {
    const api = setup()
    await act(() => api().rotateBy(-90))
    expect(api().rotation).toBe(270)
  })

  test("rotating past a full turn wraps to 0", async () => {
    const api = setup()
    await act(() => api().setRotation(270))
    await act(() => api().rotateBy(90))
    expect(api().rotation).toBe(0)
  })

  test("setRotation keeps an angle inside a turn", async () => {
    const api = setup()
    await act(() => api().setRotation(45))
    expect(api().rotation).toBe(45)
  })
})
