import { normalizeProps, useMachine } from "@zag-js/react"
import * as tree from "@zag-js/tree-view"
import { useId } from "react"
import {
  FileTree,
  projectCollection,
  type FileNode,
} from "./examples/tree-view"

interface TreeViewProps extends Omit<
  tree.Props<FileNode>,
  "id" | "collection"
> {}

export function TreeView(props: TreeViewProps) {
  const service = useMachine(tree.machine as tree.Machine<FileNode>, {
    id: useId(),
    collection: projectCollection,
    defaultExpandedValue: ["src", "src/components"],
    ...props,
  })

  const api = tree.connect(service, normalizeProps)

  return <FileTree api={api} />
}
