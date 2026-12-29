import type { ImageCropperModel } from "@zag-js/testing/playwright"
import type { Page } from "../../_test"

const quadrantImage = `
  <svg xmlns="http://www.w3.org/2000/svg" width="1000" height="600">
    <path fill="#e11d48" d="M0 0h500v300H0z"/>
    <path fill="#16a34a" d="M500 0h500v300H500z"/>
    <path fill="#2563eb" d="M0 300h500v300H0z"/>
    <path fill="#ca8a04" d="M500 300h500v300H500z"/>
  </svg>
`

export async function loadQuadrantImage({ page, I }: { page: Page; I: ImageCropperModel }) {
  await page.route("https://images.unsplash.com/**", (route) =>
    route.fulfill({
      contentType: "image/svg+xml",
      headers: { "access-control-allow-origin": "*" },
      body: quadrantImage,
    }),
  )
  await page.reload()
  await I.seeImageIsReady()
}
