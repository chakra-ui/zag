// @vitest-environment jsdom

import { getPlacement } from "@zag-js/popper"
import { installDomShims } from "@zag-js/testing/dom"
import { startMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test, vi } from "vitest"
import { connect } from "../src/tour.connect"
import { machine } from "../src/tour.machine"
import type { StepDetails } from "../src/tour.types"

vi.mock("@zag-js/popper", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@zag-js/popper")>()),
  getPlacement: vi.fn(() => () => {}),
}))

installDomShims()

afterEach(() => vi.mocked(getPlacement).mockClear())

async function startAt(step: StepDetails) {
  const target = document.body.appendChild(document.createElement("button"))
  const { api, act } = startMachine({
    machine,
    connect,
    props: { id: "tour", steps: [{ ...step, target: () => target }] },
  })
  await act(() => api().start())
  await vi.waitFor(() => expect(getPlacement).toHaveBeenCalled())
  return vi.mocked(getPlacement).mock.lastCall![2]!
}

test("a tooltip step passes its positioning to the positioning engine", async () => {
  const options = await startAt({
    id: "zoom",
    title: "Zoom",
    description: "",
    placement: "top",
    positioning: { offset: { mainAxis: 16 }, overflowPadding: 16, gutter: 4 },
  })

  expect(options).toMatchObject({ placement: "top", offset: { mainAxis: 16 }, overflowPadding: 16, gutter: 4 })
})

test("a tooltip step keeps the default gap without positioning", async () => {
  const options = await startAt({ id: "zoom", title: "Zoom", description: "" })

  expect(options).toMatchObject({ placement: "bottom", gutter: 10 })
})
