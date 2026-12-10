// @vitest-environment jsdom

import { startMachine } from "@zag-js/testing/machine"
import { describe, expect, test, vi } from "vitest"
import { connect } from "../src/pagination.connect"
import { machine } from "../src/pagination.machine"
import type { PaginationProps } from "../src/pagination.types"

function setup(props: Partial<PaginationProps> = {}) {
  return startMachine({ machine, connect, props: { id: "pagination", ...props } })
}

function click(props: any, init: MouseEventInit = {}) {
  const event = new MouseEvent("click", { cancelable: true, ...init })
  const element = document.createElement(props.href ? "a" : "button")
  if (props.href) element.setAttribute("href", props.href)
  Object.defineProperty(event, "currentTarget", { value: element })
  props.onclick(event)
  return event
}

describe("@zag-js/pagination", () => {
  test("setPage clamps to the last page", async () => {
    const { api, act } = setup({ count: 100 })
    await act(() => api().setPage(999))
    expect(api().page).toBe(10)
  })

  test("setPage clamps to the first page", async () => {
    const { api, act } = setup({ count: 100, defaultPage: 5 })
    await act(() => api().setPage(-3))
    expect(api().page).toBe(1)
  })

  test("an out-of-range default page is clamped", () => {
    const { api } = setup({ count: 100, defaultPage: 30 })
    expect(api().page).toBe(10)
  })

  test("a smaller count clamps the page", async () => {
    const onPageChange = vi.fn()
    const { api, setProps } = setup({ count: 250, defaultPage: 10, onPageChange })
    await setProps({ count: 20 })
    expect(api().page).toBe(2)
    expect(onPageChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2, reason: undefined }))
  })

  test("a page size that leaves the page out of range resets to page 1", async () => {
    const onPageChange = vi.fn()
    const { api, act } = setup({ count: 100, defaultPage: 8, onPageChange })
    await act(() => api().setPageSize(50))
    expect(api().page).toBe(1)
    expect(onPageChange).toHaveBeenLastCalledWith(expect.objectContaining({ page: 1, reason: "page-size-change" }))
  })

  test("an empty list has one page", async () => {
    const { api, act } = setup({ count: 0 })
    expect(api().totalPages).toBe(1)
    expect(api().nextPage).toBe(null)
    await act(() => api().goToLastPage())
    expect(api().page).toBe(1)
  })

  test("triggers at the ends stay focusable", () => {
    const { api } = setup({ count: 100 })
    const prev = api().getPreviousTriggerProps() as any
    expect(prev.disabled).toBeUndefined()
    expect(prev["aria-disabled"]).toBe(true)
  })

  test("pressing a trigger at the end does nothing", async () => {
    const onPageChange = vi.fn()
    const { api, act } = setup({ count: 100, onPageChange })
    await act(() => click(api().getPreviousTriggerProps()))
    expect(onPageChange).not.toHaveBeenCalled()
  })

  test("disabled ignores presses but not the API", async () => {
    const { api, act } = setup({ count: 100, disabled: true })
    await act(() => click(api().getItemProps({ type: "page", value: 3 })))
    expect(api().page).toBe(1)
    await act(() => api().setPage(3))
    expect(api().page).toBe(3)
  })

  test("a middle-clicked link doesn't change the page", async () => {
    const { api, act } = setup({ count: 100, type: "link", getPageUrl: ({ page }) => `/page/${page}` })
    await act(() => click(api().getItemProps({ type: "page", value: 3 }), { button: 1 }))
    expect(api().page).toBe(1)
    await act(() => click(api().getItemProps({ type: "page", value: 3 })))
    expect(api().page).toBe(3)
  })

  test("ellipsis is hidden from screen readers", () => {
    const { api } = setup({ count: 100 })
    expect((api().getEllipsisProps({ index: 1 }) as any)["aria-hidden"]).toBe(true)
  })
})
