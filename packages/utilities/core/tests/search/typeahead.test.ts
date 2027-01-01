import { afterEach, expect, test, vi } from "vitest"
import { createTypeahead, findByText } from "../../src/search"

const items = ["Apple", "Apricot", "Banana", "Éditer", "Blueberry", "Cherry"]

afterEach(() => {
  vi.useRealTimers()
})

// types keys like a user, moving the highlight to each match
function setup(activeIndex = -1) {
  const typeahead = createTypeahead()
  let active = activeIndex
  const type = (key: string) => {
    const query = typeahead.type(key)
    const item = findByText(items, query, { activeIndex: active, itemToString: (item) => item })
    if (item) active = items.indexOf(item)
    return item
  }
  return { type, typeahead }
}

test("matches the start of an item, ignoring case and accents", () => {
  expect(setup().type("b")).toBe("Banana")
  expect(setup().type("E")).toBe("Éditer")
})

test("keeps the active item while the query still matches it", () => {
  const { type } = setup()
  expect(type("a")).toBe("Apple")
  expect(type("p")).toBe("Apple")
  expect(type("r")).toBe("Apricot")
})

test("cycles through matches when one key is repeated", () => {
  const { type } = setup()
  expect(type("b")).toBe("Banana")
  expect(type("b")).toBe("Blueberry")
  expect(type("b")).toBe("Banana")
})

test("a repeated key first tries the whole query", () => {
  const words = ["Alpha", "Aardvark", "Apple"]
  expect(findByText(words, "aa", { activeIndex: 0, itemToString: (word) => word })).toBe("Aardvark")
})

test("starts after the active item and wraps", () => {
  expect(setup(5).type("a")).toBe("Apple")
  expect(setup(0).type("a")).toBe("Apricot")
})

test("skips disabled items", () => {
  const item = findByText(items, "a", {
    activeIndex: -1,
    itemToString: (item) => item,
    isItemDisabled: (item) => item === "Apple",
  })
  expect(item).toBe("Apricot")
})

test("ignores a space that doesn't continue a word", () => {
  const typeahead = createTypeahead()
  expect(typeahead.type(" ")).toBe("")
  expect(typeahead.type("a")).toBe("a")
  expect(typeahead.type(" ")).toBe("a ")
})

test("forgets the typed keys after the timeout", () => {
  vi.useFakeTimers()
  const typeahead = createTypeahead({ timeout: 10 })
  typeahead.type("a")
  expect(typeahead.typing()).toBe(true)
  vi.advanceTimersByTime(20)
  expect(typeahead.typing()).toBe(false)
})

test("reset cancels the timer and forgets the keys", () => {
  vi.useFakeTimers()
  const typeahead = createTypeahead({ timeout: 10 })
  typeahead.type("a")
  typeahead.reset()
  expect(typeahead.typing()).toBe(false)
  expect(vi.getTimerCount()).toBe(0)
})

test("a key clears the last timer in the window it came from", () => {
  const first = { setTimeout: vi.fn(() => 1), clearTimeout: vi.fn() }
  const second = { setTimeout: vi.fn(() => 2), clearTimeout: vi.fn() }
  const typeahead = createTypeahead()
  typeahead.type("c", first)
  typeahead.type("o", second)
  expect(first.clearTimeout).toHaveBeenLastCalledWith(1)
  expect(second.clearTimeout).not.toHaveBeenCalled()
})
