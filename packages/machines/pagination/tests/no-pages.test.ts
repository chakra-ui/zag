import { createNormalizer } from "@zag-js/types"
import { describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "@zag-js/vanilla"
import * as pagination from "../src"

const normalizeProps = createNormalizer((props) => props) as any

function setup(props: Partial<pagination.Props>) {
  const onPageChange = vi.fn()
  const service = new VanillaMachine(pagination.machine, { id: "pagination", onPageChange, ...props })
  service.start()
  return { api: () => pagination.connect(service.service, normalizeProps), onPageChange }
}

describe("@zag-js/pagination without pages", () => {
  test("has no next page", () => {
    const { api } = setup({ count: 0 })
    expect(api().totalPages).toBe(0)
    expect(api().nextPage).toBeNull()
    expect(api().previousPage).toBeNull()
  })

  test("goToLastPage stays on page 1", async () => {
    const { api, onPageChange } = setup({ count: 0 })
    api().goToLastPage()
    await Promise.resolve()
    expect(api().page).toBe(1)
    expect(onPageChange).not.toHaveBeenCalled()
  })

  test("goToLastPage still goes to the last page", async () => {
    const { api } = setup({ count: 45 })
    expect(api().nextPage).toBe(2)
    api().goToLastPage()
    await Promise.resolve()
    expect(api().page).toBe(5)
    expect(api().nextPage).toBeNull()
  })
})
