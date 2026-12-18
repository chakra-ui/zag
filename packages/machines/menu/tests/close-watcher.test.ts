// @vitest-environment jsdom

import { installDomShims } from "@zag-js/testing/dom"
import { mountMachine } from "@zag-js/testing/machine"
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { installCloseWatcherFake } from "../../../utilities/dom-query/tests/dismissable/close-watcher-fake"
import * as menu from "../src"

let browser: ReturnType<typeof installCloseWatcherFake>

// positioning needs ResizeObserver
installDomShims()

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Mozilla/5.0 (Linux; Android 14) Chrome/131")
  browser = installCloseWatcherFake(window)
})

afterEach(() => {
  browser.restore()
  vi.restoreAllMocks()
  vi.useRealTimers()
})

type MenuApi = ReturnType<typeof menu.connect>

function mountMenu(id: string, props: Partial<menu.Props>, getSubmenu?: () => MenuApi | undefined) {
  return mountMachine({
    machine: menu.machine,
    connect: (service, normalize) => menu.connect(service, normalize),
    props: { id, ...props },
    render(bind) {
      const root = document.createElement("div")
      const trigger = root.appendChild(document.createElement("button"))
      bind(trigger, (api) => api.getTriggerProps())
      const positioner = root.appendChild(document.createElement("div"))
      bind(positioner, (api) => api.getPositionerProps())
      const content = positioner.appendChild(document.createElement("div"))
      bind(content, (api) => api.getContentProps())
      if (getSubmenu) {
        // the submenu's trigger sits in this menu, so its layer nests here
        const triggerItem = content.appendChild(document.createElement("div"))
        bind(triggerItem, (api) => {
          const submenu = getSubmenu()
          return submenu ? api.getTriggerItemProps(submenu) : {}
        })
      }
      return { root }
    },
  })
}

function setup(props: Partial<menu.Props> = {}) {
  const onRootOpenChange = vi.fn()
  const onSubOpenChange = vi.fn()

  let sub: ReturnType<typeof mountMenu> | undefined
  const root = mountMenu("file", { onOpenChange: onRootOpenChange, ...props }, () => sub?.api())
  sub = mountMenu("share", { onOpenChange: onSubOpenChange })
  const submenu = sub
  root.api().setChild(submenu.service.service)
  submenu.api().setParent(root.service.service)

  async function openRoot() {
    await root.act(() => root.api().setOpen(true))
    // the layer registers once its content mounts
    vi.advanceTimersToNextFrame()
    onRootOpenChange.mockClear()
  }

  async function openBoth() {
    await openRoot()
    await submenu.act(() => submenu.api().setOpen(true))
    vi.advanceTimersToNextFrame()
    onSubOpenChange.mockClear()
  }

  return { root, sub: submenu, onRootOpenChange, onSubOpenChange, openRoot, openBoth }
}

describe("@zag-js/menu close watcher", () => {
  test("Android's Back closes the submenu first, then the menu", async () => {
    const { root, sub, onRootOpenChange, onSubOpenChange, openBoth } = setup()
    await openBoth()
    expect(sub.api().open).toBe(true)
    // one watcher for both, so one Back can't close them together
    expect(browser.watchers()).toHaveLength(1)

    await sub.act(() => browser.back())
    expect(sub.api().open).toBe(false)
    expect(onSubOpenChange).toHaveBeenCalledWith(expect.objectContaining({ open: false, reason: "close-watcher" }))
    expect(root.api().open).toBe(true)

    await root.act(() => browser.back())
    expect(root.api().open).toBe(false)
    expect(onRootOpenChange).toHaveBeenCalledWith(expect.objectContaining({ open: false, reason: "close-watcher" }))
  })

  test("a menu that's never dismissable leaves Back to the page", async () => {
    const { root, openRoot } = setup({ dismissable: false })
    await openRoot()

    expect(await root.act(() => browser.back())).toBe(false)
    expect(root.api().open).toBe(true)
  })
})
