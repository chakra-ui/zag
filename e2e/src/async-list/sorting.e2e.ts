import { test, expect, type Page } from "../../_test"

const products = [
  { id: 1, title: "Apple", category: "food", price: 20, rating: 4, stock: 3 },
  { id: 2, title: "Chair", category: "home", price: 90, rating: 4, stock: 3 },
  { id: 3, title: "Lamp", category: "home", price: 1, rating: 4, stock: 3 },
  { id: 4, title: "Sofa", category: "home", price: 40, rating: 4, stock: 3 },
]

const people = [
  { name: "Yoda", height: "66", mass: "17", birth_year: "896BBY", url: "/people/1" },
  { name: "Leia", height: "150", mass: "49", birth_year: "19BBY", url: "/people/2" },
  { name: "Rey", height: "170", mass: "54", birth_year: "15ABY", url: "/people/3" },
]

const PAGE_SIZE = 3

// Requests wait between `hold` and `release`, to act while the list loads
function createGate() {
  let held: Promise<void> | undefined
  let release = () => {}
  return {
    wait: () => held,
    hold() {
      held = new Promise((resolve) => {
        release = resolve
      })
    },
    release: () => release(),
  }
}

async function mockProducts(page: Page) {
  const gate = createGate()
  let failing = false
  await page.route("https://dummyjson.com/products/search?*", async (route) => {
    const params = new URL(route.request().url()).searchParams
    const key = params.get("sortBy") as "title" | "price"
    const direction = params.get("order") === "desc" ? -1 : 1
    const skip = Number(params.get("skip"))
    await gate.wait()
    const sorted = products.slice().sort((a, b) => (a[key] < b[key] ? -direction : direction))
    const json = { products: sorted.slice(skip, skip + PAGE_SIZE), skip, total: products.length }
    // Fulfilling an aborted request throws
    await route.fulfill(failing ? { status: 500 } : { json }).catch(() => {})
  })
  return {
    ...gate,
    setFailing(value: boolean) {
      failing = value
    },
  }
}

async function mockPeople(page: Page) {
  const gate = createGate()
  await page.route("https://swapi.py4e.com/api/people/", async (route) => {
    await gate.wait()
    await route.fulfill({ json: { results: people, next: null } }).catch(() => {})
  })
  return gate
}

const sortBy = (page: Page, name: string) => page.getByRole("button", { name }).click()

const seeRows = (page: Page, names: string[]) => expect(page.locator("tbody tr td:first-child")).toHaveText(names)

const seeSort = (page: Page, name: string, direction: string) =>
  expect(page.getByRole("columnheader", { name })).toHaveAttribute("aria-sort", direction)

test.describe("async-list / server sorting", () => {
  let api: Awaited<ReturnType<typeof mockProducts>>

  test.beforeEach(async ({ page }) => {
    api = await mockProducts(page)
    await page.goto("/async-list/server-sorting")
    await seeRows(page, ["Apple", "Chair", "Lamp"])
    api.hold()
  })

  test("the last sort wins while loading", async ({ page }) => {
    await sortBy(page, "Price")
    await seeSort(page, "Price", "ascending")
    await sortBy(page, "Price")
    await seeSort(page, "Price", "descending")
    api.release()
    await seeRows(page, ["Chair", "Sofa", "Apple"])
  })

  test("sorting during load more starts from the first page", async ({ page }) => {
    await page.getByRole("button", { name: "Load more" }).click()
    await expect(page.getByRole("button", { name: "Loading…" })).toBeVisible()
    await sortBy(page, "Price")
    api.release()
    await seeRows(page, ["Lamp", "Apple", "Sofa"])
  })

  test("a failed sort goes back to the previous one", async ({ page }) => {
    await sortBy(page, "Price")
    await seeSort(page, "Price", "ascending")
    api.setFailing(true)
    api.release()
    await expect(page.locator("main").getByRole("alert")).toContainText("Couldn’t load products.")

    api.setFailing(false)
    await page.getByRole("button", { name: "Retry" }).click()
    await seeSort(page, "Product", "ascending")
    await seeSort(page, "Price", "none")
    await seeRows(page, ["Apple", "Chair", "Lamp"])
  })
})

test.describe("async-list / sorting", () => {
  test("sorting during the first load applies once the rows arrive", async ({ page }) => {
    const api = await mockPeople(page)
    api.hold()
    await page.goto("/async-list/sorting")
    await sortBy(page, "Name")
    await seeSort(page, "Name", "ascending")
    await sortBy(page, "Name")
    await seeSort(page, "Name", "descending")
    api.release()
    await seeRows(page, ["Yoda", "Rey", "Leia"])
  })
})
