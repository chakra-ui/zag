<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import * as dnd from "@zag-js/dnd"
  import { treeDndControls } from "@zag-js/shared"
  import * as tree from "@zag-js/tree-view"
  import styles from "@styles/dnd-tree.module.css"
  import { ChevronRightIcon, FileIcon, FolderIcon, GripVerticalIcon } from "lucide-svelte"
  import { mergeProps, normalizeProps, useMachine } from "@zag-js/svelte"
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

  const id = $props.id()
  let collection = $state(createCollection(initialData))
  let expandedValue = $state<string[]>(["src", "public"])

  const treeService = useMachine(tree.machine, (): tree.Props => ({
    id,
    dir: controls.context.dir,
    collection,
    expandedValue,
    onExpandedChange(details) {
      expandedValue = details.expandedValue
    },
  }))
  const treeApi = $derived(tree.connect(treeService, normalizeProps))

  const dndService = useMachine(dnd.machine, (): dnd.Props => ({
    id: `${id}-dnd`,
    dir: controls.context.dir,
    dropPlacements: ["before", "after", "on"],
    edgeThreshold: 8,
    getValueText(value) {
      return collection.stringify(value) ?? value
    },
    getValuePath(value) {
      return collection.getValuePath(collection.getIndexPath(value))
    },
    canDrop(_source, target, placement) {
      const node = collection.findNode(target)
      return placement !== "on" || (!!node && collection.isBranchNode(node))
    },
    onDragOver({ target, placement }) {
      if (placement === "on") expandedValue = [...new Set([...expandedValue, target])]
    },
    onDrop(details) {
      collection = collection.drop(details)
      if (details.placement === "on") expandedValue = [...new Set([...expandedValue, details.target])]
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => treeApi.focus(source))
    },
  }))
  const dndApi = $derived(dnd.connect(dndService, normalizeProps))
</script>

{#snippet treeNode(node: Node, indexPath: number[])}
  {@const nodeProps = { indexPath, node }}
  {@const nodeState = treeApi.getNodeState(nodeProps)}
  <div {...treeApi.getNodeGroupProps(nodeProps)}>
    <div
      {...mergeProps(treeApi.getNodeProps(nodeProps), dndApi.getDropTargetProps({ value: node.id }), {
        class: styles.dropTarget,
      })}
    >
      <div
        {...dndApi.getDropIndicatorProps({ value: node.id, placement: "before" })}
        class={styles.dropIndicator}
      ></div>

      <div {...treeApi.getNodeCellProps(nodeProps)} class={styles.cell}>
        <span
          {...dndApi.getDragHandleProps({ value: node.id })}
          class={styles.dragHandle}
          role="button"
          aria-label={`Move ${node.name}`}
          tabindex={-1}
          onclick={(event) => event.stopPropagation()}
        >
          <GripVerticalIcon size={14} />
        </span>
        {#if nodeState.isBranch}
          <span {...treeApi.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })}>
            <ChevronRightIcon size={14} />
          </span>
        {/if}
        {#if nodeState.isBranch}
          <FolderIcon size={14} />
        {:else}
          <FileIcon size={14} />
        {/if}
        <span {...treeApi.getNodeTextProps(nodeProps)}>{node.name}</span>
      </div>

      <div {...dndApi.getDropIndicatorProps({ value: node.id, placement: "after" })} class={styles.dropIndicator}></div>
    </div>

    {#if nodeState.isBranch}
      <div {...treeApi.getNodeGroupContentProps(nodeProps)}>
        <div {...treeApi.getIndentGuideProps(nodeProps)}></div>
        {#each node.children ?? [] as childNode, index (childNode.id)}
          {@render treeNode(childNode, [...indexPath, index])}
        {/each}
      </div>
    {/if}
  </div>
{/snippet}

<main class="tree-view">
  <div {...treeApi.getRootProps()}>
    <h3 {...treeApi.getLabelProps()}>File Explorer (Drag & Drop)</h3>
    <div {...dndApi.getRootProps()} class={styles.root}>
      <div {...treeApi.getTreeProps()}>
        {#each collection.rootNode.children ?? [] as node, index (node.id)}
          {@render treeNode(node, [index])}
        {/each}
      </div>
      {#if dndApi.getDragPreviewState().visible}
        <div {...dndApi.getDragPreviewProps()} class={styles.dragPreview}>
          {collection.stringify(dndApi.dragSource!)}
        </div>
      {/if}
    </div>
  </div>
</main>

<Toolbar {controls}>
  <StateVisualizer state={dndService} />
</Toolbar>
