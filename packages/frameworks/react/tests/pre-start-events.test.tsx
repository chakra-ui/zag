import { afterEach, describe, expect, test } from "vitest"
import { act, render } from "@testing-library/react"
import { createMachine } from "@zag-js/core"
import { StrictMode, useRef, type ReactNode } from "react"
import { useMachine } from "../src"

const machine = createMachine<any>({
  initialState() {
    return "idle"
  },
  states: {
    idle: {
      on: {
        FOCUS: { target: "focused", actions: ["log"] },
      },
    },
    focused: {
      on: {
        TYPE: { actions: ["log"] },
      },
    },
  },
  implementations: {
    actions: {
      log({ event }) {
        log.push(event.type)
      },
    },
  },
})

let service: any
let log: string[] = []

function Input({ autoFocus }: { autoFocus?: boolean }) {
  service = useMachine(machine)
  const sentRef = useRef(false)
  return (
    <input
      autoFocus={autoFocus}
      ref={(el) => {
        // Sent during commit, before the machine starts
        if (!el || autoFocus || sentRef.current) return
        sentRef.current = true
        service.send({ type: "FOCUS" })
        service.send({ type: "TYPE" })
      }}
      onFocus={() => service.send({ type: "FOCUS" })}
      onKeyDown={() => service.send({ type: "TYPE" })}
    />
  )
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

async function renderInput(node: ReactNode) {
  const utils = render(node)
  await flushMicrotasks()
  return utils
}

afterEach(() => {
  service = undefined
  log = []
})

describe("events sent before the machine starts", () => {
  test("handles the focus from autoFocus", async () => {
    await renderInput(<Input autoFocus />)
    expect(service.state.get()).toBe("focused")
    expect(log).toEqual(["FOCUS"])
  })

  test("handles the focus from autoFocus in strict mode", async () => {
    await renderInput(
      <StrictMode>
        <Input autoFocus />
      </StrictMode>,
    )
    expect(service.state.get()).toBe("focused")
  })

  test("handles events sent from a ref callback, in order", async () => {
    await renderInput(<Input />)
    expect(service.state.get()).toBe("focused")
    expect(log).toEqual(["FOCUS", "TYPE"])
  })

  test("drops events sent after unmount", async () => {
    const { unmount } = await renderInput(<Input autoFocus />)
    const unmounted = service
    unmount()
    await flushMicrotasks()

    unmounted.send({ type: "TYPE" })
    await flushMicrotasks()
    expect(log).toEqual(["FOCUS"])
  })
})
