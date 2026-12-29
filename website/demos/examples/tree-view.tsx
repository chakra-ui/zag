import * as dnd from "@zag-js/dnd"
import {
  mergeProps,
  normalizeProps,
  useMachine,
  type PropTypes,
} from "@zag-js/react"
import * as tree from "@zag-js/tree-view"
import { createFilter } from "@zag-js/utils/search"
import { ListVirtualizer } from "@zag-js/virtualizer"
import {
  useCallback,
  useEffect,
  useId,
  useState,
  useSyncExternalStore,
} from "react"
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
  LuGripVertical,
  LuLoaderCircle,
  LuMinus,
  LuPencil,
  LuTrash2,
} from "react-icons/lu"
import styles from "../../styles/machines/tree-view.module.css"
import { Button, Controls, Log, Logs, Stack, show } from "./shared"

function ListLog(props: { label: string; value: string[] | undefined }) {
  const { label, value } = props
  return (
    <Log
      truncate
      label={value?.length ? `${label} (${value.length})` : label}
      value={value?.length ? value.join(", ") : show(null)}
    />
  )
}

/* -----------------------------------------------------------------------------
 * Shared parts
 * -----------------------------------------------------------------------------*/

export interface FileNode {
  id: string
  name: string
  children?: FileNode[]
  childrenCount?: number
  disabled?: boolean
  href?: string
}

const createCollection = (children: FileNode[]) =>
  tree.collection<FileNode>({
    nodeToValue: (node) => node.id,
    nodeToString: (node) => node.name,
    // An emptied folder is still a folder
    nodeToChildrenCount: (node) => node.childrenCount ?? node.children?.length,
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
  /** Drag rows by a handle */
  dndApi?: dnd.Api
  actions?: (node: FileNode, indexPath: number[]) => React.ReactNode
}

/** One row, without its children */
function NodeRow(props: NodeViewProps) {
  const { api, node, indexPath, expandTrigger, checkbox, dndApi, actions } =
    props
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

  const Row = node.href ? "a" : "div"

  return (
    <Row
      href={node.href}
      className={styles.Node}
      {...mergeProps(
        api.getNodeProps(nodeProps),
        dndApi?.getDropTargetProps({ value: node.id }),
      )}
      data-dragging={dndApi?.dragValues.includes(node.id) ? "" : undefined}
    >
      {dndApi && (
        <div
          className={styles.DropIndicator}
          {...dndApi.getDropIndicatorProps({
            value: node.id,
            placement: "before",
          })}
        />
      )}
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
      {dndApi && (
        <div {...api.getNodeCellProps(nodeProps)}>
          <span
            className={styles.DragHandle}
            {...dndApi.getDragHandleProps({ value: node.id })}
            role="button"
            aria-label={`Move ${node.name}`}
            tabIndex={-1}
            onClick={(event) => event.stopPropagation()}
          >
            <LuGripVertical />
          </span>
        </div>
      )}
      {dndApi && (
        <div
          className={styles.DropIndicator}
          {...dndApi.getDropIndicatorProps({
            value: node.id,
            placement: "after",
          })}
          style={
            {
              "--depth": nodeState.depth + (nodeState.expanded ? 1 : 0),
            } as React.CSSProperties
          }
        />
      )}
    </Row>
  )
}

export function NodeView(props: NodeViewProps) {
  const { api, node, indexPath } = props
  const nodeProps = { node, indexPath }

  if (!api.getNodeState(nodeProps).isBranch) return <NodeRow {...props} />

  return (
    <div {...api.getNodeGroupProps(nodeProps)}>
      <NodeRow {...props} />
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
      <ListLog label="expandedValue" value={expandedValue} />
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
        <ListLog label="expandedValue" value={details?.expandedValue} />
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
        <ListLog label="selectedValue" value={details?.selectedValue} />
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
      <ListLog label="selectedValue" value={value} />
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
      <ListLog label="selectedValue" value={value} />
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
        <ListLog label="checkedValue" value={details?.checkedValue} />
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
      <ListLog label="deleted" value={deleted} />
    </Stack>
  )
}

export function TreeViewDragAndDrop() {
  const [collection, setCollection] = useState(projectCollection)
  const [expandedValue, setExpandedValue] = useState(["src"])
  const [drop, setDrop] = useState<dnd.DropDetails>()

  const api = useTreeView({
    collection,
    expandedValue,
    onExpandedChange: (details) => setExpandedValue(details.expandedValue),
  })

  const service = useMachine(dnd.machine, {
    id: useId(),
    dropPlacements: ["before", "after", "on"],
    getValueText: (value) => collection.stringify(value) ?? value,
    canDrop(source, target, placement) {
      const from = collection.getIndexPath(source)
      const to = collection.getIndexPath(target)
      // A folder can't go inside itself
      if (!from || !to || collection.contains(from, to)) return false

      // Files in a closed folder are hidden
      const parents = collection.getParentNodes(target)
      if (!parents.every((node) => expandedValue.includes(node.id)))
        return false

      const node = collection.at(to)
      return placement !== "on" || (!!node && collection.isBranchNode(node))
    },
    onDrop(details) {
      const { source, target, placement } = details
      const from = collection.getIndexPath(source)
      const to = collection.getIndexPath(target)
      if (!from || !to) return

      // Right below an open folder is the start of its files
      const isInside =
        placement === "on" ||
        (placement === "after" && expandedValue.includes(target))

      if (isInside) {
        setCollection(collection.move([from], [...to, 0]))
        setExpandedValue((prev) => [...new Set([...prev, target])])
      } else {
        const index = to[to.length - 1] + (placement === "after" ? 1 : 0)
        setCollection(collection.move([from], [...to.slice(0, -1), index]))
      }
      setDrop(details)
    },
    onDragEnd({ source }) {
      // Once the row has moved
      requestAnimationFrame(() => api.focus(source))
    },
  })
  const dndApi = dnd.connect(service, normalizeProps)

  return (
    <Stack>
      <div {...dndApi.getRootProps()}>
        <FileTree api={api} dndApi={dndApi} />
      </div>
      <Log
        truncate
        label="onDrop"
        value={
          drop ? `${drop.source} ${drop.placement} ${drop.target}` : show(null)
        }
      />
      <Controls>
        <Button
          disabled={!drop}
          onClick={() => {
            setCollection(projectCollection)
            setExpandedValue(["src"])
            setDrop(undefined)
          }}
        >
          Reset
        </Button>
      </Controls>
    </Stack>
  )
}

export function TreeViewMultiDrag() {
  const [collection, setCollection] = useState(projectCollection)
  const [expandedValue, setExpandedValue] = useState(["src", "public"])
  const [selectedValue, setSelectedValue] = useState([
    "src/app.tsx",
    "src/index.css",
  ])
  const [moved, setMoved] = useState<string[]>()

  const api = useTreeView({
    collection,
    expandedValue,
    onExpandedChange: (details) => setExpandedValue(details.expandedValue),
    selectionMode: "multiple",
    selectedValue,
    onSelectionChange: (details) => setSelectedValue(details.selectedValue),
  })

  const getPaths = (values: string[]) =>
    values.flatMap((value) => {
      const indexPath = collection.getIndexPath(value)
      return indexPath ? [indexPath] : []
    })

  const service = useMachine(dnd.machine, {
    id: useId(),
    dropPlacements: ["on"],
    selectedValues: selectedValue,
    getValueText: (value) => collection.stringify(value) ?? value,
    canDrop(source, target) {
      const to = collection.getIndexPath(target)
      const node = to && collection.at(to)
      if (!node || !collection.isBranchNode(node)) return false

      // No folder being dragged can go inside itself
      const values = selectedValue.includes(source) ? selectedValue : [source]
      return getPaths(values).every((path) => !collection.contains(path, to))
    },
    onDrop({ values, target }) {
      const to = collection.getIndexPath(target)
      if (!to) return
      setCollection(collection.move(getPaths(values), [...to, 0]))
      setExpandedValue((prev) => [...new Set([...prev, target])])
      setMoved(values)
    },
    onDragEnd({ source }) {
      // Once the rows have moved
      requestAnimationFrame(() => api.focus(source))
    },
  })
  const dndApi = dnd.connect(service, normalizeProps)

  return (
    <Stack>
      <div {...dndApi.getRootProps()}>
        <FileTree api={api} dndApi={dndApi} />
      </div>
      <ListLog label="onDrop values" value={moved} />
    </Stack>
  )
}

const { contains } = createFilter({ sensitivity: "base" })

export function TreeViewFilter() {
  const [query, setQuery] = useState("")
  const [collection, setCollection] = useState(projectCollection)
  const [expandedValue, setExpandedValue] = useState<string[]>([])

  const api = useTreeView({
    collection,
    expandedValue,
    onExpandedChange: (details) => setExpandedValue(details.expandedValue),
  })

  function filter(value: string) {
    setQuery(value)

    if (!value) {
      setCollection(projectCollection)
      setExpandedValue([])
      return
    }

    const matches = projectCollection.filter((node) =>
      contains(node.name, value),
    )
    setCollection(matches)
    setExpandedValue(matches.getBranchValues())
  }

  const isEmpty = !collection.rootNode.children?.length

  return (
    <Stack>
      <div className={styles.Filter}>
        <input
          type="search"
          className={styles.FilterInput}
          aria-label="Filter files"
          placeholder="Filter files"
          value={query}
          onChange={(event) => filter(event.currentTarget.value)}
        />
        <FileTree api={api} />
        <p className={styles.Empty} role="status">
          {isEmpty ? "No files match" : null}
        </p>
      </div>
    </Stack>
  )
}

const pageCollection = createCollection([
  {
    id: "usage",
    name: "Usage",
    children: [
      { id: "links", name: "Links", href: "#links" },
      { id: "filtering", name: "Filtering", href: "#filtering" },
      { id: "renaming", name: "Renaming", href: "#renaming" },
    ],
  },
  { id: "styling", name: "Styling", href: "#styling" },
  { id: "api-reference", name: "API Reference", href: "#api-reference" },
  { id: "accessibility", name: "Accessibility", href: "#accessibility" },
])

export function TreeViewLinks() {
  const api = useTreeView({
    collection: pageCollection,
    defaultExpandedValue: ["usage"],
  })
  return <FileTree api={api} label="On this page" />
}

const largeCollection = createCollection(
  Array.from({ length: 200 }, (_, folder) => ({
    id: `folder-${folder + 1}`,
    name: `folder-${folder + 1}`,
    children: Array.from({ length: 50 }, (_, file) => ({
      id: `folder-${folder + 1}/file-${file + 1}.ts`,
      name: `file-${file + 1}.ts`,
    })),
  })),
)

function useListVirtualizer(count: number) {
  const id = useId()
  const [virtualizer] = useState(
    () =>
      new ListVirtualizer<PropTypes>({
        id,
        normalizeProps,
        count,
        itemSize: 30,
        overscan: 6,
        observeScrollElementSize: true,
        // Rows carry their own tree semantics
        aria: false,
      }),
  )
  useSyncExternalStore(
    virtualizer.subscribe,
    virtualizer.getSnapshot,
    virtualizer.getSnapshot,
  )
  const ref = useCallback(
    (element: HTMLElement | null) => {
      if (element) virtualizer.init(element)
    },
    [virtualizer],
  )
  useEffect(() => virtualizer.updateOptions({ count }), [virtualizer, count])
  useEffect(() => () => virtualizer.destroy(), [virtualizer])
  return { virtualizer, ref }
}

export function TreeViewVirtualized() {
  const api = useTreeView({
    collection: largeCollection,
    defaultExpandedValue: ["folder-1"],
    scrollToIndexFn(details) {
      virtualizer.scrollToIndex(details.index, { align: "auto" })
    },
  })

  const visibleNodes = api.getVisibleNodes()
  const { virtualizer, ref } = useListVirtualizer(visibleNodes.length)

  return (
    <Stack>
      <div className={styles.Root} {...api.getRootProps()}>
        <h3 className={styles.Label} {...api.getLabelProps()}>
          Files
        </h3>
        <div
          ref={ref}
          className={`${styles.Tree} ${styles.VirtualTree}`}
          {...mergeProps(virtualizer.getRootProps(), api.getTreeProps())}
        >
          <div {...virtualizer.getContentProps()}>
            {virtualizer.getVirtualItems().map((virtualItem) => {
              const nodeProps = visibleNodes[virtualItem.index]
              if (!nodeProps) return null
              return (
                <div
                  key={nodeProps.node.id}
                  {...virtualizer.getItemProps(virtualItem)}
                >
                  <NodeRow api={api} {...nodeProps} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <Log label="rows" value={visibleNodes.length.toLocaleString("en-US")} />
      <Controls>
        <Button onClick={() => api.expand()}>Expand all</Button>
        <Button onClick={() => api.collapse()}>Collapse all</Button>
      </Controls>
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
  TreeViewDragAndDrop,
  TreeViewMultiDrag,
  TreeViewFilter,
  TreeViewLinks,
  TreeViewVirtualized,
}
