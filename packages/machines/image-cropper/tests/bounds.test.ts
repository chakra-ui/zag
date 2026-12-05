// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { describe, expect, test } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/image-cropper.connect"
import { machine } from "../src/image-cropper.machine"
import type { ImageCropperProps } from "../src/image-cropper.types"
import {
  clampOffset,
  getCoverZoom,
  getCropBounds,
  getCropLimits,
  scaleCropToRatio,
  type CropConstraints,
} from "../src/image-cropper.utils"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<ImageCropperProps> = {}) {
  const service = new VanillaMachine(machine, { id: "cropper", ...props })
  service.start()
  return { service, api: () => connect(service.service, normalizeProps) }
}

function constraints(overrides: Partial<CropConstraints> = {}): CropConstraints {
  return {
    fixedCropArea: false,
    aspectRatio: undefined,
    minSize: { width: 40, height: 40 },
    maxSize: { width: Infinity, height: Infinity },
    ...overrides,
  }
}

describe("image-cropper / crop bounds", () => {
  test("a free crop is bounded by the turned image, not the empty viewport around it", () => {
    const bounds = getCropBounds(
      {
        viewportSize: { width: 400, height: 200 },
        zoom: 1,
        rotation: 90,
        offset: { x: 0, y: 0 },
      },
      { fixedCropArea: false },
    )
    expect(bounds).toEqual({ x: 100, y: 0, width: 200, height: 200 })
  })

  test("a fixed crop is bounded by the viewport", () => {
    const bounds = getCropBounds(
      {
        viewportSize: { width: 400, height: 200 },
        zoom: 1,
        rotation: 90,
        offset: { x: 0, y: 0 },
      },
      { fixedCropArea: true },
    )
    expect(bounds).toEqual({ x: 0, y: 0, width: 400, height: 200 })
  })

  test("a minimum size larger than the bounds gives way", () => {
    const limits = getCropLimits(constraints({ minSize: { width: 500, height: 40 } }), { width: 300, height: 200 })
    expect(limits.minSize).toEqual({ width: 300, height: 40 })
  })

  test("a minimum size gives way to the largest crop at the ratio", () => {
    const limits = getCropLimits(constraints({ minSize: { width: 500, height: 40 }, aspectRatio: 1 }), {
      width: 300,
      height: 200,
    })
    expect(limits.minSize).toEqual({ width: 200, height: 40 })
  })
})

describe("image-cropper / ratio changes", () => {
  test("switching ratios back and forth keeps the crop's size", () => {
    const bounds = { width: 400, height: 400 }
    const wide = scaleCropToRatio({ width: 400, height: 400 }, bounds, bounds, 16 / 9)
    expect(wide).toEqual({ width: 400, height: 225 })

    const square = scaleCropToRatio(wide, bounds, bounds, 1)
    expect(square).toEqual({ width: 400, height: 400 })
  })

  test("a partial crop keeps its share of the bounds", () => {
    const bounds = { width: 400, height: 400 }
    const size = scaleCropToRatio({ width: 200, height: 200 }, bounds, bounds, 16 / 9)
    expect(size).toEqual({ width: 200, height: 112.5 })
  })
})

describe("image-cropper / fixed crop coverage", () => {
  test("a turned image needs more zoom to cover a wide crop", () => {
    expect(getCoverZoom({ width: 400, height: 225 }, { width: 400, height: 225 }, 0)).toBe(1)
    expect(getCoverZoom({ width: 400, height: 225 }, { width: 400, height: 225 }, 90)).toBeCloseTo(400 / 225)
  })

  test("the offset keeps a fixed crop covered at a quarter turn", () => {
    const offset = clampOffset({
      zoom: 2,
      rotation: 90,
      viewportSize: { width: 400, height: 200 },
      offset: { x: 999, y: 0 },
      fixedCropArea: true,
      crop: { x: 150, y: 50, width: 100, height: 100 },
    })
    // turned, the image is 400 wide, so it can move (400 - 100) / 2 either way
    expect(offset.x).toBeCloseTo(150)
    expect(offset.y).toBeCloseTo(0)
  })
})

describe("image-cropper / machine guards", () => {
  test("a starting zoom below the minimum is clamped", () => {
    const { api } = setup({ defaultZoom: 0 })
    expect(api().zoom).toBe(1)
  })

  test("a failed image stops reporting busy", async () => {
    const { api, service } = setup()
    expect(api().getRootProps()["aria-busy"]).toBe("true")

    service.send({ type: "IMAGE.ERROR" })
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(api().getRootProps()["aria-busy"]).toBeUndefined()
    expect(api().getImageState().error).toBe(true)
  })
})
