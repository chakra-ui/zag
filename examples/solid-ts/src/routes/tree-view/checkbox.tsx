import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tree from "@zag-js/tree-view"
import { ChevronRightIcon, CheckSquareIcon, SquareIcon, MinusSquareIcon } from "lucide-solid"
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
        id: "node_modules",
        name: "node_modules",
        children: [
          { id: "node_modules/zag-js", name: "zag-js" },
          { id: "node_modules/pandacss", name: "panda" },
          {
            id: "node_modules/@types",
            name: "@types",
            children: [
              { id: "node_modules/@types/react", name: "react" },
              { id: "node_modules/@types/react-dom", name: "react-dom" },
            ],
          },
        ],
      },
      {
        id: "src",
        name: "src",
        children: [
          { id: "src/app.tsx", name: "app.tsx" },
          { id: "src/index.ts", name: "index.ts", disabled: true },
        ],
      },
      { id: "panda.config", name: "panda.config.ts" },
      { id: "package.json", name: "package.json" },
      { id: "renovate.json", name: "renovate.json" },
      { id: "readme.md", name: "README.md" },
    ],
  },
})

interface TreeNodeProps {
  node: Node
  indexPath: number[]
  api: Accessor<tree.Api>
}

const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const { node, indexPath, api } = props
  const nodeProps = { indexPath, node }
  const nodeState = createMemo(() => api().getNodeState(nodeProps))

  return (
    <div {...api().getNodeGroupProps(nodeProps)}>
      <div {...api().getNodeProps(nodeProps)}>
        <div {...api().getNodeCellProps(nodeProps)}>
          <Show when={nodeState().isBranch}>
            <span {...api().getNodeIndicatorProps({ ...nodeProps, type: "expanded" })}>
              <ChevronRightIcon />
            </span>
          </Show>
          <span {...api().getNodeCheckboxProps(nodeProps)}>
            {nodeState().checked === true ? (
              <CheckSquareIcon />
            ) : nodeState().checked === "indeterminate" ? (
              <MinusSquareIcon />
            ) : (
              <SquareIcon />
            )}
          </span>
        </div>
        <div {...api().getNodeCellProps(nodeProps)}>
          <span {...api().getNodeTextProps(nodeProps)}>{node.name}</span>
        </div>
      </div>
      <Show when={nodeState().isBranch}>
        <div {...api().getNodeGroupContentProps(nodeProps)}>
          <div {...api().getIndentGuideProps(nodeProps)} />
          <For keyed={false} each={node.children}>
            {(childNode, index) => <TreeNode node={childNode()} indexPath={[...indexPath, index]} api={api} />}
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
    defaultCheckedValue: [],
  })

  const api = createMemo(() => tree.connect(service, normalizeProps))

  return (
    <main class="tree-view">
      <div {...api().getRootProps()}>
        <h3 {...api().getLabelProps()}>My Documents</h3>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => api().collapse()}>Collapse All</button>
          <button onClick={() => api().expand()}>Expand All</button>
        </div>
        <div {...api().getTreeProps()}>
          <For keyed={false} each={collection.rootNode.children}>
            {(node, index) => <TreeNode node={node()} indexPath={[index]} api={api} />}
          </For>
        </div>
      </div>
      <pre>{JSON.stringify(api().checkedValue, null, 2)}</pre>
    </main>
  )
}
