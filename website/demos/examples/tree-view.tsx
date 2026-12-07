import { normalizeProps, useMachine } from "@zag-js/react"
import * as tree from "@zag-js/tree-view"
import { useId, useState } from "react"
import type { IconType } from "react-icons"
import {
  LuCheck,
  LuChevronRight,
  LuFile,
  LuFileCode,
  LuFileImage,
  LuFileJson,
  LuFileText,
  LuFolder,
  LuFolderOpen,
  LuLoaderCircle,
  LuMinus,
  LuPencil,
  LuTrash2,
} from "react-icons/lu"
import styles from "../../styles/machines/tree-view.module.css"
import { Button, Controls, Log, Logs, Stack, show } from "./shared"

/** Spaced, so long lists of paths wrap */
const list = (value: string[] | undefined) =>
  value?.length ? value.join(", ") : show(null)

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

export interface FileNode {
  id: string
  name: string
  children?: FileNode[]
  childrenCount?: number
  disabled?: boolean
}

const createCollection = (children: FileNode[]) =>
  tree.collection<FileNode>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    rootNode: { id: "ROOT", name: "", children },
  })

const projectFiles: FileNode[] = [
  {
    id: "src",
    name: "src",
    children: [
      {
        id: "src/components",
        name: "components",
        children: [
          { id: "src/components/button.tsx", name: "button.tsx" },
          { id: "src/components/dialog.tsx", name: "dialog.tsx" },
          { id: "src/components/tree-view.tsx", name: "tree-view.tsx" },
        ],
      },
      {
        id: "src/hooks",
        name: "hooks",
        children: [{ id: "src/hooks/use-theme.ts", name: "use-theme.ts" }],
      },
      { id: "src/app.tsx", name: "app.tsx" },
      { id: "src/index.css", name: "index.css" },
    ],
  },
  {
    id: "public",
    name: "public",
    children: [
      { id: "public/favicon.svg", name: "favicon.svg" },
      { id: "public/robots.txt", name: "robots.txt" },
    ],
  },
  { id: "package.json", name: "package.json" },
  { id: "README.md", name: "README.md" },
  { id: "tsconfig.json", name: "tsconfig.json" },
]

export const projectCollection = createCollection(projectFiles)

const fileIcons: Record<string, IconType> = {
  ts: LuFileCode,
  tsx: LuFileCode,
  css: LuFileCode,
  json: LuFileJson,
  md: LuFileText,
  txt: LuFileText,
  svg: LuFileImage,
}

function NodeIcon(props: { node: FileNode; expanded: boolean }) {
  const { node, expanded } = props
  if (node.children || node.childrenCount != null) {
    const Icon = expanded ? LuFolderOpen : LuFolder
    return <Icon className={styles.Icon} data-folder="" />
  }
  const Icon = fileIcons[node.name.split(".").pop() ?? ""] ?? LuFile
  return <Icon className={styles.Icon} />
}

interface NodeViewProps {
  api: tree.Api
  node: FileNode
  indexPath: number[]
  /** Toggle branches from the chevron only */
  expandTrigger?: boolean
  checkbox?: boolean
  actions?: (node: FileNode, indexPath: number[]) => React.ReactNode
}

export function NodeView(props: NodeViewProps) {
  const { api, node, indexPath, expandTrigger, checkbox, actions } = props
  const nodeProps = { node, indexPath }
  const nodeState = api.getNodeState(nodeProps)

  const chevron = !nodeState.isBranch ? (
    <span className={styles.Chevron} />
  ) : expandTrigger ? (
    <span
      className={styles.Chevron}
      {...api.getNodeExpandTriggerProps(nodeProps)}
    >
      <LuChevronRight />
    </span>
  ) : (
    <span
      className={styles.Chevron}
      {...api.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })}
    >
      <LuChevronRight />
    </span>
  )

  const row = (
    <div className={styles.Node} {...api.getNodeProps(nodeProps)}>
      {chevron}
      {checkbox && (
        <span
          className={styles.Checkbox}
          {...api.getNodeCheckboxProps(nodeProps)}
        >
          {nodeState.checked === true && <LuCheck />}
          {nodeState.checked === "indeterminate" && <LuMinus />}
        </span>
      )}
      <div className={styles.Cell} {...api.getNodeCellProps(nodeProps)}>
        {nodeState.loading ? (
          <LuLoaderCircle className={styles.Spinner} />
        ) : (
          <NodeIcon node={node} expanded={nodeState.expanded} />
        )}
        {nodeState.renaming ? (
          <input
            className={styles.RenameInput}
            {...api.getNodeRenameInputProps(nodeProps)}
          />
        ) : (
          <span
            className={styles.NodeText}
            {...api.getNodeTextProps(nodeProps)}
          >
            {node.name}
          </span>
        )}
      </div>
      {actions && !nodeState.renaming && (
        <div className={styles.Actions} {...api.getNodeCellProps(nodeProps)}>
          {actions(node, indexPath)}
        </div>
      )}
    </div>
  )

  if (!nodeState.isBranch) return row

  return (
    <div {...api.getNodeGroupProps(nodeProps)}>
      {row}
      <div
        className={styles.NodeGroupContent}
        {...api.getNodeGroupContentProps(nodeProps)}
      >
        <div
          className={styles.IndentGuide}
          {...api.getIndentGuideProps(nodeProps)}
        />
        {node.children?.map((child, index) => (
          <NodeView
            key={child.id}
            {...props}
            node={child}
            indexPath={[...indexPath, index]}
          />
        ))}
      </div>
    </div>
  )
}

interface FileTreeProps extends Omit<NodeViewProps, "node" | "indexPath"> {
  label?: string
}

export function FileTree(props: FileTreeProps) {
  const { api, label = "Files", ...rest } = props
  const root = api.collection.rootNode as FileNode
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <h3 className={styles.Label} {...api.getLabelProps()}>
        {label}
      </h3>
      <div className={styles.Tree} {...api.getTreeProps()}>
        {root.children?.map((node, index) => (
          <NodeView
            key={node.id}
            api={api}
            node={node}
            indexPath={[index]}
            {...rest}
          />
        ))}
      </div>
    </div>
  )
}

function useTreeView(props: Partial<tree.Props<FileNode>> = {}) {
  const service = useMachine(tree.machine as tree.Machine<FileNode>, {
    id: useId(),
    collection: projectCollection,
    ...props,
  })
  return tree.connect(service, normalizeProps)
}

/* -----------------------------------------------------------------------------
 * Demos
 * -----------------------------------------------------------------------------*/

export function TreeViewControlled() {
  const [expandedValue, setExpandedValue] = useState<string[]>(["src"])
  const api = useTreeView({
    expandedValue,
    onExpandedChange: (details) => setExpandedValue(details.expandedValue),
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Log label="expandedValue" value={list(expandedValue)} />
      <Controls>
        <Button onClick={() => setExpandedValue(["src", "src/components"])}>
          Show components
        </Button>
        <Button onClick={() => setExpandedValue([])}>Collapse all</Button>
      </Controls>
    </Stack>
  )
}

export function TreeViewExpandedChange() {
  const [details, setDetails] = useState<tree.ExpandedChangeDetails>()
  const api = useTreeView({ onExpandedChange: setDetails })
  return (
    <Stack>
      <FileTree api={api} />
      <Logs>
        <Log label="expandedValue" value={list(details?.expandedValue)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

export function TreeViewSelectionChange() {
  const [details, setDetails] = useState<tree.SelectionChangeDetails>()
  const api = useTreeView({
    defaultExpandedValue: ["src"],
    onSelectionChange: setDetails,
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Logs>
        <Log label="selectedValue" value={list(details?.selectedValue)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

export function TreeViewExpandCollapse() {
  const api = useTreeView()
  return (
    <Stack>
      <FileTree api={api} />
      <Controls>
        <Button onClick={() => api.expand()}>Expand all</Button>
        <Button onClick={() => api.collapse()}>Collapse all</Button>
      </Controls>
    </Stack>
  )
}

export function TreeViewMultiple() {
  const [value, setValue] = useState<string[]>([])
  const api = useTreeView({
    selectionMode: "multiple",
    defaultExpandedValue: ["src", "src/components"],
    onSelectionChange: (details) => setValue(details.selectedValue),
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Log label="selectedValue" value={list(value)} />
    </Stack>
  )
}

export function TreeViewNoExpandOnClick() {
  const [value, setValue] = useState<string[]>([])
  const api = useTreeView({
    expandOnClick: false,
    onSelectionChange: (details) => setValue(details.selectedValue),
  })
  return (
    <Stack>
      <FileTree api={api} expandTrigger />
      <Log label="selectedValue" value={list(value)} />
    </Stack>
  )
}

const disabledCollection = createCollection([
  ...projectFiles.slice(0, 2),
  {
    id: "node_modules",
    name: "node_modules",
    disabled: true,
    children: [{ id: "node_modules/react", name: "react" }],
  },
  ...projectFiles.slice(2),
])

export function TreeViewDisabled() {
  const api = useTreeView({ collection: disabledCollection })
  return <FileTree api={api} />
}

export function TreeViewChecked() {
  const [details, setDetails] = useState<tree.CheckedChangeDetails>()
  const api = useTreeView({
    defaultCheckedValue: [],
    defaultExpandedValue: ["src", "src/components"],
    onCheckedChange: setDetails,
  })
  return (
    <Stack>
      <FileTree api={api} checkbox />
      <Logs>
        <Log label="checkedValue" value={list(details?.checkedValue)} />
        <Log label="reason" value={show(details?.reason)} />
      </Logs>
    </Stack>
  )
}

function useRenamableTree(props: Partial<tree.Props<FileNode>> = {}) {
  const [collection, setCollection] = useState(projectCollection)
  const api = useTreeView({
    collection,
    defaultExpandedValue: ["src", "src/components"],
    canRename: (node) => !node.children,
    onRenameComplete(details) {
      const node = collection.at(details.indexPath)
      if (!node) return
      setCollection(
        collection.replace(details.indexPath, { ...node, name: details.label }),
      )
    },
    ...props,
  })
  return { api, collection, setCollection }
}

export function TreeViewRename() {
  const [renaming, setRenaming] = useState<string>()
  const { api } = useRenamableTree({
    onRenameStart: (details) => setRenaming(details.value),
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Log label="onRenameStart" value={show(renaming)} />
      <Controls>
        <Button onClick={() => api.startRenaming("src/app.tsx")}>
          Rename app.tsx
        </Button>
      </Controls>
    </Stack>
  )
}

export function TreeViewBeforeRename() {
  const [result, setResult] = useState<string>()
  const { api, collection } = useRenamableTree({
    onBeforeRename(details) {
      const parent = collection.getParentNode(details.value)
      const siblings = parent?.children ?? []
      const taken = siblings.some(
        (node) => node.name === details.label && node.id !== details.value,
      )
      setResult(taken ? `"${details.label}" is taken` : `"${details.label}"`)
      return !taken
    },
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Log label="onBeforeRename" value={show(result)} />
    </Stack>
  )
}

const remoteFiles: Record<string, FileNode[]> = {
  src: [
    { id: "src/components", name: "components", childrenCount: 2 },
    { id: "src/app.tsx", name: "app.tsx" },
    { id: "src/index.css", name: "index.css" },
  ],
  "src/components": [
    { id: "src/components/button.tsx", name: "button.tsx" },
    { id: "src/components/dialog.tsx", name: "dialog.tsx" },
  ],
  public: [
    { id: "public/favicon.svg", name: "favicon.svg" },
    { id: "public/robots.txt", name: "robots.txt" },
  ],
}

const lazyCollection = createCollection([
  { id: "src", name: "src", childrenCount: 3 },
  { id: "public", name: "public", childrenCount: 2 },
  { id: "private", name: "private", childrenCount: 1 },
  { id: "package.json", name: "package.json" },
])

function fetchChildren(details: tree.LoadChildrenDetails<FileNode>) {
  const value = details.valuePath.join("/")
  return new Promise<FileNode[]>((resolve, reject) => {
    setTimeout(() => {
      const children = remoteFiles[value]
      if (children) resolve(children)
      else reject(new Error(`No access to ${value}`))
    }, 800)
  })
}

export function TreeViewLazy() {
  const [collection, setCollection] = useState(lazyCollection)
  const [error, setError] = useState<string>()
  const api = useTreeView({
    collection,
    loadChildren: fetchChildren,
    onLoadChildrenComplete: (details) => setCollection(details.collection),
    onLoadChildrenError: (details) =>
      setError(details.nodes.map((item) => item.error.message).join(", ")),
  })
  return (
    <Stack>
      <FileTree api={api} />
      <Log label="onLoadChildrenError" value={show(error)} />
    </Stack>
  )
}

export function TreeViewRowActions() {
  const [deleted, setDeleted] = useState<string[]>([])
  const { api, collection, setCollection } = useRenamableTree({
    canRename: () => true,
  })
  return (
    <Stack>
      <FileTree
        api={api}
        actions={(node, indexPath) => (
          <>
            <button
              type="button"
              className={styles.Action}
              tabIndex={-1}
              aria-label={`Rename ${node.name}`}
              onClick={(event) => {
                event.stopPropagation()
                api.startRenaming(node.id)
              }}
            >
              <LuPencil />
            </button>
            <button
              type="button"
              className={styles.Action}
              tabIndex={-1}
              aria-label={`Delete ${node.name}`}
              onClick={(event) => {
                event.stopPropagation()
                setCollection(collection.remove([indexPath]))
                setDeleted((prev) => [...prev, node.name])
              }}
            >
              <LuTrash2 />
            </button>
          </>
        )}
      />
      <Log label="deleted" value={list(deleted)} />
    </Stack>
  )
}

export const treeViewExamples = {
  TreeViewControlled,
  TreeViewExpandedChange,
  TreeViewSelectionChange,
  TreeViewExpandCollapse,
  TreeViewMultiple,
  TreeViewNoExpandOnClick,
  TreeViewDisabled,
  TreeViewChecked,
  TreeViewRename,
  TreeViewBeforeRename,
  TreeViewLazy,
  TreeViewRowActions,
}
