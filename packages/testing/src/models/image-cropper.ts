import { Model, partSelector } from "../model"
import type { Box, Point, WheelOptions } from "../types"

const root = partSelector("image-cropper", "root")

export type HandlePlacement = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw"
export type FlipAxis = "horizontal" | "vertical"

/**
 * Drives an image cropper through its selection, handles and viewport. Zoom, rotation and pan offset are read from the
 * root's `--image-zoom`, `--image-rotation` and `--image-offset-*` custom properties
 */
export class ImageCropperModel extends Model {
  static readonly anchor = root
  readonly component = "ImageCropper"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get viewport() {
    return this.find({ from: this.rootPart, name: "viewport", css: partSelector("image-cropper", "viewport") })
  }

  get image() {
    return this.find({ from: this.rootPart, name: "image", css: partSelector("image-cropper", "image") })
  }

  get selection() {
    return this.find({ from: this.rootPart, name: "selection", css: partSelector("image-cropper", "selection") })
  }

  handle(placement: HandlePlacement) {
    const css = `${partSelector("image-cropper", "handle")}[data-placement="${placement}"]`
    return this.find({ from: this.selection, name: `handle(${placement})`, css })
  }

  protected parts() {
    return { root: this.rootPart, viewport: this.viewport, image: this.image, selection: this.selection }
  }

  private async readVar(name: string) {
    const style = (await this.first(this.rootPart))?.attrs.style ?? ""
    const value = new RegExp(`${name}:\\s*([^;]+)`).exec(style)?.[1]
    return value == null ? null : Number.parseFloat(value)
  }

  // Actions

  /** Moves the selection by dragging it from its center */
  dragSelection(offset: Point) {
    return this.act({
      name: "dragSelection",
      args: [offset],
      run: async () => {
        await this.waitFor(this.selection)
        // Hovering scrolls the selection into view first
        await this.driver.hover(this.selection)
        const box = await this.driver.box(this.selection)
        if (!box) throw new Error("selection has no box")
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(this.selection, { from, to: { x: from.x + offset.x, y: from.y + offset.y } })
      },
    })
  }

  /** Resizes the selection by dragging a handle from its center */
  dragHandle(placement: HandlePlacement, offset: Point) {
    return this.act({
      name: "dragHandle",
      args: [placement, offset],
      run: async () => {
        const target = this.handle(placement)
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error(`handle(${placement}) has no box`)
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, { from, to: { x: from.x + offset.x, y: from.y + offset.y }, steps: 10 })
      },
    })
  }

  /** Pans the image by dragging the viewport outside the selection, from a corner the selection doesn't cover */
  dragViewport(offset: Point) {
    return this.act({
      name: "dragViewport",
      args: [offset],
      run: async () => {
        await this.waitFor(this.viewport)
        const [viewport, selection] = await Promise.all([
          this.driver.box(this.viewport),
          this.driver.box(this.selection),
        ])
        if (!viewport || !selection) throw new Error("viewport has no box")
        const topLeftIsFree = viewport.x + 10 < selection.x || viewport.y + 10 < selection.y
        const from = topLeftIsFree ? { x: 10, y: 10 } : { x: viewport.width - 10, y: viewport.height - 10 }
        await this.driver.drag(this.viewport, { from, to: { x: from.x + offset.x, y: from.y + offset.y } })
      },
    })
  }

  /** Turns the mouse wheel over the viewport's center, which zooms: negative `deltaY` zooms in */
  wheelViewport(options: WheelOptions) {
    return this.act({
      name: "wheelViewport",
      args: [options],
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.wheel(this.viewport, options)
      },
    })
  }

  /** Focuses the selection, where arrows move it, Alt+arrows resize it and +/- zoom */
  focusSelection() {
    return this.act({
      name: "focusSelection",
      run: async () => {
        await this.waitFor(this.selection)
        await this.driver.focus(this.selection)
      },
    })
  }

  // Grabbers

  async grabSelectionBox(): Promise<Box | null> {
    return this.driver.box(this.selection)
  }

  async grabViewportBox(): Promise<Box | null> {
    return this.driver.box(this.viewport)
  }

  async grabZoom() {
    return this.readVar("--image-zoom")
  }

  /** In degrees */
  async grabRotation() {
    return this.readVar("--image-rotation")
  }

  /** How far the image is panned, in px */
  async grabOffset(): Promise<Point | null> {
    const [x, y] = await Promise.all([this.readVar("--image-offset-x"), this.readVar("--image-offset-y")])
    return x == null || y == null ? null : { x, y }
  }

  // Assertions

  seeImage() {
    return this.see({
      name: "seeImage",
      check: async () => ({ pass: !!(await this.first(this.image))?.visible, actual: "image is hidden" }),
    })
  }

  seeSelection() {
    return this.see({
      name: "seeSelection",
      check: async () => ({ pass: !!(await this.first(this.selection))?.visible, actual: "selection is hidden" }),
    })
  }

  /** The image has loaded and the cropper has measured it */
  seeImageIsReady() {
    return this.see({
      name: "seeImageIsReady",
      check: async () => {
        const el = await this.first(this.image)
        return { pass: el?.attrs["data-ready"] != null, actual: el ? "image is not ready" : "image is not rendered" }
      },
    })
  }

  seeSelectionIsFocused() {
    return this.see({
      name: "seeSelectionIsFocused",
      check: async () => ({ pass: !!(await this.first(this.selection))?.focused, actual: "selection is not focused" }),
    })
  }

  seeZoom(zoom: number) {
    return this.see({
      name: "seeZoom",
      args: [zoom],
      check: async () => {
        const actual = await this.grabZoom()
        return { pass: actual === zoom, actual: `zoom is ${actual}` }
      },
    })
  }

  /** In degrees */
  seeRotation(degrees: number) {
    return this.see({
      name: "seeRotation",
      args: [degrees],
      check: async () => {
        const actual = await this.grabRotation()
        return { pass: actual === degrees, actual: `rotation is ${actual}` }
      },
    })
  }

  /** The image is panned by this many px */
  seeOffset(offset: Point) {
    return this.see({
      name: "seeOffset",
      args: [offset],
      check: async () => {
        const actual = await this.grabOffset()
        return { pass: actual?.x === offset.x && actual.y === offset.y, actual: `offset is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeImageIsFlipped(axis: FlipAxis) {
    return this.see({
      name: "seeImageIsFlipped",
      args: [axis],
      check: async () => {
        const el = await this.first(this.image)
        return { pass: el?.attrs[`data-flip-${axis}`] != null, actual: `image is not flipped ${axis}` }
      },
    })
  }

  dontSeeImageIsFlipped(axis: FlipAxis) {
    return this.see({
      name: "dontSeeImageIsFlipped",
      args: [axis],
      check: async () => {
        const el = await this.first(this.image)
        return { pass: !!el && el.attrs[`data-flip-${axis}`] == null, actual: `image is flipped ${axis}` }
      },
    })
  }
}
