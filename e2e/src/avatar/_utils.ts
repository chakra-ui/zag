import type { Route } from "@playwright/test"
import type { Page } from "../../_test"

// A 1x1 PNG, so tests never depend on the network
export const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64",
)

/** Serves every avatar image, except ones whose URL contains a `held` part: those never finish loading */
export async function gotoWithImages(page: Page, url: string, held: string[] = []) {
  await page.route("**/randomuser.me/**", (route: Route) => {
    const requested = route.request().url()
    if (held.some((part) => requested.includes(part))) return
    return route.fulfill({ contentType: "image/png", body: PNG })
  })
  // A held image would block the load event
  await page.goto(url, { waitUntil: "domcontentloaded" })
}
