import { NumberFlowModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../_test"
import type { controls as controlsFor } from "../_utils"

const ROOT = "[data-number-flow-root]"
const TRACK = "[data-number-flow-digit-track]"
const VALUE_TEXT = "[data-number-flow-value-text]"

/** How long to allow for a roll to start before concluding this change does not roll */
const NEVER_ROLLS_MS = 1000

interface RollReport {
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

interface SampleOptions {
  /** Button label to click repeatedly. Omit to only observe */
  click?: string
  times?: number
  delayMs?: number
  settleMs?: number
}

type Controls = ReturnType<typeof controlsFor>

let I: NumberFlowModel

async function open(page: Page, url: string) {
  await page.goto(url)
  // The live region is filled by the machine's entry action, so a non-empty one means the client has hydrated
  await expect(page.locator(VALUE_TEXT)).not.toBeEmpty()
}

/**
 * The digits each track is showing (the cell its transform lands on) rather than the value the machine thinks it has.
 * The two drifting apart is the failure this suite is for
 */
function grabRendered(page: Page) {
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

async function seeRenderedValueMatchesLabel(page: Page) {
  expect(await grabRendered(page)).toBe(await I.grabValueText())
}

async function seeValue(page: Page, value: string) {
  await I.seeValueText(value)
  expect(await grabRendered(page)).toBe(value)
}

/**
 * Waits for the roll to finish. `idle` alone races the roll: the machine transitions a microtask after the event, so
 * latch on `spinning` first. A change that never rolls falls through the first wait
 */
async function waitForSettled(page: Page) {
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

async function clickAndSettle(page: Page, name: string) {
  await page.getByRole("button", { name }).first().click()
  await waitForSettled(page)
}

async function clickTestIdAndSettle(page: Page, id: string) {
  await page.getByTestId(id).click()
  await waitForSettled(page)
}

function seeAnimationCounts(page: Page, started: number, completed: number) {
  return expect(page.getByTestId("animations")).toHaveText(`animations: ${started} started / ${completed} completed`)
}

/**
 * Samples every track every frame, optionally clicking a button faster than a roll can finish: targets stack up
 * faster than the browser can reach them, and the strip is finite
 */
function sample(page: Page, options: SampleOptions = {}): Promise<RollReport> {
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

function rageClick(page: Page, name: string, times: number, delayMs = 50) {
  return sample(page, { click: name, times, delayMs })
}

/** Every track must always sit on a rendered cell: a blank digit is a hole in the number */
function seeNoBlankDigits(report: RollReport) {
  expect(report.blankFrames).toBe(0)
}

/** A digit may take the short way round, but never spins back through a whole cycle */
function seeNoFullCycleBackspin(report: RollReport) {
  expect(report.backspins).toEqual([])
}

function seeSettledOn(report: RollReport) {
  expect(report.state).toBe("idle")
  expect(report.rendered).toBe(report.label)
}

async function seePresetRendersWhatItAnnounces(page: Page, controls: Controls, preset: string) {
  await controls.select("preset", preset)
  await waitForSettled(page)
  await seeRenderedValueMatchesLabel(page)

  await clickTestIdAndSettle(page, "increase")
  await seeRenderedValueMatchesLabel(page)

  await clickTestIdAndSettle(page, "decrease")
  await seeRenderedValueMatchesLabel(page)
}

test.describe("number flow", () => {
  test.beforeEach(async ({ page }) => {
    I = new NumberFlowModel({ page })
    await open(page, "/number-flow/basic")
  })

  test("should have no accessibility violation", async () => {
    await I.checkAccessibility()
  })

  test("should render the initial value", async ({ page }) => {
    await seeValue(page, "1,234")
    await I.dontSeeIsSpinning()
  })

  test("should roll to the new value", async ({ page }) => {
    await clickAndSettle(page, "Increment")
    await seeRenderedValueMatchesLabel(page)
    await I.dontSeeIsSpinning()
  })

  test("should reset to zero", async ({ page }) => {
    await clickAndSettle(page, "Reset")
    await seeValue(page, "0")
  })

  test("should mark the roll direction for the whole roll", async ({ page, ui }) => {
    await ui.clickButton("Increment")
    await I.seeIsSpinning()
    await I.seeTrend("up")
    await waitForSettled(page)

    await ui.clickButton("Decrement")
    await I.seeIsSpinning()
    await I.seeTrend("down")
  })

  test("should report one animation per roll", async ({ page }) => {
    await seeAnimationCounts(page, 0, 0)
    await clickAndSettle(page, "Increment")
    await seeAnimationCounts(page, 1, 1)
  })

  test("should count a burst of clicks as a single animation", async ({ page }) => {
    await rageClick(page, "Increment", 15)
    await seeAnimationCounts(page, 1, 1)
  })

  test.describe("rapid updates", () => {
    test("should never show a blank digit", async ({ page }) => {
      const report = await rageClick(page, "Randomize", 30, 45)
      seeNoBlankDigits(report)
      seeSettledOn(report)
    })

    test("should never spin back through a whole cycle", async ({ page }) => {
      const report = await rageClick(page, "Increment", 30, 45)
      seeNoFullCycleBackspin(report)
      seeSettledOn(report)
    })

    test("should hold both when every digit rolls up", async ({ page, controls }) => {
      // forcing every digit to roll up is what walks a counter off the end of the strip
      await controls.select("spinMode", "increasing")
      const report = await rageClick(page, "Increment", 40, 45)
      seeNoBlankDigits(report)
      seeNoFullCycleBackspin(report)
      seeSettledOn(report)
    })

    test("should hold when mixing directions", async ({ page }) => {
      const up = await rageClick(page, "Increment", 12, 45)
      seeNoBlankDigits(up)
      const down = await rageClick(page, "Decrement", 12, 45)
      seeNoBlankDigits(down)
      seeSettledOn(down)
    })
  })

  test.describe("continuous", () => {
    test.beforeEach(async ({ page }) => {
      await open(page, "/number-flow/continuous")
    })

    test("should never show a blank digit while spinning through intermediates", async ({ page }) => {
      // the page drives itself on an interval, so just watch it run
      const report = await sample(page, { settleMs: 10_000 })
      seeNoBlankDigits(report)
    })
  })

  test.describe("formatting", () => {
    test.beforeEach(async ({ page }) => {
      await open(page, "/number-flow/formatting")
    })

    test("should render what it announces for usd", async ({ page, controls }) => {
      await seePresetRendersWhatItAnnounces(page, controls, "usd")
    })

    test("should render what it announces for eur", async ({ page, controls }) => {
      await seePresetRendersWhatItAnnounces(page, controls, "eur")
    })

    test("should render what it announces for percent", async ({ page, controls }) => {
      await seePresetRendersWhatItAnnounces(page, controls, "percent")
    })

    test("should render what it announces for arabic", async ({ page, controls }) => {
      await seePresetRendersWhatItAnnounces(page, controls, "arabic")
    })

    test("should render what it announces for plain", async ({ page, controls }) => {
      await seePresetRendersWhatItAnnounces(page, controls, "plain")
    })

    test("should roll non-latin numerals", async ({ page, controls }) => {
      await controls.select("preset", "arabic")
      await waitForSettled(page)
      await seeValue(page, "١٬٢٣٤")

      await clickTestIdAndSettle(page, "decrease")
      await seeValue(page, "١٬١٣٤")
    })
  })
})
