import { expect, test, vi } from "vitest"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"
import { connect, machine } from "../src"

test("resets the current page only when a count change puts it out of range", () => {
  const onPageChange = vi.fn()
  const service = new VanillaMachine(machine, { id: "pagination", count: 50, defaultPage: 3, onPageChange })
  const api = () => connect(service.service, normalizeProps)
  service.start()

  try {
    service.updateProps({ count: 21 })
    expect(api().page).toBe(3)
    expect(onPageChange).not.toHaveBeenCalled()

    service.updateProps({ count: 20 })
    expect(api().page).toBe(1)
    expect(onPageChange).toHaveBeenCalledExactlyOnceWith({ page: 1, pageSize: 10 })
  } finally {
    service.stop()
  }
})
