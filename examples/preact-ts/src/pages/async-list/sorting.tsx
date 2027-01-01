import * as asyncList from "@zag-js/async-list"
import { useMachine } from "@zag-js/preact"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"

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

  const api = asyncList.connect(service)

  const getDirection = (column: keyof Product) =>
    api.sortDescriptor?.column === column ? api.sortDescriptor.direction : undefined

  const toggleSort = (column: keyof Product) => {
    const isAscending = getDirection(column) === "ascending"
    api.sort({ column, direction: isAscending ? "descending" : "ascending" })
  }

  return (
    <>
      <main className="async-list">
        <div>
          <button onClick={() => api.reload()}>Reload</button>
          <button onClick={() => api.loadMore()} disabled={!api.hasMore || api.loading}>
            Load more
          </button>
          <button onClick={() => api.abort()} disabled={!api.loading}>
            Abort
          </button>
        </div>
        {api.error && <p role="alert">{api.error.message}</p>}
        <table aria-busy={api.loading}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} aria-sort={getDirection(column.key) ?? "none"}>
                  <button onClick={() => toggleSort(column.key)}>{column.label}</button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {api.items.map((product) => (
              <tr key={product.id}>
                <td>{product.title}</td>
                <td>{product.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {api.loading && <p role="status">Loading...</p>}
      </main>

      <Toolbar>
        <StateVisualizer state={service} context={["cursor", "sortDescriptor"]} omit={["items"]} />
      </Toolbar>
    </>
  )
}
