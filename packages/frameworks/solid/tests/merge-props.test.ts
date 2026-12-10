import { describe, expect, it, vi } from "vitest"
import { createRoot, createSignal, flush, merge, omit } from "solid-js"
import { mergeProps } from "../src"

describe("mergeProps", () => {
  it("handles one argument", () =>
    createRoot((dispose) => {
      const onClick = () => {}
      const className = "primary"
      const id = "test_id"

      const props = mergeProps({ onClick, className, id })

      expect(props.onClick).toBe(onClick)
      expect(props.className).toBe(className)
      expect(props.id).toBe(id)

      dispose()
    }))

  it("combines handlers", async () => {
    createRoot(async (dispose) => {
      let count = 0

      const mockFn = vi.fn(() => {
        count++
      })

      const props = mergeProps({ onClick: mockFn }, { onClick: mockFn }, { onClick: mockFn })

      props.onClick()
      expect(mockFn).toBeCalledTimes(3)
      expect(count).toBe(3)

      dispose()
    })
  })

  it("combines css classes", async () => {
    createRoot(async (dispose) => {
      const className1 = "primary"
      const className2 = "hover"
      const className3 = "focus"

      const props = mergeProps({ class: className1 }, { class: className2 }, { class: className3 })
      expect(props.class).toBe("primary hover focus")

      dispose()
    })
  })

  it("combines data-ownedby tokens", () => {
    createRoot((dispose) => {
      const props = mergeProps({ "data-ownedby": "toggle-group tooltip" }, { "data-ownedby": "tooltip popover" })

      expect(props["data-ownedby"]).toBe("toggle-group tooltip popover")

      dispose()
    })
  })

  it("combines styles", () =>
    createRoot((dispose) => {
      const stringStyles = `
        margin: 24px;
        padding: 2;
        background-image: url("http://example.com/image.png");
        border: 1px solid #123456;
        --x: 123;
      `

      const objStyles = {
        margin: "10px",
        "font-size": "2rem",
      }

      const props = mergeProps({ style: stringStyles }, { style: objStyles })

      expect(props.style).toMatchInlineSnapshot(`
        {
          "--x": "123",
          "background-image": "url("http://example.com/image.png")",
          "border": "1px solid #123456",
          "font-size": "2rem",
          "margin": "10px",
          "padding": "2",
        }
      `)

      dispose()
    }))

  it("accepts function sources", () => {
    const [signal, setSignal] = createSignal<any>({
      class: "primary",
      style: {
        margin: "10px",
      },
    })

    const props = mergeProps(
      signal,
      { class: "secondary" },
      {
        style: { padding: "10px" },
      },
    )

    expect(props.class).toBe("primary secondary")
    expect(props.style).toEqual({ margin: "10px", padding: "10px" })

    setSignal({ class: "tertiary", foo: "bar" })
    flush()

    expect(props.class).toBe("tertiary secondary")
    expect(props.style).toEqual({ padding: "10px" })
  })

  it("last value overwrites the event-listeners", async () => {
    createRoot(async (dispose) => {
      const mockFn = vi.fn()
      const message1 = "click1"
      const message2 = "click2"

      const props = mergeProps(
        { onEvent: () => mockFn(message1) },
        { onEvent: () => mockFn(message2) },
        { onEvent: "overwrites" },
      )

      expect(props.onEvent).toBe("overwrites")

      dispose()
    })
  })

  it("works with Solid's merge", () => {
    const cb1 = vi.fn()
    const cb2 = vi.fn()
    const combined = mergeProps({ onClick: cb1 }, { onClick: cb2 })
    const merged = merge(combined)

    merged.onClick("foo")

    expect(cb1).toHaveBeenCalledTimes(1)
    expect(cb1).toBeCalledWith("foo")
    expect(cb2).toHaveBeenCalledTimes(1)
    expect(cb2).toBeCalledWith("foo")
  })

  it("merges function source with override object", () => {
    const [value, setValue] = createSignal("initial")

    const baseProps = () => ({
      id: "base",
      value: value(),
      class: "base-class",
      onClick: vi.fn(),
    })

    const overrideProps = {
      class: "override-class",
      disabled: true,
    }

    const merged = mergeProps(baseProps, overrideProps)

    // Initial state
    expect(merged.id).toBe("base")
    expect(merged.value).toBe("initial")
    expect(merged.class).toBe("base-class override-class")
    expect(merged.disabled).toBe(true)
    expect(typeof merged.onClick).toBe("function")

    // Update signal and check reactivity
    setValue("updated")
    flush()
    expect(merged.value).toBe("updated")
    expect(merged.class).toBe("base-class override-class")
  })

  it("picks up keys a source adds or drops after creation", () => {
    const [submenu, setSubmenu] = createSignal(false)
    const props = mergeProps(() => (submenu() ? { "data-trigger-item": "" } : { "data-trigger": "" }), { id: "x" })

    expect(Object.keys(props)).toEqual(["data-trigger", "id"])

    setSubmenu(true)
    flush()
    expect(Object.keys(props)).toEqual(["data-trigger-item", "id"])
    expect("data-trigger" in props).toBe(false)
    expect({ ...props }).toEqual({ "data-trigger-item": "", id: "x" })
  })

  it("stays dynamic through Solid's merge and omit", () => {
    const [extra, setExtra] = createSignal(false)
    const props = mergeProps(() => (extra() ? { "aria-label": "menu" } : {}), { id: "x" })
    const merged = merge(props, { class: "a" })
    const rest = omit(merged, "class")

    setExtra(true)
    flush()
    expect(merged["aria-label"]).toBe("menu")
    expect(Object.keys(rest)).toContain("aria-label")
    expect(merged.class).toBe("a")
    expect("class" in rest).toBe(false)
  })

  it("finds a key in a later static source without calling earlier function sources", () =>
    createRoot((dispose) => {
      const source = vi.fn(() => ({ id: "machine" }))
      const props = mergeProps(source, { children: "child" })

      expect("children" in props).toBe(true)
      expect(source).not.toHaveBeenCalled()

      dispose()
    }))
})

// Redefines a getter the way Solid DevTools observes plain props objects
function wrapGetter(props: object, key: string) {
  Object.defineProperty(props, key, { get: () => "wrapped", enumerable: true })
}

describe("mergeProps redefinition", () => {
  it("ignores Object.defineProperty on a merged key, like an assignment", () => {
    const props: any = mergeProps({ "data-scope": "menu" }, { id: "x" })

    expect(() => wrapGetter(props, "data-scope")).not.toThrow()
    expect(props["data-scope"]).toBe("menu")
  })

  it("still describes a key after a defineProperty attempt", () => {
    const props: any = mergeProps({ "data-scope": "menu" })

    wrapGetter(props, "data-scope")
    const desc = Object.getOwnPropertyDescriptor(props, "data-scope")

    expect(desc?.configurable).toBe(true)
    expect(desc?.enumerable).toBe(true)
    expect(desc?.get?.()).toBe("menu")
  })

  it("doesn't add a key through Object.defineProperty", () => {
    const props: any = mergeProps({ id: "x" })

    Object.defineProperty(props, "title", { value: "t", enumerable: true, configurable: true })

    expect("title" in props).toBe(false)
    expect(props.title).toBeUndefined()
    expect(Object.keys(props)).toEqual(["id"])
  })

  it("rejects a non-configurable definition without changing the props", () => {
    const props: any = mergeProps({ id: "x" })

    expect(() => Object.defineProperty(props, "id", { value: "y", configurable: false })).toThrow(TypeError)
    expect(Reflect.defineProperty(props, "id", { value: "y", configurable: false })).toBe(false)
    expect(props.id).toBe("x")
    expect(Object.getOwnPropertyDescriptor(props, "id")?.configurable).toBe(true)
  })

  it("stays reactive after a defineProperty attempt", () => {
    const [state, setState] = createSignal<any>({ id: "a", class: "one" })
    const props: any = mergeProps(state, { class: "base" })

    wrapGetter(props, "id")
    wrapGetter(props, "class")
    setState({ id: "b", class: "two" })
    flush()

    expect(props.id).toBe("b")
    expect(props.class).toBe("two base")
  })

  it("works with Solid's merge and omit after a defineProperty attempt", () => {
    const props: any = mergeProps({ "data-scope": "menu", id: "a" }, { class: "x" })

    wrapGetter(props, "id")
    const merged = merge(props, { title: "t" })
    const rest = omit(merged, "id")

    expect(merged.id).toBe("a")
    expect(rest["data-scope"]).toBe("menu")
    expect(rest.class).toBe("x")
    expect(rest.title).toBe("t")
    expect("id" in rest).toBe(false)
  })

  it("refuses to be frozen and stays usable", () => {
    const props: any = mergeProps({ id: "a" }, { class: "x" })

    expect(() => Object.freeze(props)).toThrow(TypeError)
    expect(Object.isExtensible(props)).toBe(true)
    expect(Object.keys(props)).toEqual(["id", "class"])
    expect({ ...props }).toEqual({ id: "a", class: "x" })
  })

  it("refuses Object.preventExtensions and keeps picking up new keys", () => {
    const [extra, setExtra] = createSignal(false)
    const props: any = mergeProps(() => (extra() ? { "aria-label": "menu" } : {}), { id: "x" })

    expect(() => Object.preventExtensions(props)).toThrow(TypeError)
    expect(Reflect.preventExtensions(props)).toBe(false)
    setExtra(true)
    flush()

    expect(props["aria-label"]).toBe("menu")
    expect(Object.keys(props)).toEqual(["aria-label", "id"])
  })
})
