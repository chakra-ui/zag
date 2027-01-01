<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as asyncList from "@zag-js/async-list"
  import { useMachine } from "@zag-js/svelte"

  interface Product {
    id: number
    title: string
    price: number
  }

  const columns: { key: keyof Product; label: string }[] = [
    { key: "title", label: "Product" },
    { key: "price", label: "Price" },
  ]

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

  const api = $derived(asyncList.connect(service))

  const getDirection = (column: keyof Product) =>
    api.sortDescriptor?.column === column ? api.sortDescriptor.direction : undefined

  const toggleSort = (column: keyof Product) => {
    const isAscending = getDirection(column) === "ascending"
    api.sort({ column, direction: isAscending ? "descending" : "ascending" })
  }
</script>

<main class="async-list">
  <div>
    <button onclick={() => api.reload()}>Reload</button>
    <button onclick={() => api.loadMore()} disabled={!api.hasMore || api.loading}>Load more</button>
    <button onclick={() => api.abort()} disabled={!api.loading}>Abort</button>
  </div>
  {#if api.error}<p role="alert">{api.error.message}</p>{/if}
  <table aria-busy={api.loading}>
    <thead>
      <tr>
        {#each columns as column (column.key)}
          <th aria-sort={getDirection(column.key) ?? "none"}>
            <button onclick={() => toggleSort(column.key)}>{column.label}</button>
          </th>
        {/each}
      </tr>
    </thead>
    <tbody>
      {#each api.items as product (product.id)}
        <tr>
          <td>{product.title}</td>
          <td>{product.price}</td>
        </tr>
      {/each}
    </tbody>
  </table>
  {#if api.loading}<p role="status">Loading...</p>{/if}
</main>

<Toolbar>
  <StateVisualizer state={service} context={["cursor", "sortDescriptor"]} omit={["items"]} />
</Toolbar>
