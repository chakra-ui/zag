import { mergeProps, normalizeProps, useMachine } from "@zag-js/solid"
import * as tree from "@zag-js/tree-view"
import * as dnd from "@zag-js/dnd"
import { ChevronRightIcon, FileIcon, FolderIcon, GripVertical } from "lucide-solid"
import { Accessor, createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import type { JSX } from "@solidjs/web"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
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
          style={{ "--depth": nodeState().depth }}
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
          style={{ "--depth": nodeState().depth + (nodeState().expanded ? 1 : 0) }}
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
  const [collection, setCollection] = createSignal(createCollection(initialData))
  const [expandedValue, setExpandedValue] = createSignal<string[]>(["src", "public"])

  const treeId = createUniqueId()
  const treeService = useMachine(tree.machine, () => ({
    id: treeId,
    collection: collection(),
    expandedValue: expandedValue(),
    onExpandedChange(details: tree.ExpandedChangeDetails) {
      setExpandedValue(details.expandedValue)
    },
  }))
  const treeApi = createMemo(() => tree.connect(treeService, normalizeProps))

  const dndService = useMachine(dnd.machine, {
    id: createUniqueId(),
    dropPlacements: ["before", "after", "on"],
    getValueText(value) {
      return collection().stringify(value) ?? value
    },
    canDrop(source, target, placement) {
      const sourcePath = collection().getIndexPath(source)
      const targetPath = collection().getIndexPath(target)
      // A folder can't go inside itself
      if (!sourcePath || !targetPath || collection().contains(sourcePath, targetPath)) return false

      // Files in a closed folder are hidden
      const parents = collection().getParentNodes(target)
      if (!parents.every((node) => expandedValue().includes(node.id))) return false

      const node = collection().at(targetPath)
      return placement !== "on" || (!!node && collection().isBranchNode(node))
    },
    onDrop({ source, target, placement }) {
      const sourcePath = collection().getIndexPath(source)
      const targetPath = collection().getIndexPath(target)
      if (!sourcePath || !targetPath) return

      // Right below an open folder is the start of its files
      const isInside = placement === "on" || (placement === "after" && expandedValue().includes(target))

      if (isInside) {
        setCollection(collection().move([sourcePath], [...targetPath, 0]))
        setExpandedValue((prev) => [...new Set([...prev, target])])
        return
      }

      const index = targetPath[targetPath.length - 1] + (placement === "after" ? 1 : 0)
      setCollection(collection().move([sourcePath], [...targetPath.slice(0, -1), index]))
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => treeApi().focus(source))
    },
  })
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
          </div>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={dndService} />
      </Toolbar>
    </>
  )
}
