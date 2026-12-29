import { expect, type Page } from "../../_test"

export const ROOT = "[data-number-flow-root]"

export const TRACK = "[data-number-flow-digit-track]"

export const VALUE_TEXT = "[data-number-flow-value-text]"

/** How long to allow for a roll to start before concluding this change does not roll */
export const NEVER_ROLLS_MS = 1000

export interface RollReport {
  /** Frames where a digit track scrolled past its last rendered cell, showing nothing */
  blankFrames: number
  /** Retargets that sent a digit backwards by a whole cycle or more, in cells */
  backspins: number[]
  /** The digits actually on screen, read off each track's transform */
  rendered: string
  /** The flattened value the machine reports */
  label: string
  state: string
}

export interface SampleOptions {
  /** Button label to click repeatedly. Omit to only observe */
  click?: string
  times?: number
  delayMs?: number
  settleMs?: number
}

export async function open(page: Page, url: string) {
  await page.goto(url)
  // The live region is filled by the machine's entry action, so a non-empty one means the client has hydrated
  await expect(page.locator(VALUE_TEXT)).not.toBeEmpty()
}

/**
 * The digits each track is showing (the cell its transform lands on) rather than the value the machine thinks it has.
 * The two drifting apart is the failure this suite is for
 */
export function grabRendered(page: Page) {
  return page.evaluate(
    ([rootSel, trackSel]) => {
      const el = document.querySelector(rootSel)!
      let out = ""
      for (const child of el.children) {
        if (child.hasAttribute("data-number-flow-symbol")) {
          out += child.textContent
          continue
        }
        const t = child.querySelector(trackSel)
        if (!t) continue
        const cell = t.children[0].getBoundingClientRect().height
        const matrix = new DOMMatrixReadOnly(getComputedStyle(t).transform)
        out += t.children[Math.round(-matrix.m42 / cell)]?.textContent ?? "␀"
      }
      return out
    },
    [ROOT, TRACK] as const,
  )
}

/**
 * Waits for the roll to finish. `idle` alone races the roll: the machine transitions a microtask after the event, so
 * latch on `spinning` first. A change that never rolls falls through the first wait
 */
export async function waitForSettled(page: Page) {
  await page
    .waitForFunction(
      ([sel]) => document.querySelector(sel)?.getAttribute("data-state") === "spinning",
      [ROOT] as const,
      {
        timeout: NEVER_ROLLS_MS,
      },
    )
    .catch(() => {})

  await page.waitForFunction(([sel]) => document.querySelector(sel)?.getAttribute("data-state") === "idle", [
    ROOT,
  ] as const)

  // The settle snap and `idle` land in the same tick, in an adapter-specific order; give the write a frame
  await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => resolve(null))))
}

/**
 * Samples every track every frame, optionally clicking a button faster than a roll can finish: targets stack up
 * faster than the browser can reach them, and the strip is finite
 */
export function sample(page: Page, options: SampleOptions = {}): Promise<RollReport> {
  const { click = "", times = 0, delayMs = 50, settleMs = 8000 } = options
  return page.evaluate(
    async ([rootSel, trackSel, label, count, delay, settle]) => {
      const el = document.querySelector(rootSel as string)!
      const tracks = () => [...document.querySelectorAll<HTMLElement>(trackSel as string)]

      const position = (t: Element) => {
        const cell = t.children[0].getBoundingClientRect().height
        return -new DOMMatrixReadOnly(getComputedStyle(t).transform).m42 / cell
      }

      // The inline transform is where the track is heading; the computed one is where it is now
      const target = (t: HTMLElement) => -Number(/translateY\((-?[\d.]+)lh\)/.exec(t.style.transform)?.[1] ?? NaN)

      type Frame = { pos: number; target: number; cells: number }
      const frames: Record<string, Frame>[] = []
      let sampling = true
      const step = () => {
        if (!sampling) return
        const row: Record<string, Frame> = {}
        for (const t of tracks()) {
          row[t.dataset.place!] = { pos: position(t), target: target(t), cells: t.children.length }
        }
        frames.push(row)
        requestAnimationFrame(step)
      }
      requestAnimationFrame(step)

      if (label) {
        const button = [...document.querySelectorAll("button")].find(
          (b) => (b.getAttribute("aria-label") ?? b.textContent?.trim()) === label,
        )
        if (!button) throw new Error(`no button labelled "${label}"`)
        for (let i = 0; i < (count as number); i++) {
          button.click()
          await new Promise((r) => setTimeout(r, delay as number))
        }
      }
      // After clicking, wait for the roll to settle (`settle` is only the ceiling); without clicking, just observe
      const deadline = performance.now() + (settle as number)
      if (label) {
        while (performance.now() < deadline) {
          if (el.getAttribute("data-state") === "idle") break
          await new Promise((r) => requestAnimationFrame(r))
        }
        await new Promise((r) => requestAnimationFrame(r))
      } else {
        await new Promise((r) => setTimeout(r, settle as number))
      }
      sampling = false

      let blankFrames = 0
      const backspins: number[] = []

      for (const place of new Set(frames.flatMap((f) => Object.keys(f)))) {
        const series = frames.map((f) => f[place]).filter(Boolean)
        if (!series.length) continue
        const cells = series[series.length - 1].cells

        for (const { pos } of series) {
          if (pos < -0.05 || pos > cells - 1 + 0.05) blankFrames++
        }

        for (let i = 1; i < series.length; i++) {
          const drop = series[i - 1].target - series[i].target
          if (drop < 10) continue
          // The settle reset also moves the target back a cycle, but the track already sits on it
          if (Math.abs(series[i].pos - series[i].target) < 0.02) continue
          backspins.push(Number(drop.toFixed(2)))
        }
      }

      let rendered = ""
      for (const child of el.children) {
        if (child.hasAttribute("data-number-flow-symbol")) {
          rendered += child.textContent
          continue
        }
        const t = child.querySelector(trackSel as string)
        if (!t) continue
        rendered += t.children[Math.round(position(t))]?.textContent ?? "␀"
      }

      return {
        blankFrames,
        backspins: backspins.filter((b) => b > 0.5),
        rendered,
        label: el.getAttribute("aria-label") ?? "",
        state: el.getAttribute("data-state") ?? "",
      }
    },
    [ROOT, TRACK, click, times, delayMs, settleMs] as const,
  )
}
