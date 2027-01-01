import * as asyncList from "@zag-js/async-list"
import { useMachine } from "@zag-js/solid"
import { createMemo, For, Show } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"

interface Product {
  id: number
  title: string
  price: number
}

const columns: { key: keyof Product; label: string }[] = [
  { key: "title", label: "Product" },
  { key: "price", label: "Price" },
]

export default function Page() {
  const service = useMachine(asyncList.machine as asyncList.Machine<Product, string>, {
    autoReload: true,
    async load({ signal, cursor }) {
      const params = new URLSearchParams({ limit: "5", skip: cursor ?? "0", select: "title,price" })
      const response = await fetch(`https://dummyjson.com/products?${params}`, { signal })
      if (!response.ok) throw new Error(`Request failed (${response.status})`)
      const data = await response.json()
      const next = data.skip + data.products.length
      return { items: data.products, cursor: next < data.total ? String(next) : undefined }
    },
    sort({ items, descriptor }) {
      const { column, direction } = descriptor
      const order = direction === "descending" ? -1 : 1
      const sorted = items.slice().sort((a, b) => {
        if (a[column] === b[column]) return 0
        return a[column] < b[column] ? -order : order
      })
      return { items: sorted }
    },
  })

  const api = createMemo(() => asyncList.connect(service))

  const getDirection = (column: keyof Product) => {
    const { sortDescriptor } = api()
    return sortDescriptor?.column === column ? sortDescriptor.direction : undefined
  }

  const toggleSort = (column: keyof Product) => {
    const isAscending = getDirection(column) === "ascending"
    api().sort({ column, direction: isAscending ? "descending" : "ascending" })
  }

  return (
    <>
      <main class="async-list">
        <div>
          <button onClick={() => api().reload()}>Reload</button>
          <button onClick={() => api().loadMore()} disabled={!api().hasMore || api().loading}>
            Load more
          </button>
          <button onClick={() => api().abort()} disabled={!api().loading}>
            Abort
          </button>
        </div>
        <Show when={api().error}>
          <p role="alert">{api().error.message}</p>
        </Show>
        <table aria-busy={api().loading}>
          <thead>
            <tr>
              <For each={columns}>
                {(column) => (
                  <th aria-sort={getDirection(column.key) ?? "none"}>
                    <button onClick={() => toggleSort(column.key)}>{column.label}</button>
                  </th>
                )}
              </For>
            </tr>
          </thead>
          <tbody>
            <For each={api().items}>
              {(product) => (
                <tr>
                  <td>{product.title}</td>
                  <td>{product.price}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        <Show when={api().loading}>
          <p role="status">Loading...</p>
        </Show>
      </main>

      <Toolbar>
        <StateVisualizer state={service} context={["cursor", "sortDescriptor"]} omit={["items"]} />
      </Toolbar>
    </>
  )
}
