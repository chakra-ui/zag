import { Model, partSelector } from "../model"
import type { Point, WheelOptions } from "../types"

const root = partSelector("scroll-area", "root")

export type ScrollAreaOrientation = "vertical" | "horizontal"
export type ScrollAreaEdge = "top" | "bottom" | "left" | "right"

export interface OrientationOptions {
  /** Which scrollbar. @default "vertical" */
  orientation?: ScrollAreaOrientation | undefined
}

export interface ClickScrollbarOptions extends OrientationOptions {
  /** In percent of the track, from its start */
  percent: number
}

export interface ScrollPosition {
  top: number
  left: number
  /** How far the viewport can scroll down */
  maxTop: number
  /** How far the viewport can scroll across */
  maxLeft: number
}

/** Drives a scroll area through its viewport, scrollbars and thumbs */
export class ScrollAreaModel extends Model {
  static readonly anchor = root
  readonly component = "ScrollArea"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get viewport() {
    return this.find({ from: this.rootPart, name: "viewport", css: partSelector("scroll-area", "viewport") })
  }

  get corner() {
    return this.find({ from: this.rootPart, name: "corner", css: partSelector("scroll-area", "corner") })
  }

  get scrollbars() {
    return this.find({ from: this.rootPart, name: "scrollbars", css: partSelector("scroll-area", "scrollbar") })
  }

  scrollbar(orientation: ScrollAreaOrientation = "vertical") {
    const css = `${partSelector("scroll-area", "scrollbar")}[data-orientation="${orientation}"]`
    return this.find({ from: this.rootPart, name: `scrollbar(${orientation})`, css })
  }

  thumb(orientation: ScrollAreaOrientation = "vertical") {
    const css = `${partSelector("scroll-area", "thumb")}[data-orientation="${orientation}"]`
    return this.find({ from: this.scrollbar(orientation), name: `thumb(${orientation})`, css })
  }

  protected parts() {
    return {
      viewport: this.viewport,
      verticalScrollbar: this.scrollbar("vertical"),
      horizontalScrollbar: this.scrollbar("horizontal"),
    }
  }

  // Actions

  focusViewport() {
    return this.act({
      name: "focusViewport",
      run: async () => {
        await this.waitFor(this.viewport)
        await this.driver.focus(this.viewport)
      },
    })
  }

  /** Turns the mouse wheel over the viewport's center */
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

  /** Turns the mouse wheel over a scrollbar, by `deltaY` px down */
  wheelScrollbar(deltaY: number, options: OrientationOptions = {}) {
    const target = this.scrollbar(options.orientation)
    return this.act({
      name: "wheelScrollbar",
      args: options.orientation ? [deltaY, options] : [deltaY],
      run: async () => {
        await this.waitFor(target)
        await this.driver.wheel(target, { deltaY })
      },
    })
  }

  /** Clicks the scrollbar's track at this percent of its length, which jumps there */
  clickScrollbar(options: ClickScrollbarOptions) {
    const { percent, orientation = "vertical" } = options
    const target = this.scrollbar(orientation)
    return this.act({
      name: "clickScrollbar",
      args: [options],
      run: async (interactionType) => {
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error("scrollbar has no box")
        const position =
          orientation === "vertical"
            ? { x: box.width / 2, y: (box.height * percent) / 100 }
            : { x: (box.width * percent) / 100, y: box.height / 2 }
        await this.driver.click(target, {
          interactionType: interactionType === "keyboard" ? "mouse" : interactionType,
          position,
        })
      },
    })
  }

  /** Drags the thumb from its center by `offset` px */
  dragThumb(offset: Partial<Point>, options: OrientationOptions = {}) {
    const target = this.thumb(options.orientation)
    return this.act({
      name: "dragThumb",
      args: options.orientation ? [offset, options] : [offset],
      run: async () => {
        await this.waitFor(target)
        const box = await this.driver.box(target)
        if (!box) throw new Error("thumb has no box")
        const from = { x: box.width / 2, y: box.height / 2 }
        await this.driver.drag(target, {
          from,
          to: { x: from.x + (offset.x ?? 0), y: from.y + (offset.y ?? 0) },
          steps: 5,
        })
      },
    })
  }

  // Grabbers

  async grabScrollPosition(): Promise<ScrollPosition | null> {
    return (await this.first(this.viewport))?.scroll ?? null
  }

  // Assertions

  seeScrollbar(options: OrientationOptions = {}) {
    return this.see({
      name: "seeScrollbar",
      args: options.orientation ? [options] : [],
      check: async () => {
        const el = await this.first(this.scrollbar(options.orientation))
        return { pass: !!el?.visible, actual: el ? "scrollbar is hidden" : "scrollbar is not rendered" }
      },
    })
  }

  dontSeeScrollbar(options: OrientationOptions = {}) {
    return this.see({
      name: "dontSeeScrollbar",
      args: options.orientation ? [options] : [],
      check: async () => ({
        pass: !(await this.first(this.scrollbar(options.orientation)))?.visible,
        actual: "scrollbar is visible",
      }),
    })
  }

  /** Every scrollbar is hidden from assistive technology, and the viewport takes no role */
  seeScrollbarsAreHidden() {
    return this.see({
      name: "seeScrollbarsAreHidden",
      check: async () => {
        const [scrollbars, viewport] = await Promise.all([
          this.driver.snapshot(this.scrollbars),
          this.first(this.viewport),
        ])
        const pass =
          scrollbars.length > 0 &&
          scrollbars.every((el) => el.attrs["aria-hidden"] === "true") &&
          !!viewport &&
          viewport.attrs.role == null
        return { pass, actual: `viewport role=${viewport?.attrs.role}, a scrollbar is exposed` }
      },
    })
  }

  dontSeeScrollbarsAreHidden() {
    return this.see({
      name: "dontSeeScrollbarsAreHidden",
      check: async () => {
        const scrollbars = await this.driver.snapshot(this.scrollbars)
        return { pass: scrollbars.some((el) => el.attrs["aria-hidden"] !== "true"), actual: "scrollbars are hidden" }
      },
    })
  }

  /** The thumb and its scrollbar are marked as scrolling by the user */
  seeIsScrolling(options: OrientationOptions = {}) {
    return this.see({
      name: "seeIsScrolling",
      args: options.orientation ? [options] : [],
      check: async () => {
        const [scrollbar, thumb] = await Promise.all([
          this.first(this.scrollbar(options.orientation)),
          this.first(this.thumb(options.orientation)),
        ])
        return {
          pass: scrollbar?.attrs["data-scrolling"] != null && thumb?.attrs["data-scrolling"] != null,
          actual: "thumb or scrollbar has no data-scrolling",
        }
      },
    })
  }

  dontSeeIsScrolling(options: OrientationOptions = {}) {
    return this.see({
      name: "dontSeeIsScrolling",
      args: options.orientation ? [options] : [],
      check: async () => {
        const [scrollbar, thumb] = await Promise.all([
          this.first(this.scrollbar(options.orientation)),
          this.first(this.thumb(options.orientation)),
        ])
        return {
          pass: !!thumb && scrollbar?.attrs["data-scrolling"] == null && thumb.attrs["data-scrolling"] == null,
          actual: thumb ? "thumb or scrollbar has data-scrolling" : "thumb is not rendered",
        }
      },
    })
  }

  /** The thumb and its scrollbar are marked as dragging */
  seeThumbIsDragging(options: OrientationOptions = {}) {
    return this.see({
      name: "seeThumbIsDragging",
      args: options.orientation ? [options] : [],
      check: async () => {
        const [scrollbar, thumb] = await Promise.all([
          this.first(this.scrollbar(options.orientation)),
          this.first(this.thumb(options.orientation)),
        ])
        return {
          pass: scrollbar?.attrs["data-dragging"] != null && thumb?.attrs["data-dragging"] != null,
          actual: "thumb is not dragging",
        }
      },
    })
  }

  dontSeeThumbIsDragging(options: OrientationOptions = {}) {
    return this.see({
      name: "dontSeeThumbIsDragging",
      args: options.orientation ? [options] : [],
      check: async () => {
        const [scrollbar, thumb] = await Promise.all([
          this.first(this.scrollbar(options.orientation)),
          this.first(this.thumb(options.orientation)),
        ])
        return {
          pass: !!thumb && scrollbar?.attrs["data-dragging"] == null && thumb.attrs["data-dragging"] == null,
          actual: thumb ? "thumb is dragging" : "thumb is not rendered",
        }
      },
    })
  }

  /** The viewport's content overflows on this axis */
  seeOverflow(options: OrientationOptions = {}) {
    const attr = options.orientation === "horizontal" ? "data-overflow-x" : "data-overflow-y"
    return this.see({
      name: "seeOverflow",
      args: options.orientation ? [options] : [],
      check: async () => ({
        pass: (await this.first(this.viewport))?.attrs[attr] != null,
        actual: `viewport has no ${attr}`,
      }),
    })
  }

  dontSeeOverflow(options: OrientationOptions = {}) {
    const attr = options.orientation === "horizontal" ? "data-overflow-x" : "data-overflow-y"
    return this.see({
      name: "dontSeeOverflow",
      args: options.orientation ? [options] : [],
      check: async () => {
        const el = await this.first(this.viewport)
        return { pass: !!el && el.attrs[attr] == null, actual: `viewport has ${attr}` }
      },
    })
  }

  /** The viewport is scrolled to this edge */
  seeIsAtEdge(edge: ScrollAreaEdge) {
    return this.see({
      name: "seeIsAtEdge",
      args: [edge],
      check: async () => ({
        pass: (await this.first(this.viewport))?.attrs[`data-at-${edge}`] != null,
        actual: `viewport has no data-at-${edge}`,
      }),
    })
  }

  dontSeeIsAtEdge(edge: ScrollAreaEdge) {
    return this.see({
      name: "dontSeeIsAtEdge",
      args: [edge],
      check: async () => {
        const el = await this.first(this.viewport)
        return { pass: !!el && el.attrs[`data-at-${edge}`] == null, actual: `viewport has data-at-${edge}` }
      },
    })
  }

  /** The viewport is in the tab sequence, so keyboard users can scroll it */
  seeViewportIsFocusable() {
    return this.see({
      name: "seeViewportIsFocusable",
      check: async () => {
        const tabIndex = (await this.first(this.viewport))?.attrs.tabindex
        return { pass: tabIndex === "0", actual: `tabindex is ${tabIndex}` }
      },
    })
  }

  dontSeeViewportIsFocusable() {
    return this.see({
      name: "dontSeeViewportIsFocusable",
      check: async () => {
        const el = await this.first(this.viewport)
        return { pass: !!el && el.attrs.tabindex == null, actual: `tabindex is ${el?.attrs.tabindex}` }
      },
    })
  }

  seeViewportIsFocused() {
    return this.see({
      name: "seeViewportIsFocused",
      check: async () => ({ pass: !!(await this.first(this.viewport))?.focused, actual: "viewport is not focused" }),
    })
  }

  dontSeeViewportIsFocused() {
    return this.see({
      name: "dontSeeViewportIsFocused",
      check: async () => ({ pass: !(await this.first(this.viewport))?.focused, actual: "viewport is focused" }),
    })
  }

  /** The viewport is scrolled away from the top */
  seeIsScrolled() {
    return this.see({
      name: "seeIsScrolled",
      check: async () => {
        const scroll = await this.grabScrollPosition()
        return { pass: !!scroll && scroll.top > 0, actual: `scrollTop is ${scroll?.top}` }
      },
    })
  }

  dontSeeIsScrolled() {
    return this.see({
      name: "dontSeeIsScrolled",
      check: async () => {
        const scroll = await this.grabScrollPosition()
        return { pass: !!scroll && scroll.top === 0, actual: `scrollTop is ${scroll?.top}` }
      },
    })
  }
}
