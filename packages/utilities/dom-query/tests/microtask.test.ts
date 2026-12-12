import { expect, test, vi } from "vitest"
import { Microtask } from "../src/timeout"

const flush = () => new Promise<void>((resolve) => queueMicrotask(resolve))

test("requests before it runs share one call, with the latest function", async () => {
  const microtask = Microtask.create()
  const first = vi.fn()
  const second = vi.fn()

  microtask.request(first)
  microtask.request(second)
  expect(microtask.isActive()).toBe(true)
  await flush()

  expect(first).not.toHaveBeenCalled()
  expect(second).toHaveBeenCalledTimes(1)
  expect(microtask.isActive()).toBe(false)
})

test("cancel drops the pending call", async () => {
  const microtask = Microtask.create()
  const fn = vi.fn()

  microtask.request(fn)
  microtask.cancel()
  await flush()

  expect(fn).not.toHaveBeenCalled()
})

test("a request after the call runs queues another", async () => {
  const microtask = Microtask.create()
  const fn = vi.fn()

  microtask.request(fn)
  await flush()
  microtask.request(fn)
  await flush()

  expect(fn).toHaveBeenCalledTimes(2)
})
