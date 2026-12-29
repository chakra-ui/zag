// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { expect, test } from "vitest"
import * as angleSlider from "../src"

function setup(props: Partial<angleSlider.Props> = {}) {
  return mountMachine({
    machine: angleSlider.machine,
    connect: angleSlider.connect,
    props: { id: "angle", ...props },
    render(bind) {
      const root = document.createElement("div")
      const thumb = document.createElement("div")
      bind(root, (api) => api.getRootProps())
      bind(thumb, (api) => api.getThumbProps())
      root.append(thumb)
      return { root, thumb }
    },
  })
}

test("setValue snaps to the step", async () => {
  const { api, act } = setup({ step: 45 })
  await act(() => api().setValue(100))
  expect(api().value).toBe(90)
})

test("setValue reaches the last fractional step", async () => {
  const { api, act } = setup({ step: 0.01 })
  await act(() => api().setValue(359.99))
  expect(api().value).toBe(359.99)
})

test("setValue wraps past a full turn", async () => {
  const { api, act } = setup()
  await act(() => api().setValue(370))
  expect(api().value).toBe(10)
})

test("setValue wraps below 0", async () => {
  const { api, act } = setup()
  await act(() => api().setValue(-90))
  expect(api().value).toBe(270)
})

test("defaultValue snaps to the step", () => {
  const { api } = setup({ step: 45, defaultValue: 359 })
  expect(api().value).toBe(0)
})

test("a controlled value snaps to the step", () => {
  const { api } = setup({ step: 45, value: 100 })
  expect(api().value).toBe(90)
})

test("a controlled value of 0 stays controlled", async () => {
  const { api, act } = setup({ value: 0 })
  await act(() => api().setValue(90))
  expect(api().value).toBe(0)
})
