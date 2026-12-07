// @vitest-environment jsdom

import { createNormalizer } from "@zag-js/types"
import { afterEach, describe, expect, test, vi } from "vitest"
import { VanillaMachine } from "../../../frameworks/vanilla/src"
import { connect } from "../src/tour.connect"
import { machine } from "../src/tour.machine"
import type { StepDetails, TourProps } from "../src/tour.types"

const normalizeProps = createNormalizer((props) => props) as any

const steps: StepDetails[] = [
  { id: "welcome", type: "dialog", title: "Welcome", description: "" },
  { id: "filters", type: "dialog", title: "Filters", description: "" },
  { id: "done", type: "dialog", title: "Done", description: "" },
]

const stepsWithWait: StepDetails[] = [
  { id: "welcome", type: "dialog", title: "Welcome", description: "" },
  { id: "wait-for-card", type: "wait", title: "", description: "" },
  { id: "done", type: "dialog", title: "Done", description: "" },
]

let current: VanillaMachine<any> | undefined

function setup(props: Partial<TourProps> = {}) {
  const service = new VanillaMachine(machine, { id: "tour", steps, ...props })
  service.start()
  current = service
  const api = () => connect(service.service, normalizeProps)
  return { api }
}

/** Runs an api call and waits for the machine to handle it */
async function act<T>(fn: () => T): Promise<T> {
  const result = fn()
  await new Promise((resolve) => setTimeout(resolve, 0))
  return result
}

afterEach(() => {
  current?.stop()
  current = undefined
})

describe("@zag-js/tour api", () => {
  test("start(id) while open jumps to the step", async () => {
    const { api } = setup()
    await act(() => api().start())
    expect(api().step?.id).toBe("welcome")

    await act(() => api().start("done"))
    expect(api().open).toBe(true)
    expect(api().step?.id).toBe("done")
  })

  test("start() while open stays on the current step", async () => {
    const { api } = setup()
    await act(() => api().start("filters"))
    await act(() => api().start())
    expect(api().step?.id).toBe("filters")
  })

  test("setStep(id) while closed starts the tour at the step", async () => {
    const onStatusChange = vi.fn()
    const { api } = setup({ onStatusChange })
    await act(() => api().setStep("filters"))
    expect(api().open).toBe(true)
    expect(api().step?.id).toBe("filters")
    expect(onStatusChange).toHaveBeenCalledWith({ status: "started", stepId: "filters", stepIndex: 1 })
  })

  test("next() on the last step doesn't wrap to the first", async () => {
    const { api } = setup()
    await act(() => api().start("done"))
    await act(() => api().next())
    expect(api().step?.id).toBe("done")
  })

  test("previous() on the first step doesn't wrap to the last", async () => {
    const { api } = setup()
    await act(() => api().start())
    await act(() => api().previous())
    expect(api().step?.id).toBe("welcome")
  })
})

describe("@zag-js/tour callbacks", () => {
  test("onStepChange leaves wait steps out of progress", async () => {
    const onStepChange = vi.fn()
    const { api } = setup({ steps: stepsWithWait, onStepChange })

    await act(() => api().start())
    expect(onStepChange).toHaveBeenLastCalledWith({
      stepId: "welcome",
      stepIndex: 0,
      totalSteps: 3,
      complete: false,
      progress: 0.5,
    })

    await act(() => api().setStep("done"))
    expect(onStepChange).toHaveBeenLastCalledWith({
      stepId: "done",
      stepIndex: 2,
      totalSteps: 3,
      complete: true,
      progress: 1,
    })
  })

  test("dismissing on the last step reports only dismissed", async () => {
    const onStatusChange = vi.fn()
    const { api } = setup({ onStatusChange })
    await act(() => api().start("done"))
    onStatusChange.mockClear()

    const closeProps = api().getCloseTriggerProps() as { onClick: VoidFunction }
    await act(() => closeProps.onClick())
    expect(api().open).toBe(false)
    expect(onStatusChange).toHaveBeenCalledTimes(1)
    expect(onStatusChange).toHaveBeenCalledWith({ status: "dismissed", stepId: "done", stepIndex: 2 })
  })
})
