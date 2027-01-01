<script setup lang="ts">
import * as asyncList from "@zag-js/async-list"
import { useMachine } from "@zag-js/vue"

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
  // Without `sort`, the server sorts through `load`
  async load({ signal, cursor, sortDescriptor }) {
    const params = new URLSearchParams({ limit: "5", skip: cursor ?? "0", select: "title,price" })
    if (sortDescriptor) {
      params.set("sortBy", sortDescriptor.column)
      params.set("order", sortDescriptor.direction === "ascending" ? "asc" : "desc")
    }
    const response = await fetch(`https://dummyjson.com/products?${params}`, { signal })
    if (!response.ok) throw new Error(`Request failed (${response.status})`)
    const data = await response.json()
    const next = data.skip + data.products.length
    return { items: data.products, cursor: next < data.total ? String(next) : undefined }
  },
})

const api = computed(() => asyncList.connect(service))

const getDirection = (column: keyof Product) =>
  api.value.sortDescriptor?.column === column ? api.value.sortDescriptor.direction : undefined

const toggleSort = (column: keyof Product) => {
  const isAscending = getDirection(column) === "ascending"
  api.value.sort({ column, direction: isAscending ? "descending" : "ascending" })
}
</script>

<template>
  <main class="async-list">
    <div>
      <button @click="api.reload()">Reload</button>
      <button @click="api.loadMore()" :disabled="!api.hasMore || api.loading">Load more</button>
      <button @click="api.abort()" :disabled="!api.loading">Abort</button>
    </div>
    <p v-if="api.error" role="alert">{{ api.error.message }}</p>
    <table :aria-busy="api.loading">
      <thead>
        <tr>
          <th v-for="column in columns" :key="column.key" :aria-sort="getDirection(column.key) ?? 'none'">
            <button @click="toggleSort(column.key)">{{ column.label }}</button>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="product in api.items" :key="product.id">
          <td>{{ product.title }}</td>
          <td>{{ product.price }}</td>
        </tr>
      </tbody>
    </table>
    <p v-if="api.loading" role="status">Loading...</p>
  </main>

  <Toolbar>
    <StateVisualizer :state="service" :context="['cursor', 'sortDescriptor']" :omit="['items']" />
  </Toolbar>
</template>
