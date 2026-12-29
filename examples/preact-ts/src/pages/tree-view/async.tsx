import { normalizeProps, useMachine } from "@zag-js/preact"
import * as tree from "@zag-js/tree-view"
import { ChevronRightIcon, FileIcon, FolderIcon, LoaderCircleIcon } from "lucide-preact"
import type { JSX } from "preact"
import { useId, useState } from "preact/hooks"
import "@styles/tree-view.css"

interface Node {
  id: string
  name: string
  children?: Node[]
  childrenCount?: number
}

const apiResult = {
  node_modules: [
    { id: "zag-js", name: "zag-js" },
    { id: "pandacss", name: "panda" },
    { id: "@types", name: "@types", childrenCount: 2 },
  ],
  "node_modules/@types": [
    { id: "@types/react", name: "react" },
    { id: "@types/react-dom", name: "react-dom" },
  ],
  src: [
    { id: "src/app.tsx", name: "app.tsx" },
    { id: "src/index.ts", name: "index.ts" },
  ],
  private: [{ id: "private/secrets.txt", name: "secrets.txt" }],
}

// Fails once, then loads
let privateAttempts = 0

function loadChildren(details: tree.LoadChildrenDetails<Node>): Promise<Node[]> {
  const value = details.valuePath.join("/")
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (value === "private" && privateAttempts++ === 0) {
        reject(new Error("Couldn't load private"))
        return
      }
      resolve(apiResult[value as keyof typeof apiResult] ?? [])
    }, 1200)
  })
}

const initCollection = tree.collection<Node>({
  nodeToValue: (node) => node.id,
  nodeToString: (node) => node.name,
  rootNode: {
    id: "ROOT",
    name: "",
    children: [
      { id: "node_modules", name: "node_modules", childrenCount: 3 },
      { id: "src", name: "src", childrenCount: 2 },
      { id: "private", name: "private", childrenCount: 1 },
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
  api: tree.Api
}

const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const { node, indexPath, api } = props

  const nodeProps = { indexPath, node }
  const nodeState = api.getNodeState(nodeProps)

  return (
    <div {...api.getNodeGroupProps(nodeProps)}>
      <div {...api.getNodeProps(nodeProps)}>
        <div {...api.getNodeCellProps(nodeProps)}>
          {nodeState.isBranch ? <FolderIcon /> : <FileIcon />}
          <span {...api.getNodeTextProps(nodeProps)}>{node.name}</span>
          {nodeState.loading && <LoaderCircleIcon className="tree-view-spinner" aria-hidden />}
          {nodeState.isBranch && (
            <span {...api.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })}>
              <ChevronRightIcon />
            </span>
          )}
        </div>
      </div>
      {nodeState.isBranch && (
        <div {...api.getNodeGroupContentProps(nodeProps)}>
          <div {...api.getIndentGuideProps(nodeProps)} />
          {node.children?.map((childNode, index) => (
            <TreeNode key={childNode.id} node={childNode} indexPath={[...indexPath, index]} api={api} />
          ))}
        </div>
      )}
    </div>
  )
}

export default function Page() {
  const [collection, setCollection] = useState(initCollection)
  const [error, setError] = useState("")

  const service = useMachine(tree.machine, {
    id: useId(),
    collection,
    loadChildren,
    onLoadChildrenComplete({ collection }) {
      setCollection(collection)
      setError("")
    },
    onLoadChildrenError({ nodes }) {
      setError(nodes.map((item) => item.error.message).join(", "))
    },
  })

  const api = tree.connect(service, normalizeProps)

  return (
    <main className="tree-view">
      <div {...api.getRootProps()}>
        <h3 {...api.getLabelProps()}>My Documents</h3>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => api.collapse()}>Collapse All</button>
          <button onClick={() => api.expand()}>Expand All</button>
          <button onClick={() => api.expand(["node_modules"])}>Expand node_modules</button>
          <button onClick={() => api.collapse(["node_modules"])}>Collapse node_modules</button>
        </div>
        <div {...api.getTreeProps()}>
          {collection.rootNode.children?.map((node, index) => (
            <TreeNode key={node.id} node={node} indexPath={[index]} api={api} />
          ))}
        </div>
        <p role="status">{error}</p>
      </div>
    </main>
  )
}
