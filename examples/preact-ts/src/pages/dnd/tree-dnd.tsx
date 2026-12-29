import * as dnd from "@zag-js/dnd"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/preact"
import * as tree from "@zag-js/tree-view"
import { ChevronRightIcon, FileIcon, FolderIcon, GripVerticalIcon } from "lucide-preact"
import type { JSX } from "preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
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
  treeApi: tree.Api
  dndApi: dnd.Api
}

const TreeNode = (props: TreeNodeProps): JSX.Element => {
  const { node, indexPath, treeApi, dndApi } = props
  const nodeProps = { indexPath, node }
  const nodeState = treeApi.getNodeState(nodeProps)

  return (
    <div {...treeApi.getNodeGroupProps(nodeProps)}>
      <div
        {...mergeProps(treeApi.getNodeProps(nodeProps), dndApi.getDropTargetProps({ value: node.id }), {
          className: styles.dropTarget,
        })}
      >
        <div
          {...dndApi.getDropIndicatorProps({ value: node.id, placement: "before" })}
          className={styles.dropIndicator}
          style={{ ["--depth" as string]: nodeState.depth }}
        />

        <div {...treeApi.getNodeCellProps(nodeProps)} className={styles.cell}>
          <span
            {...dndApi.getDragHandleProps({ value: node.id })}
            className={styles.dragHandle}
            role="button"
            aria-label={`Move ${node.name}`}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <GripVerticalIcon size={14} />
          </span>
          {nodeState.isBranch && (
            <span {...treeApi.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })}>
              <ChevronRightIcon size={14} />
            </span>
          )}
          {nodeState.isBranch ? <FolderIcon size={14} /> : <FileIcon size={14} />}
          <span {...treeApi.getNodeTextProps(nodeProps)}>{node.name}</span>
        </div>

        <div
          {...dndApi.getDropIndicatorProps({ value: node.id, placement: "after" })}
          className={styles.dropIndicator}
          style={{ ["--depth" as string]: nodeState.depth + (nodeState.expanded ? 1 : 0) }}
        />
      </div>

      {nodeState.isBranch && (
        <div {...treeApi.getNodeGroupContentProps(nodeProps)}>
          <div {...treeApi.getIndentGuideProps(nodeProps)} />
          {node.children?.map((childNode, index) => (
            <TreeNode
              key={childNode.id}
              node={childNode}
              indexPath={[...indexPath, index]}
              treeApi={treeApi}
              dndApi={dndApi}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default function Page() {
  const [collection, setCollection] = useState(() => createCollection(initialData))
  const [expandedValue, setExpandedValue] = useState<string[]>(["src", "public"])

  const treeService = useMachine(tree.machine, {
    id: useId(),
    collection,
    expandedValue,
    onExpandedChange(details) {
      setExpandedValue(details.expandedValue)
    },
  })
  const treeApi = tree.connect(treeService, normalizeProps)

  const dndService = useMachine(dnd.machine, {
    id: useId(),
    dropPlacements: ["before", "after", "on"],
    getValueText(value) {
      return collection.stringify(value) ?? value
    },
    canDrop(source, target, placement) {
      const sourcePath = collection.getIndexPath(source)
      const targetPath = collection.getIndexPath(target)
      // A folder can't go inside itself
      if (!sourcePath || !targetPath || collection.contains(sourcePath, targetPath)) return false

      // Files in a closed folder are hidden
      const parents = collection.getParentNodes(target)
      if (!parents.every((node) => expandedValue.includes(node.id))) return false

      const node = collection.at(targetPath)
      return placement !== "on" || (!!node && collection.isBranchNode(node))
    },
    onDrop({ source, target, placement }) {
      const sourcePath = collection.getIndexPath(source)
      const targetPath = collection.getIndexPath(target)
      if (!sourcePath || !targetPath) return

      // Right below an open folder is the start of its files
      const isInside = placement === "on" || (placement === "after" && expandedValue.includes(target))

      if (isInside) {
        setCollection(collection.move([sourcePath], [...targetPath, 0]))
        setExpandedValue((prev) => [...new Set([...prev, target])])
        return
      }

      const index = targetPath[targetPath.length - 1] + (placement === "after" ? 1 : 0)
      setCollection(collection.move([sourcePath], [...targetPath.slice(0, -1), index]))
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => treeApi.focus(source))
    },
  })
  const dndApi = dnd.connect(dndService, normalizeProps)

  return (
    <>
      <main className="tree-view">
        <div {...treeApi.getRootProps()}>
          <h3 {...treeApi.getLabelProps()}>File Explorer (Drag & Drop)</h3>
          <div {...dndApi.getRootProps()} className={styles.root}>
            <div {...treeApi.getTreeProps()}>
              {collection.rootNode.children?.map((node, index) => (
                <TreeNode key={node.id} node={node} indexPath={[index]} treeApi={treeApi} dndApi={dndApi} />
              ))}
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
