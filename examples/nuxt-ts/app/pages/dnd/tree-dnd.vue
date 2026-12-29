<script lang="ts" setup>
import * as dnd from "@zag-js/dnd"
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

const collection = shallowRef(createCollection(initialData))
const expandedValue = ref<string[]>(["src", "public"])

const treeId = useId()
const treeService = useMachine(
  tree.machine,
  computed<tree.Props>(() => ({
    id: treeId,
    collection: collection.value,
    expandedValue: expandedValue.value,
    onExpandedChange(details) {
      expandedValue.value = details.expandedValue
    },
  })),
)
const treeApi = computed(() => tree.connect(treeService, normalizeProps))

const dndService = useMachine(dnd.machine, {
  id: useId(),
  dropPlacements: ["before", "after", "on"],
  getValueText(value) {
    return collection.value.stringify(value) ?? value
  },
  canDrop(source, target, placement) {
    const sourcePath = collection.value.getIndexPath(source)
    const targetPath = collection.value.getIndexPath(target)
    // A folder can't go inside itself
    if (!sourcePath || !targetPath || collection.value.contains(sourcePath, targetPath)) return false

    // Files in a closed folder are hidden
    const parents = collection.value.getParentNodes(target)
    if (!parents.every((node) => expandedValue.value.includes(node.id))) return false

    const node = collection.value.at(targetPath)
    return placement !== "on" || (!!node && collection.value.isBranchNode(node))
  },
  onDrop({ source, target, placement }) {
    const sourcePath = collection.value.getIndexPath(source)
    const targetPath = collection.value.getIndexPath(target)
    if (!sourcePath || !targetPath) return

    // Right below an open folder is the start of its files
    const isInside = placement === "on" || (placement === "after" && expandedValue.value.includes(target))

    if (isInside) {
      collection.value = collection.value.move([sourcePath], [...targetPath, 0])
      expandedValue.value = [...new Set([...expandedValue.value, target])]
      return
    }

    const index = targetPath[targetPath.length - 1]! + (placement === "after" ? 1 : 0)
    collection.value = collection.value.move([sourcePath], [...targetPath.slice(0, -1), index])
  },
  onDragEnd({ source }) {
    // Once the row has moved
    requestAnimationFrame(() => treeApi.value.focus(source))
  },
})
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
      </div>
    </div>
  </main>

  <Toolbar>
    <StateVisualizer :state="dndService" />
  </Toolbar>
</template>
