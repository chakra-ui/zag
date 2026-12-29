import { mergeProps, normalizeProps, useMachine } from "@zag-js/solid"
import * as tree from "@zag-js/tree-view"
import * as dnd from "@zag-js/dnd"
import { treeDndControls } from "@zag-js/shared"
import { ChevronRightIcon, FileIcon, FolderIcon, GripVertical } from "lucide-solid"
import { Accessor, createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import type { JSX } from "@solidjs/web"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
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

interface TreeNodeProps {
  node: Node
  indexPath: number[]
  treeApi: Accessor<tree.Api>
  dndApi: Accessor<dnd.Api>
}

const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const { treeApi, dndApi } = props
  const nodeProps = () => ({ indexPath: props.indexPath, node: props.node })
  const nodeState = createMemo(() => treeApi().getNodeState(nodeProps()))

  return (
    <div {...treeApi().getNodeGroupProps(nodeProps())}>
      <div
        {...mergeProps(treeApi().getNodeProps(nodeProps()), dndApi().getDropTargetProps({ value: props.node.id }), {
          class: styles.dropTarget,
        })}
      >
        <div
          {...dndApi().getDropIndicatorProps({ value: props.node.id, placement: "before" })}
          class={styles.dropIndicator}
        />

        <div {...treeApi().getNodeCellProps(nodeProps())} class={styles.cell}>
          <span
            {...dndApi().getDragHandleProps({ value: props.node.id })}
            class={styles.dragHandle}
            role="button"
            aria-label={`Move ${props.node.name}`}
            tabindex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <GripVertical size={14} />
          </span>
          <Show when={nodeState().isBranch}>
            <span {...treeApi().getNodeIndicatorProps({ ...nodeProps(), type: "expanded" })}>
              <ChevronRightIcon size={14} />
            </span>
          </Show>
          <Show when={nodeState().isBranch} fallback={<FileIcon size={14} />}>
            <FolderIcon size={14} />
          </Show>
          <span {...treeApi().getNodeTextProps(nodeProps())}>{props.node.name}</span>
        </div>

        <div
          {...dndApi().getDropIndicatorProps({ value: props.node.id, placement: "after" })}
          class={styles.dropIndicator}
        />
      </div>

      <Show when={nodeState().isBranch}>
        <div {...treeApi().getNodeGroupContentProps(nodeProps())}>
          <div {...treeApi().getIndentGuideProps(nodeProps())} />
          <For keyed={false} each={props.node.children}>
            {(childNode, index) => (
              <TreeNode node={childNode()} indexPath={[...props.indexPath, index]} treeApi={treeApi} dndApi={dndApi} />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}

export default function Page() {
  const controls = useControls(treeDndControls)
  const [collection, setCollection] = createSignal(createCollection(initialData))
  const [expandedValue, setExpandedValue] = createSignal<string[]>(["src", "public"])

  const treeId = createUniqueId()
  const treeService = useMachine(tree.machine, () => ({
    id: treeId,
    dir: controls.state().dir,
    collection: collection(),
    expandedValue: expandedValue(),
    onExpandedChange(details: tree.ExpandedChangeDetails) {
      setExpandedValue(details.expandedValue)
    },
  }))
  const treeApi = createMemo(() => tree.connect(treeService, normalizeProps))

  const dndId = createUniqueId()
  const dndService = useMachine(dnd.machine, (): dnd.Props => ({
    id: dndId,
    dir: controls.state().dir,
    dropPlacements: ["before", "after", "on"],
    edgeThreshold: 8,
    getValueText(value) {
      return collection().stringify(value) ?? value
    },
    getValuePath(value) {
      return collection().getValuePath(collection().getIndexPath(value))
    },
    canDrop(_source, target, placement) {
      const node = collection().findNode(target)
      return placement !== "on" || (!!node && collection().isBranchNode(node))
    },
    onDragOver({ target, placement }) {
      if (placement === "on") setExpandedValue((prev) => [...new Set([...prev, target])])
    },
    onDrop(details) {
      setCollection(collection().drop(details))
      if (details.placement === "on") setExpandedValue((prev) => [...new Set([...prev, details.target])])
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => treeApi().focus(source))
    },
  }))
  const dndApi = createMemo(() => dnd.connect(dndService, normalizeProps))

  return (
    <>
      <main class="tree-view">
        <div {...treeApi().getRootProps()}>
          <h3 {...treeApi().getLabelProps()}>File Explorer (Drag & Drop)</h3>
          <div {...dndApi().getRootProps()} class={styles.root}>
            <div {...treeApi().getTreeProps()}>
              <For keyed={false} each={collection().rootNode.children}>
                {(node, index) => <TreeNode node={node()} indexPath={[index]} treeApi={treeApi} dndApi={dndApi} />}
              </For>
            </div>
            <Show when={dndApi().getDragPreviewState().visible}>
              <div {...dndApi().getDragPreviewProps()} class={styles.dragPreview}>
                {collection().stringify(dndApi().dragSource!)}
              </div>
            </Show>
          </div>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={dndService} />
      </Toolbar>
    </>
  )
}
