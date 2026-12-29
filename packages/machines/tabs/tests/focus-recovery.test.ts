// @vitest-environment jsdom

import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, expect, test } from "vitest"
import * as tabs from "../src"

let unmount = () => {}
afterEach(() => unmount())

function setup(props: { activationMode: "automatic" | "manual" }) {
  const mounted = mountMachine({
    machine: tabs.machine,
    connect: tabs.connect,
    props: { id: "files", defaultValue: "b", ...props },
    render(bind) {
      const root = document.createElement("div")
      const list = root.appendChild(document.createElement("div"))
      bind(list, (api) => api.getListProps())
      for (const value of ["a", "b", "c", "d"]) {
        const el = list.appendChild(document.createElement("button"))
        bind(el, (api) => api.getTriggerProps({ value }))
      }
      return { root, list }
    },
  })
  unmount = mounted.unmount
  const tab = (value: string) => mounted.list.querySelector<HTMLElement>(`[data-value="${value}"]`)!
  return { ...mounted, tab }
}

test("closing the focused tab focuses the next one", async () => {
  const { act, tab } = setup({ activationMode: "manual" })
  await act(() => tab("c").focus())
  await act(() => tab("c").remove())

  expect(document.activeElement).toBe(tab("d"))
})

test("closing the last tab focuses the previous one", async () => {
  const { act, tab } = setup({ activationMode: "manual" })
  await act(() => tab("d").focus())
  await act(() => tab("d").remove())

  expect(document.activeElement).toBe(tab("c"))
})

test("closing a tab focuses the one the app selected, when focus selects", async () => {
  const { act, api, tab } = setup({ activationMode: "automatic" })
  await act(() => tab("c").focus())
  await act(() => {
    tab("c").remove()
    api().setValue("a")
  })

  expect(document.activeElement).toBe(tab("a"))
  expect(api().value).toBe("a")
})
