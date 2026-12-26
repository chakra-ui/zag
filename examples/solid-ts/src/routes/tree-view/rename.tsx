import { normalizeProps, useMachine } from "@zag-js/solid"
import * as tree from "@zag-js/tree-view"
import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-solid"
import { Accessor, createMemo, createSignal, createUniqueId, Index, JSX, Show } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"

interface Node {
  id: string
  name: string
  children?: Node[]
}

const initialCollection = tree.collection<Node>({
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
          { id: "src/index.ts", name: "index.ts" },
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

// Reads props lazily so a renamed node updates in place
const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const nodeProps = () => ({ indexPath: props.indexPath, node: props.node })
  const nodeState = createMemo(() => props.api().getNodeState(nodeProps()))

  return (
    <Show
      when={nodeState().isBranch}
      fallback={
        <div {...props.api().getItemProps(nodeProps())}>
          <Show when={!nodeState().renaming} fallback={<input {...props.api().getNodeRenameInputProps(nodeProps())} />}>
            <FileIcon />
            <span {...props.api().getItemTextProps(nodeProps())}>{props.node.name}</span>
          </Show>
        </div>
      }
    >
      <div {...props.api().getBranchProps(nodeProps())}>
        <div {...props.api().getBranchControlProps(nodeProps())}>
          <FolderIcon />
          <span {...props.api().getBranchTextProps(nodeProps())}>{props.node.name}</span>
          <span {...props.api().getBranchIndicatorProps(nodeProps())}>
            <ChevronRightIcon />
          </span>
        </div>
        <div {...props.api().getBranchContentProps(nodeProps())}>
          <div {...props.api().getBranchIndentGuideProps(nodeProps())} />
          <Index each={props.node.children}>
            {(childNode, index) => (
              <TreeNode node={childNode()} indexPath={[...props.indexPath, index]} api={props.api} />
            )}
          </Index>
        </div>
      </div>
    </Show>
  )
}

export default function Page() {
  const [collection, setCollection] = createSignal(initialCollection)

  const id = createUniqueId()
  const service = useMachine(tree.machine, () => ({
    id,
    collection: collection(),
    // Only files can be renamed, not folders
    canRename: (node: Node) => !node.children,
    onRenameComplete: (details: tree.RenameCompleteDetails) => {
      const node = collection().at(details.indexPath)
      if (!node) return
      setCollection(collection().replace(details.indexPath, { ...node, name: details.label }))
    },
  }))

  const api = createMemo(() => tree.connect(service, normalizeProps))

  return (
    <>
      <main class="tree-view">
        <div {...api().getRootProps()}>
          <h3 {...api().getLabelProps()}>My Documents (Renameable)</h3>
          <p style={{ "font-size": "14px", color: "#666", "margin-bottom": "10px" }}>
            Press F2 on any <strong>file</strong> to rename it (folders cannot be renamed).
          </p>
          <div style={{ display: "flex", gap: "10px", "margin-bottom": "10px" }}>
            <button onClick={() => api().collapse()}>Collapse All</button>
            <button onClick={() => api().expand()}>Expand All</button>
          </div>
          <div {...api().getTreeProps()}>
            <Index each={collection().rootNode.children}>
              {(node, index) => <TreeNode node={node()} indexPath={[index]} api={api} />}
            </Index>
          </div>
        </div>
      </main>

      <Toolbar controls={null}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
