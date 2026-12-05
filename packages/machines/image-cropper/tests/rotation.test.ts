// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/image-cropper.connect"
import { machine } from "../src/image-cropper.machine"
import { getCropBounds, rotateBy, type CropConstraints, type CropState } from "../src/image-cropper.utils"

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

const free: CropConstraints = {
  fixedCropArea: false,
  aspectRatio: undefined,
  minSize: { width: 40, height: 40 },
  maxSize: { width: Infinity, height: Infinity },
}

function turn(state: CropState, delta: number): CropState {
  const rotation = (((state.rotation + delta) % 360) + 360) % 360
  return rotateBy({ ...state, rotation }, delta, free)
}

/** The crop center in the image's own axes, unzoomed: the same value means the same pixels. */
function imagePoint(state: CropState) {
  const dx = state.crop.x + state.crop.width / 2 - (state.viewportSize.width / 2 + state.offset.x)
  const dy = state.crop.y + state.crop.height / 2 - (state.viewportSize.height / 2 + state.offset.y)
  const rad = (-state.rotation * Math.PI) / 180
  return {
    x: (dx * Math.cos(rad) - dy * Math.sin(rad)) / state.zoom,
    y: (dx * Math.sin(rad) + dy * Math.cos(rad)) / state.zoom,
  }
}

function expectSamePixels(a: CropState, b: CropState) {
  const pa = imagePoint(a)
  const pb = imagePoint(b)
  expect(pb.x).toBeCloseTo(pa.x)
  expect(pb.y).toBeCloseTo(pa.y)
}

function expectInView(state: CropState) {
  const bounds = getCropBounds(state, free)
  const { crop } = state
  expect(crop.x).toBeGreaterThanOrEqual(bounds.x - 1e-6)
  expect(crop.y).toBeGreaterThanOrEqual(bounds.y - 1e-6)
  expect(crop.x + crop.width).toBeLessThanOrEqual(bounds.x + bounds.width + 1e-6)
  expect(crop.y + crop.height).toBeLessThanOrEqual(bounds.y + bounds.height + 1e-6)
}

/** The image may stay panned, but the crop covers the same pixels at the same size. */
function expectSameCrop(a: CropState, b: CropState) {
  expectSamePixels(a, b)
  expect(b.rotation).toBe(a.rotation)
  expect(b.crop.width).toBeCloseTo(a.crop.width)
  expect(b.crop.height).toBeCloseTo(a.crop.height)
}

describe("image-cropper / rotate free crop", () => {
  test("a crop near the left edge keeps its pixels through four turns when zoomed", () => {
    const start: CropState = {
      viewportSize: { width: 500, height: 280 },
      zoom: 1.25,
      rotation: 0,
      offset: { x: 0, y: 0 },
      crop: { x: 20, y: 50, width: 180, height: 180 },
    }

    const r90 = turn(start, 90)
    expectSamePixels(start, r90)
    expectInView(r90)

    const r180 = turn(r90, 90)
    expectSamePixels(start, r180)
    expectInView(r180)

    const r270 = turn(r180, 90)
    expectSamePixels(start, r270)
    expectInView(r270)

    const r360 = turn(r270, 90)
    expectSameCrop(start, r360)
  })

  test("a crop near the top-left corner keeps its pixels through four turns at zoom 1", () => {
    const start: CropState = {
      viewportSize: { width: 500, height: 280 },
      zoom: 1,
      rotation: 0,
      offset: { x: 0, y: 0 },
      crop: { x: 0, y: 0, width: 120, height: 100 },
    }

    const r90 = turn(start, 90)
    expectSamePixels(start, r90)
    expectInView(r90)

    const r180 = turn(r90, 90)
    expectSamePixels(start, r180)
    expectInView(r180)

    const r270 = turn(r180, 90)
    expectSamePixels(start, r270)
    expectInView(r270)

    const r360 = turn(r270, 90)
    expectSameCrop(start, r360)
  })

  test("turning back undoes a turn", () => {
    const start: CropState = {
      viewportSize: { width: 500, height: 280 },
      zoom: 1.25,
      rotation: 0,
      offset: { x: 0, y: 0 },
      crop: { x: 300, y: 10, width: 160, height: 90 },
    }

    expectSameCrop(start, turn(turn(start, -90), 90))
  })

  test("a crop too tall for the viewport after a turn shrinks and stays on the image", () => {
    const start: CropState = {
      viewportSize: { width: 500, height: 280 },
      zoom: 1,
      rotation: 0,
      offset: { x: 0, y: 0 },
      crop: { x: 40, y: 40, width: 400, height: 200 },
    }

    const r90 = turn(start, 90)
    expect(r90.crop.height).toBeLessThanOrEqual(280)
    expectInView(r90)
  })
})
