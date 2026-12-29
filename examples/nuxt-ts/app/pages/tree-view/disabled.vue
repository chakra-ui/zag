<script setup lang="ts">
import * as tree from "@zag-js/tree-view"
import { normalizeProps, useMachine } from "@zag-js/vue"
import "@styles/tree-view.css"

interface Node {
  id: string
  name: string
  children?: Node[]
  disabled?: boolean
}

const collection = tree.collection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.name,
  rootNode: {
    id: "ROOT",
    name: "",
    children: [
      {
        id: "src",
        name: "src",
        children: [
          { id: "src/app.tsx", name: "app.tsx" },
          { id: "src/index.ts", name: "index.ts" },
        ],
      },
      { id: "dist", name: "dist", disabled: true, children: [{ id: "dist/bundle.js", name: "bundle.js" }] },
      { id: "debug.log", name: "debug.log", disabled: true },
      { id: "package.json", name: "package.json" },
      { id: "docs", name: "docs", children: [{ id: "docs/guide.md", name: "guide.md" }] },
    ],
  },
})

const service = useMachine(tree.machine, { id: useId(), collection, selectionMode: "multiple" })
const api = computed(() => tree.connect(service, normalizeProps))
</script>

<template>
  <main class="tree-view">
    <div v-bind="api.getRootProps()">
      <h3 v-bind="api.getLabelProps()">My Documents</h3>
      <div v-bind="api.getTreeProps()">
        <TreeNode
          v-for="(node, index) in collection.rootNode.children"
          :key="node.id"
          :node="node"
          :index-path="[index]"
          :api="api"
        />
      </div>
    </div>
    <pre>{{ JSON.stringify(api.selectedValue) }}</pre>
  </main>
</template>
