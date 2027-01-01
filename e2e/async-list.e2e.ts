import { expect, type Page } from "@playwright/test"
import { test } from "./_test"

const products = [
  { id: 1, title: "Lamp", price: 20 },
  { id: 2, title: "Sofa", price: 90 },
  { id: 3, title: "Apple", price: 1 },
  { id: 4, title: "Chair", price: 40 },
]

const PAGE_SIZE = 3

// Requests wait between `hold` and `release`, to act while the list loads
async function mockProducts(page: Page) {
  let held: Promise<void> | undefined
  let release = () => {}
  let failing = false
  const orders: (string | null)[] = []

  await page.route("https://dummyjson.com/products?*", async (route) => {
    const params = new URL(route.request().url()).searchParams
    const order = params.get("order")
    const skip = Number(params.get("skip"))
    orders.push(order)
    await held
    const sorted = order
      ? products.slice().sort((a, b) => (order === "desc" ? b.price - a.price : a.price - b.price))
      : products
    const json = { products: sorted.slice(skip, skip + PAGE_SIZE), skip, total: products.length }
    // Fulfilling an aborted request throws
    await route.fulfill(failing ? { status: 500 } : { json }).catch(() => {})
  })

  return {
    orders,
    hold() {
      held = new Promise((resolve) => {
        release = resolve
      })
    },
    release: () => release(),
    fail() {
      failing = true
    },
  }
}

const sortByPrice = (page: Page) => page.getByRole("button", { name: "Price" }).click()
const loadMore = (page: Page) => page.getByRole("button", { name: "Load more" }).click()

const seeTitles = (page: Page, titles: string[]) => expect(page.locator("tbody tr td:first-child")).toHaveText(titles)

const seeLoading = (page: Page) => expect(page.getByRole("status")).toBeVisible()
const dontSeeLoading = (page: Page) => expect(page.getByRole("status")).toBeHidden()

const seePriceSort = (page: Page, direction: string) =>
  expect(page.getByRole("columnheader", { name: "Price" })).toHaveAttribute("aria-sort", direction)

let api: Awaited<ReturnType<typeof mockProducts>>

test.describe("async-list / server sorting", () => {
  test.beforeEach(async ({ page }) => {
    api = await mockProducts(page)
    await page.goto("/async-list/server-sorting")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    api.hold()
  })

  test("the last sort wins while loading", async ({ page }) => {
    await sortByPrice(page)
    await seePriceSort(page, "ascending")
    await seeLoading(page)
    await sortByPrice(page)
    await seePriceSort(page, "descending")
    api.release()
    await seeTitles(page, ["Sofa", "Chair", "Lamp"])
    await dontSeeLoading(page)
    expect(api.orders.slice(-2)).toEqual(["asc", "desc"])
  })

  test("sorting during load more starts from the first page", async ({ page }) => {
    await loadMore(page)
    await seeLoading(page)
    await sortByPrice(page)
    api.release()
    await seeTitles(page, ["Apple", "Lamp", "Chair"])
    await dontSeeLoading(page)
  })

  test("a failed sort goes back to the previous one", async ({ page }) => {
    await sortByPrice(page)
    await seePriceSort(page, "ascending")
    api.fail()
    api.release()
    await expect(page.locator("main").getByRole("alert")).toHaveText("Request failed (500)")
    await seePriceSort(page, "none")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    await expect(page.getByRole("button", { name: "Load more" })).toBeEnabled()
  })

  test("aborting a sort goes back to the previous one", async ({ page }) => {
    await sortByPrice(page)
    await seePriceSort(page, "ascending")
    await page.getByRole("button", { name: "Abort" }).click()
    await dontSeeLoading(page)
    await seePriceSort(page, "none")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    await expect(page.getByRole("button", { name: "Load more" })).toBeEnabled()
  })
})

test.describe("async-list / sorting", () => {
  test.beforeEach(async ({ page }) => {
    api = await mockProducts(page)
  })

  test("sorting during the first load applies once the rows arrive", async ({ page }) => {
    api.hold()
    await page.goto("/async-list/sorting")
    await seeLoading(page)
    await sortByPrice(page)
    await seePriceSort(page, "ascending")
    await sortByPrice(page)
    await seePriceSort(page, "descending")
    api.release()
    await seeTitles(page, ["Sofa", "Lamp", "Apple"])
    await dontSeeLoading(page)
  })

  test("sorting during load more includes the new rows", async ({ page }) => {
    await page.goto("/async-list/sorting")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    api.hold()
    await loadMore(page)
    await seeLoading(page)
    await sortByPrice(page)
    api.release()
    await seeTitles(page, ["Apple", "Lamp", "Chair", "Sofa"])
  })

  test("sorting applies to the loaded rows when load more fails", async ({ page }) => {
    await page.goto("/async-list/sorting")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    api.hold()
    await loadMore(page)
    await seeLoading(page)
    await sortByPrice(page)
    api.fail()
    api.release()
    await seeTitles(page, ["Apple", "Lamp", "Sofa"])
    await expect(page.locator("main").getByRole("alert")).toHaveText("Request failed (500)")
  })

  test("sorting applies to the loaded rows when load more is aborted", async ({ page }) => {
    await page.goto("/async-list/sorting")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    api.hold()
    await loadMore(page)
    await seeLoading(page)
    await sortByPrice(page)
    await page.getByRole("button", { name: "Abort" }).click()
    await seeTitles(page, ["Apple", "Lamp", "Sofa"])
    await dontSeeLoading(page)
  })

  test("sorting during the first load keeps the next page", async ({ page }) => {
    api.hold()
    await page.goto("/async-list/sorting")
    await seeLoading(page)
    await sortByPrice(page)
    api.release()
    await seeTitles(page, ["Apple", "Lamp", "Sofa"])
    await loadMore(page)
    await seeTitles(page, ["Apple", "Lamp", "Chair", "Sofa"])
    await seePriceSort(page, "ascending")
  })

  test("reload keeps the rows sorted", async ({ page }) => {
    await page.goto("/async-list/sorting")
    await seeTitles(page, ["Lamp", "Sofa", "Apple"])
    await sortByPrice(page)
    await seeTitles(page, ["Apple", "Lamp", "Sofa"])
    api.hold()
    await page.getByRole("button", { name: "Reload" }).click()
    await seeTitles(page, [])
    api.release()
    await seeTitles(page, ["Apple", "Lamp", "Sofa"])
    await seePriceSort(page, "ascending")
  })
})
