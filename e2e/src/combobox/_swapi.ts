import type { Page } from "../../_test"

const people = ["Luke Skywalker", "Leia Organa", "Lando Calrissian", "Han Solo", "C-3PO"]

interface MockSwapiOptions {
  /** Holds filtered requests until it resolves, to see the loading state */
  gate?: Promise<void> | undefined
}

/** Answers the people search the async examples send */
export async function mockSwapiPeople(page: Page, options: MockSwapiOptions = {}) {
  await page.route("https://swapi.py4e.com/api/people/*", async (route) => {
    const search = new URL(route.request().url()).searchParams.get("search")?.toLowerCase() ?? ""
    if (search && options.gate) await options.gate
    const results = people
      .filter((name) => name.toLowerCase().includes(search))
      .map((name, index) => ({ name, url: `https://swapi.py4e.com/api/people/${index + 1}/` }))

    // the page aborts superseded requests while they're held
    await route.fulfill({ json: { count: results.length, next: null, previous: null, results } }).catch(() => {})
  })
}
