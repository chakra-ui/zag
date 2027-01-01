import { VanillaMachine } from "@zag-js/vanilla"
import { afterEach, describe, expect, test, vi } from "vitest"
import { connect, machine, type Props, type SortDescriptor } from "../src"

interface Item {
  price: number
}

const ascending: SortDescriptor<Item> = { column: "price", direction: "ascending" }
const descending: SortDescriptor<Item> = { column: "price", direction: "descending" }

const toItems = (prices: number[]): Item[] => prices.map((price) => ({ price }))

const sortByPrice: Props<Item, string>["sort"] = ({ items, descriptor }) => ({
  items: items.slice().sort((a, b) => (descriptor.direction === "descending" ? b.price - a.price : a.price - b.price)),
})

let service: VanillaMachine<any> | undefined

afterEach(() => {
  service?.stop()
  service = undefined
})

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function setup(props: Partial<Props<Item, string>> = {}) {
  const requests: PromiseWithResolvers<{ items: Item[]; cursor?: string }>[] = []
  const load = vi.fn((_details: Parameters<Props<Item, string>["load"]>[0]) => {
    const request = Promise.withResolvers<{ items: Item[]; cursor?: string }>()
    requests.push(request)
    return request.promise
  })
  let sort = props.sort
  service = new VanillaMachine(machine, () => ({ load, ...props, sort }))
  service.start()
  const api = () => connect<Item, string>(service!.service as any)
  return {
    api,
    load,
    getPrices: () => api().items.map((item) => item.price),
    removeSort: () => {
      sort = undefined
      service!.updateProps({})
    },
    act: async (fn: VoidFunction) => {
      fn()
      await flush()
    },
    resolve: async (index: number, prices: number[], cursor?: string) => {
      requests[index].resolve({ items: toItems(prices), cursor })
      await flush()
    },
    reject: async (index: number) => {
      requests[index].reject(new Error("offline"))
      await flush()
    },
  }
}

describe("async-list / server sort while loading", () => {
  test("replaces the pending request", async () => {
    const { api, act, load, resolve, getPrices } = setup()
    await act(() => api().sort(ascending))
    await act(() => api().sort(descending))
    expect(load).toHaveBeenCalledTimes(2)
    expect(load.mock.calls[0][0].signal?.aborted).toBe(true)
    expect(load.mock.calls[1][0].sortDescriptor).toEqual(descending)

    await resolve(1, [3, 2, 1])
    await resolve(0, [1, 2, 3])
    expect(getPrices()).toEqual([3, 2, 1])
    expect(api().sortDescriptor).toEqual(descending)
  })

  test("starts over from the first page during load more", async () => {
    const { api, act, load, resolve, getPrices } = setup()
    await act(() => api().reload())
    await resolve(0, [2, 3], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(descending))
    expect(load.mock.calls[2][0].cursor).toBeNull()

    await resolve(2, [3, 2])
    expect(getPrices()).toEqual([3, 2])
  })
})

describe("async-list / local sort while loading", () => {
  test("sorts once the items arrive, by the last descriptor", async () => {
    const sort = vi.fn(sortByPrice)
    const onSuccess = vi.fn()
    const { api, act, load, resolve, getPrices } = setup({ sort, onSuccess })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await act(() => api().sort(descending))
    expect(api().sortDescriptor).toEqual(descending)
    expect(sort).not.toHaveBeenCalled()

    await resolve(0, [2, 3, 1])
    expect(getPrices()).toEqual([3, 2, 1])
    expect(load).toHaveBeenCalledOnce()
    expect(sort).toHaveBeenCalledOnce()
    expect(onSuccess).toHaveBeenCalledExactlyOnceWith({ items: toItems([3, 2, 1]) })
  })

  test("sorts the new page with the rest during load more", async () => {
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await resolve(0, [2, 3], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(ascending))
    await resolve(1, [4, 1])
    expect(getPrices()).toEqual([1, 2, 3, 4])
  })

  test("sorts the loaded items and keeps the error when load more fails", async () => {
    const onSuccess = vi.fn()
    const onError = vi.fn()
    const { api, act, resolve, reject, getPrices } = setup({ sort: sortByPrice, onSuccess, onError })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(ascending))
    await reject(1)
    expect(getPrices()).toEqual([1, 2, 3])
    expect(api().error).toEqual(new Error("offline"))
    expect(api().loading).toBe(false)
    expect(onError).toHaveBeenCalledOnce()
    // Only the first page
    expect(onSuccess).toHaveBeenCalledOnce()
  })

  test("sorts the loaded items when load more is aborted", async () => {
    const onSuccess = vi.fn()
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice, onSuccess })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(ascending))
    await act(() => api().abort())
    expect(getPrices()).toEqual([1, 2, 3])
    // Only the first page
    expect(onSuccess).toHaveBeenCalledOnce()

    await resolve(1, [9])
    expect(getPrices()).toEqual([1, 2, 3])
  })

  test("still applies after a filter replaces the request", async () => {
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await act(() => api().setFilterText("a"))
    await resolve(1, [2, 1])
    expect(getPrices()).toEqual([1, 2])
  })

  test("still applies after a reload replaces the request", async () => {
    const { api, act, load, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await act(() => api().reload())
    expect(load).toHaveBeenCalledTimes(2)
    await resolve(1, [2, 1])
    expect(getPrices()).toEqual([1, 2])
  })

  test("stops with the error when the first load fails", async () => {
    const sort = vi.fn(sortByPrice)
    const onSuccess = vi.fn()
    const { api, act, reject } = setup({ sort, onSuccess })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    expect(api().loading).toBe(true)
    expect(api().sorting).toBe(false)
    await reject(0)
    expect(api().loading).toBe(false)
    expect(api().error).toEqual(new Error("offline"))
    expect(sort).not.toHaveBeenCalled()
    expect(onSuccess).not.toHaveBeenCalled()
  })
})

describe("async-list / keeping a local sort", () => {
  test("keeps the next page when sorting while loading", async () => {
    const { api, act, load, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await resolve(0, [3, 1], "page-2")
    expect(api().hasMore).toBe(true)

    await act(() => api().loadMore())
    expect(load.mock.calls[1][0].cursor).toBe("page-2")
    await resolve(1, [4, 2])
    expect(getPrices()).toEqual([1, 2, 3, 4])
    expect(api().hasMore).toBe(false)
  })

  test("keeps the next page when sorting loaded items", async () => {
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await resolve(0, [3, 1], "page-2")
    await act(() => api().sort(ascending))
    expect(getPrices()).toEqual([1, 3])
    expect(api().hasMore).toBe(true)
  })

  test("applies again after a reload", async () => {
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1])
    await act(() => api().sort(ascending))
    await act(() => api().reload())
    await resolve(1, [2, 3, 1])
    expect(getPrices()).toEqual([1, 2, 3])
  })

  test("applies on retry when the first load fails", async () => {
    const { api, act, resolve, reject, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await reject(0)
    await act(() => api().reload())
    await resolve(1, [2, 1])
    expect(getPrices()).toEqual([1, 2])
    expect(api().error).toBeUndefined()
  })

  test("applies the initial sort to the first load", async () => {
    const { api, act, resolve, getPrices } = setup({ sort: sortByPrice, initialSortDescriptor: descending })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1])
    expect(getPrices()).toEqual([3, 2, 1])
  })

  test("sorting after a failed load clears the error", async () => {
    const { api, act, resolve, reject, getPrices } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await resolve(0, [2, 1], "page-2")
    await act(() => api().loadMore())
    await reject(1)
    await act(() => api().sort(ascending))
    expect(getPrices()).toEqual([1, 2])
    expect(api().error).toBeUndefined()
  })

  test("reports a sort function that throws after a load", async () => {
    const error = new Error("bad sort")
    const sort = () => {
      throw error
    }
    const onSuccess = vi.fn()
    const onError = vi.fn()
    const { api, act, resolve, getPrices } = setup({ sort, initialSortDescriptor: ascending, onSuccess, onError })
    await act(() => api().reload())
    await resolve(0, [2, 1])
    expect(api().loading).toBe(false)
    expect(api().error).toBe(error)
    expect(getPrices()).toEqual([])
    expect(onError).toHaveBeenCalledExactlyOnceWith({ error })
    expect(onSuccess).not.toHaveBeenCalled()
  })
})

// A sort function that stays pending until the test settles it
function createAsyncSort() {
  const sorts: PromiseWithResolvers<void>[] = []
  const sort: Props<Item, string>["sort"] = async (details) => {
    const pending = Promise.withResolvers<void>()
    sorts.push(pending)
    await pending.promise
    return sortByPrice(details) as { items: Item[] }
  }
  return {
    sort,
    resolve: async (index: number) => {
      sorts[index].resolve()
      await flush()
    },
    reject: async (index: number, error: Error) => {
      sorts[index].reject(error)
      await flush()
    },
  }
}

describe("async-list / stale responses", () => {
  test("a response that lands with a new sort does not replace it", async () => {
    const first = Promise.withResolvers<{ items: Item[] }>()
    const second = Promise.withResolvers<{ items: Item[] }>()
    const load = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    const { api, act, getPrices } = setup({ load })
    await act(() => api().sort(ascending))
    await act(() => {
      first.resolve({ items: toItems([1, 2]) })
      api().sort(descending)
    })
    expect(api().loading).toBe(true)
    expect(load.mock.calls[1][0].signal.aborted).toBe(false)

    await act(() => second.resolve({ items: toItems([2, 1]) }))
    expect(getPrices()).toEqual([2, 1])
    expect(api().sortDescriptor).toEqual(descending)
  })
})

describe("async-list / removing the sort function while a sort is queued", () => {
  test("abort stops loading", async () => {
    const { api, act, resolve, getPrices, removeSort } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await resolve(0, [2, 1], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(ascending))
    await act(() => removeSort())
    await act(() => api().abort())
    expect(api().loading).toBe(false)
    expect(getPrices()).toEqual([2, 1])
    expect(api().sortDescriptor).toBeUndefined()
  })

  test("the next sort goes to the server", async () => {
    const { api, act, load, resolve, getPrices, removeSort } = setup({ sort: sortByPrice })
    await act(() => api().reload())
    await act(() => api().sort(ascending))
    await act(() => removeSort())
    await act(() => api().sort(descending))
    expect(load).toHaveBeenCalledTimes(2)
    expect(load.mock.calls[1][0].sortDescriptor).toEqual(descending)
    await resolve(1, [2, 1])
    expect(getPrices()).toEqual([2, 1])
    expect(api().loading).toBe(false)
  })
})

describe("async-list / cancelling", () => {
  test("a local sort after load more goes back to the previous page", async () => {
    const sorter = createAsyncSort()
    const { api, act, resolve, getPrices } = setup({ sort: sorter.sort, initialSortDescriptor: ascending })
    await act(() => api().reload())
    await resolve(0, [3, 1], "page-2")
    await sorter.resolve(0)
    await act(() => api().loadMore())
    await resolve(1, [2], "page-3")
    expect(getPrices()).toEqual([1, 3])

    await act(() => api().abort())
    expect(getPrices()).toEqual([1, 3])
    expect(api().cursor).toBe("page-2")
  })

  test("a local sort goes back to the previous sort", async () => {
    const sorter = createAsyncSort()
    const { api, act, resolve, getPrices } = setup({ sort: sorter.sort })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1])
    await act(() => api().sort(ascending))
    await act(() => api().abort())
    expect(getPrices()).toEqual([2, 3, 1])
    expect(api().sortDescriptor).toBeUndefined()
  })

  test("a server sort goes back to the previous sort and page", async () => {
    const { api, act, resolve, getPrices } = setup({ initialSortDescriptor: ascending })
    await act(() => api().reload())
    await resolve(0, [1, 2], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(descending))
    await act(() => api().abort())
    expect(getPrices()).toEqual([1, 2])
    expect(api().cursor).toBe("page-2")
    expect(api().sortDescriptor).toEqual(ascending)
  })

  test("a sort function that sorts in place leaves the list alone", async () => {
    const pending = Promise.withResolvers<void>()
    const sort: Props<Item, string>["sort"] = async ({ items }) => {
      items.sort((a, b) => a.price - b.price)
      await pending.promise
      return { items }
    }
    const { api, act, resolve, getPrices } = setup({ sort })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1])
    await act(() => api().sort(ascending))
    expect(getPrices()).toEqual([2, 3, 1])
    await act(() => api().abort())
    expect(getPrices()).toEqual([2, 3, 1])
  })

  test("sorting again while a load is being sorted keeps its items", async () => {
    const sorter = createAsyncSort()
    const { api, act, resolve, getPrices } = setup({ sort: sorter.sort, initialSortDescriptor: ascending })
    await act(() => api().reload())
    await resolve(0, [2, 3, 1], "page-2")
    await act(() => api().sort(descending))
    await sorter.resolve(1)
    await sorter.resolve(0)
    expect(getPrices()).toEqual([3, 2, 1])
    expect(api().cursor).toBe("page-2")
  })
})

describe("async-list / reload", () => {
  test("starts from the first page when it fails", async () => {
    const { api, act, resolve, reject } = setup()
    await act(() => api().reload())
    await resolve(0, [1, 2], "page-2")
    await act(() => api().reload())
    await reject(1)
    expect(api().empty).toBe(true)
    expect(api().hasMore).toBe(false)
  })

  test("starts from the first page when it's aborted", async () => {
    const { api, act, resolve } = setup()
    await act(() => api().reload())
    await resolve(0, [1, 2], "page-2")
    await act(() => api().reload())
    await act(() => api().abort())
    expect(api().empty).toBe(true)
    expect(api().hasMore).toBe(false)
  })
})

describe("async-list / errors", () => {
  test("a failed server sort goes back to the previous sort and page", async () => {
    const { api, act, resolve, reject, getPrices } = setup({ initialSortDescriptor: ascending })
    await act(() => api().reload())
    await resolve(0, [1, 2], "page-2")
    await act(() => api().sort(descending))
    await reject(1)
    expect(getPrices()).toEqual([1, 2])
    expect(api().sortDescriptor).toEqual(ascending)
    expect(api().cursor).toBe("page-2")
    expect(api().error).toEqual(new Error("offline"))
  })

  test("a server sort is kept for the retry when the first load fails", async () => {
    const { api, act, load, reject } = setup()
    await act(() => api().reload())
    await act(() => api().sort(descending))
    await reject(1)
    await act(() => api().reload())
    expect(load.mock.calls[2][0].sortDescriptor).toEqual(descending)
  })

  test("a load error stays when sorting the loaded items fails too", async () => {
    const sorter = createAsyncSort()
    const onError = vi.fn()
    const { api, act, resolve, reject } = setup({ sort: sorter.sort, onError })
    await act(() => api().reload())
    await resolve(0, [2, 1], "page-2")
    await act(() => api().loadMore())
    await act(() => api().sort(ascending))
    await reject(1)
    await sorter.reject(0, new Error("bad sort"))
    expect(api().error).toEqual(new Error("offline"))
    expect(api().loading).toBe(false)
    expect(onError).toHaveBeenCalledExactlyOnceWith({ error: new Error("offline") })
  })

  test("a load error stays until a sort succeeds", async () => {
    const sorter = createAsyncSort()
    const { api, act, resolve, reject } = setup({ sort: sorter.sort })
    await act(() => api().reload())
    await resolve(0, [2, 1], "page-2")
    await act(() => api().loadMore())
    await reject(1)
    await act(() => api().sort(ascending))
    await act(() => api().abort())
    expect(api().error).toEqual(new Error("offline"))

    await act(() => api().sort(ascending))
    await sorter.resolve(1)
    expect(api().error).toBeUndefined()
  })
})
