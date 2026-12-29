<script lang="ts" setup>
import * as dnd from "@zag-js/dnd"
import { treeDndControls } from "@zag-js/shared"
import * as tree from "@zag-js/tree-view"
import { normalizeProps, useMachine } from "@zag-js/vue"
import styles from "@styles/dnd-tree.module.css"
import "@styles/tree-view.css"

interface Node {
  id: string
  name: string
  children?: Node[]
}

const initialData: Node = {
  id: "ROOT",
  name: "",
  children: [
    {
      id: "src",
      name: "src",
      children: [
        { id: "src/app.tsx", name: "app.tsx" },
        { id: "src/index.ts", name: "index.ts" },
        {
          id: "src/components",
          name: "components",
          children: [
            { id: "src/components/button.tsx", name: "button.tsx" },
            { id: "src/components/input.tsx", name: "input.tsx" },
          ],
        },
      ],
    },
    {
      id: "public",
      name: "public",
      children: [
        { id: "public/favicon.ico", name: "favicon.ico" },
        { id: "public/logo.svg", name: "logo.svg" },
      ],
    },
    { id: "package.json", name: "package.json" },
    { id: "tsconfig.json", name: "tsconfig.json" },
    { id: "readme.md", name: "README.md" },
  ],
}

function createCollection(rootNode: Node) {
  return tree.collection<Node>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    // An emptied folder is still a folder
    nodeToChildrenCount: (node) => node.children?.length,
    rootNode,
  })
}

const controls = useControls(treeDndControls)
const collection = shallowRef(createCollection(initialData))
const expandedValue = ref<string[]>(["src", "public"])

const treeId = useId()
const treeService = useMachine(
  tree.machine,
  computed<tree.Props>(() => ({
    id: treeId,
    dir: controls.context.value.dir,
    collection: collection.value,
    expandedValue: expandedValue.value,
    onExpandedChange(details) {
      expandedValue.value = details.expandedValue
    },
  })),
)
const treeApi = computed(() => tree.connect(treeService, normalizeProps))

const dndId = useId()
const dndService = useMachine(
  dnd.machine,
  computed<dnd.Props>(() => ({
    id: dndId,
    dir: controls.context.value.dir,
    dropPlacements: ["before", "after", "on"],
    edgeThreshold: 8,
    getValueText(value) {
      return collection.value.stringify(value) ?? value
    },
    getValuePath(value) {
      return collection.value.getValuePath(collection.value.getIndexPath(value))
    },
    canDrop(_source, target, placement) {
      const node = collection.value.findNode(target)
      return placement !== "on" || (!!node && collection.value.isBranchNode(node))
    },
    onDragOver({ target, placement }) {
      if (placement === "on") expandedValue.value = [...new Set([...expandedValue.value, target])]
    },
    onDrop(details) {
      collection.value = collection.value.drop(details)
      if (details.placement === "on") expandedValue.value = [...new Set([...expandedValue.value, details.target])]
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => treeApi.value.focus(source))
    },
  })),
)
const dndApi = computed(() => dnd.connect(dndService, normalizeProps))
</script>

<template>
  <main class="tree-view">
    <div v-bind="treeApi.getRootProps()">
      <h3 v-bind="treeApi.getLabelProps()">File Explorer (Drag &amp; Drop)</h3>
      <div v-bind="dndApi.getRootProps()" :class="styles.root">
        <div v-bind="treeApi.getTreeProps()">
          <DndTreeNode
            v-for="(node, index) in collection.rootNode.children"
            :key="node.id"
            :node="node"
            :index-path="[index]"
            :tree-api="treeApi"
            :dnd-api="dndApi"
          />
        </div>
        <div
          v-if="dndApi.getDragPreviewState().visible"
          v-bind="dndApi.getDragPreviewProps()"
          :class="styles.dragPreview"
        >
          {{ collection.stringify(dndApi.dragSource!) }}
        </div>
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="dndService" />
    <template #controls>
      <Controls :control="controls" />
    </template>
  </Toolbar>
</template>
