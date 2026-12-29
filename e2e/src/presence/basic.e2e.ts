import { PresenceModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const selector = "[data-presence-root]"

type PresenceEvent =
  | "enter:start"
  | "enter:cancel"
  | "enter:complete"
  | "exit:start"
  | "exit:end"
  | "exit:cancel"
  | "unmount"

declare global {
  interface Window {
    __presenceEvents: PresenceEvent[]
  }
}

/** Opens the example and records the node's animation events and unmount, in order */
async function gotoAndTrackEvents(page: Page) {
  page.on("console", (message) => {
    if (message.text() !== "enter complete") return
    return page.evaluate(() => window.__presenceEvents.push("enter:complete")).catch(() => {})
  })
  await page.goto("/presence/basic")
  await page.evaluate((selector) => {
    window.__presenceEvents = []
    const record = (event: AnimationEvent) => {
      const node = event.target as HTMLElement
      if (!node.matches(selector)) return
      const phase = node.dataset.state === "open" ? "enter" : "exit"
      const kind = event.type.replace("animation", "")
      window.__presenceEvents.push(`${phase}:${kind}` as PresenceEvent)
    }
    for (const type of ["animationstart", "animationend", "animationcancel"]) {
      document.addEventListener(type, record as EventListener, true)
    }
    let mounted = !!document.querySelector(selector)
    new MutationObserver(() => {
      const next = !!document.querySelector(selector)
      if (mounted && !next) window.__presenceEvents.push("unmount")
      mounted = next
    }).observe(document.body, { childList: true, subtree: true })
  }, selector)
}

const grabEvents = (page: Page) => page.evaluate(() => window.__presenceEvents)

/** Clicks the toggle again `delay` ms after the enter animation starts */
async function closeDuringEnter(page: Page, delay = 50) {
  await page.evaluate(
    ({ selector, delay }) => {
      const button = document.querySelector<HTMLButtonElement>("main button")!
      const onStart = (event: AnimationEvent) => {
        if (!(event.target as Element).matches(`${selector}[data-state=open]`)) return
        document.removeEventListener("animationstart", onStart, true)
        setTimeout(() => button.click(), delay)
      }
      document.addEventListener("animationstart", onStart, true)
    },
    { selector, delay },
  )
}

/** Hides the node (cancelling the exit animation) shortly after the exit animation starts */
function cancelExit(page: Page) {
  return page.evaluate((selector) => {
    const onStart = (event: AnimationEvent) => {
      const node = event.target as HTMLElement
      if (!node.matches(`${selector}[data-state=closed]`)) return
      document.removeEventListener("animationstart", onStart, true)
      setTimeout(() => (node.style.display = "none"), 30)
    }
    document.addEventListener("animationstart", onStart, true)
  }, selector)
}

/** Removes the enter animation shortly after it starts, which cancels it */
function cancelEnter(page: Page) {
  return page.evaluate((selector) => {
    const onStart = (event: AnimationEvent) => {
      const node = event.target as HTMLElement
      if (!node.matches(`${selector}[data-state=open]`)) return
      document.removeEventListener("animationstart", onStart, true)
      setTimeout(() => (node.style.animation = "none"), 30)
    }
    document.addEventListener("animationstart", onStart, true)
  }, selector)
}

/** Gives the exit a second, longer animation alongside the 100ms one */
function addLongerExitAnimation(page: Page) {
  return page.addStyleTag({
    content: `
      @keyframes slowFade { to { opacity: 0 } }
      ${selector}[data-state="closed"] { animation: scaleFadeOut 100ms ease-in, slowFade 400ms linear }
    `,
  })
}

function toggleRapidly(page: Page, count: number, interval = 20) {
  return page.evaluate(
    async ({ count, interval }) => {
      const button = document.querySelector<HTMLButtonElement>("main button")!
      for (let i = 0; i < count; i++) {
        button.click()
        await new Promise((resolve) => setTimeout(resolve, interval))
      }
    },
    { count, interval },
  )
}

let I: PresenceModel

test.describe("presence", () => {
  test.beforeEach(async ({ page }) => {
    I = new PresenceModel({ locator: page.locator(selector) })
    await gotoAndTrackEvents(page)
  })

  test("should unmount after the exit animation", async ({ page, ui }) => {
    await ui.clickButton("Toggle")
    await I.seeIsOpen()

    await ui.clickButton("Toggle")
    await I.dontSeeIsMounted()
    const events = await grabEvents(page)
    expect(events).toContain("exit:end")
    expect(events.indexOf("exit:end")).toBeLessThan(events.indexOf("unmount"))
  })

  test("should complete the enter when the enter animation is cancelled", async ({ page, ui }) => {
    await cancelEnter(page)
    await ui.clickButton("Toggle")
    await I.seeIsOpen()
    await expect.poll(() => grabEvents(page)).toContain("enter:complete")
  })

  test("should wait for every exit animation before unmounting", async ({ page, ui }) => {
    await addLongerExitAnimation(page)
    await ui.clickButton("Toggle")
    await I.seeIsOpen()

    await ui.clickButton("Toggle")
    await I.dontSeeIsMounted()
    const events = await grabEvents(page)
    const endsBeforeUnmount = events.slice(0, events.indexOf("unmount")).filter((event) => event === "exit:end")
    expect(endsBeforeUnmount).toHaveLength(2)
  })

  test("should play the exit animation when closed during the enter animation", async ({ page, ui }) => {
    await closeDuringEnter(page)
    await ui.clickButton("Toggle")
    await I.dontSeeIsMounted()
    const events = await grabEvents(page)
    expect(events).toContain("exit:end")
    expect(events.indexOf("exit:end")).toBeLessThan(events.indexOf("unmount"))
  })

  test("should unmount when the exit animation is cancelled", async ({ page, ui }) => {
    await ui.clickButton("Toggle")
    await I.seeIsOpen()

    await cancelExit(page)
    await ui.clickButton("Toggle")
    await I.dontSeeIsMounted()
    const events = await grabEvents(page)
    expect(events).toContain("exit:start")
    expect(events).not.toContain("exit:end")
  })

  test("should stay mounted when reopened during the exit animation", async ({ ui }) => {
    await ui.clickButton("Toggle")
    await I.seeIsOpen()

    await ui.clickButton("Toggle")
    await ui.clickButton("Toggle")
    await I.seeIsOpen()
    await ui.wait(500)
    await I.seeIsMounted()
  })

  test("should settle on the last state after rapid toggling", async ({ page, ui }) => {
    await toggleRapidly(page, 9)
    await I.seeIsOpen()
    await ui.wait(500)
    await I.seeIsMounted()

    await toggleRapidly(page, 9)
    await I.dontSeeIsMounted()
  })
})
