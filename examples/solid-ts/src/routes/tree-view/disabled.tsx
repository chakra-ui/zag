import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tree from "@zag-js/tree-view"
import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-solid"
import { Accessor, createMemo, createUniqueId, For, Show } from "solid-js"
import type { JSX } from "@solidjs/web"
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

interface TreeNodeProps {
  node: Node
  indexPath: number[]
  api: Accessor<tree.Api>
}

const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const nodeProps = () => ({ indexPath: props.indexPath, node: props.node })
  const nodeState = createMemo(() => props.api().getNodeState(nodeProps()))

  return (
    <div {...props.api().getNodeGroupProps(nodeProps())}>
      <div {...props.api().getNodeProps(nodeProps())}>
        <div {...props.api().getNodeCellProps(nodeProps())}>
          <Show when={nodeState().isBranch} fallback={<FileIcon />}>
            <FolderIcon />
          </Show>
          <span {...props.api().getNodeTextProps(nodeProps())}>{props.node.name}</span>
          <Show when={nodeState().isBranch}>
            <span {...props.api().getNodeIndicatorProps({ ...nodeProps(), type: "expanded" })}>
              <ChevronRightIcon />
            </span>
          </Show>
        </div>
      </div>
      <Show when={nodeState().isBranch}>
        <div {...props.api().getNodeGroupContentProps(nodeProps())}>
          <div {...props.api().getIndentGuideProps(nodeProps())} />
          <For keyed={false} each={props.node.children}>
            {(childNode, index) => (
              <TreeNode node={childNode()} indexPath={[...props.indexPath, index]} api={props.api} />
            )}
          </For>
        </div>
      </Show>
    </div>
  )
}

export default function Page() {
  const service = useMachine(tree.machine, {
    id: createUniqueId(),
    collection,
    selectionMode: "multiple",
  })

  const api = createMemo(() => tree.connect(service, normalizeProps))

  return (
    <main class="tree-view">
      <div {...api().getRootProps()}>
        <h3 {...api().getLabelProps()}>My Documents</h3>
        <div {...api().getTreeProps()}>
          <For keyed={false} each={collection.rootNode.children}>
            {(node, index) => <TreeNode node={node()} indexPath={[index]} api={api} />}
          </For>
        </div>
      </div>
      <pre>{JSON.stringify(api().selectedValue)}</pre>
    </main>
  )
}
