import { toggleTreeChecked } from "@zag-js/collection"
import type { Params } from "@zag-js/core"
import { createGuards, createMachine } from "@zag-js/core"
import { AnimationFrame, isFocusOutside } from "@zag-js/dom-query"
import { setElementValue } from "@zag-js/dom-query/form"
import { trackFocusRecovery } from "@zag-js/dom-query/popup"
import { addOrRemove, diff, toArray } from "@zag-js/utils/array"
import { isEqual } from "@zag-js/utils/object"
import { isArray } from "@zag-js/utils/guard"
import { collection } from "./tree-view.collection"
import * as dom from "./tree-view.dom"
import type {
  CheckedChangeReason,
  ExpandedChangeReason,
  SelectionChangeReason,
  TreeLoadingStatusMap,
  TreeViewSchema,
} from "./tree-view.types"
import { cancelLoading, expandBranches } from "./utils/expand-branch"
import { createTreeState } from "./utils/tree-state"
import { foldHiddenValues, getVisibleValue, getSelectableValues, isSelectable } from "./utils/visible-selection"
import { createTypeahead, findByText } from "@zag-js/utils/search"

const { and } = createGuards<TreeViewSchema>()

export const machine = createMachine<TreeViewSchema>({
  props({ props }) {
    return {
      selectionMode: "single",
      collection: collection.empty(),
      typeahead: true,
      expandOnClick: true,
      defaultExpandedValue: [],
      defaultSelectedValue: [],
      ...props,
    }
  },

  initialState() {
    return "idle"
  },

  context({ prop, bindable, getContext, getEvent, getRefs }) {
    return {
      expandedValue: bindable(() => ({
        defaultValue: prop("defaultExpandedValue"),
        value: prop("expandedValue"),
        isEqual,
        onChange(expandedValue) {
          const ctx = getContext()
          const focusedValue = ctx.get("focusedValue")
          const reason = getRefs().get("expandReason") ?? getEvent().src
          prop("onExpandedChange")?.({
            expandedValue,
            focusedValue,
            reason: reason as ExpandedChangeReason | undefined,
            get expandedNodes() {
              return prop("collection").findNodes(expandedValue)
            },
          })
        },
      })),
      selectedValue: bindable(() => ({
        defaultValue: prop("defaultSelectedValue"),
        value: prop("selectedValue"),
        isEqual,
        onChange(selectedValue) {
          const ctx = getContext()
          const focusedValue = ctx.get("focusedValue")
          prop("onSelectionChange")?.({
            selectedValue,
            focusedValue,
            reason: getEvent().src as SelectionChangeReason | undefined,
            get selectedNodes() {
              return prop("collection").findNodes(selectedValue)
            },
          })
        },
      })),
      focusedValue: bindable(() => ({
        defaultValue: prop("defaultFocusedValue") || null,
        value: prop("focusedValue"),
        onChange(focusedValue) {
          prop("onFocusChange")?.({
            focusedValue,
            get focusedNode() {
              return focusedValue ? prop("collection").findNode(focusedValue) : null
            },
          })
        },
      })),
      loadingStatus: bindable<TreeLoadingStatusMap>(() => ({
        defaultValue: {},
      })),
      checkedValue: bindable(() => ({
        defaultValue: prop("defaultCheckedValue") || [],
        value: prop("checkedValue"),
        isEqual,
        onChange(value) {
          const reason = getEvent().src as CheckedChangeReason | undefined
          prop("onCheckedChange")?.({ checkedValue: value, reason })
        },
      })),
      renamingValue: bindable<string | null>(() => ({
        sync: true,
        defaultValue: null,
      })),
    }
  },

  refs() {
    return {
      expandReason: undefined,
      treeState: createTreeState(),
      typeaheadState: createTypeahead(),
      pendingAborts: new Map(),
      focusNodeFrame: AnimationFrame.create(),
      renameSyncFrame: AnimationFrame.create(),
      renameFocusFrame: AnimationFrame.create(),
    }
  },

  computed: {
    isMultipleSelection: ({ prop }) => prop("selectionMode") === "multiple",
    isCheckboxMode: ({ prop }) => prop("checkedValue") !== undefined || prop("defaultCheckedValue") !== undefined,
    isTypingAhead: ({ refs }) => refs.get("typeaheadState").typing(),
    visibleTree: ({ prop, context, refs }) =>
      refs.get("treeState").visible(prop("collection"), context.get("expandedValue")),
    visibleNodes: ({ computed }) => computed("visibleTree").nodes,
    checkedStates: ({ prop, context, refs }) =>
      refs.get("treeState").checked(prop("collection"), context.get("checkedValue")),
  },

  on: {
    "EXPANDED.SET": {
      actions: ["setExpanded"],
    },
    "EXPANDED.CLEAR": {
      actions: ["clearExpanded"],
    },
    "EXPANDED.ALL": {
      actions: ["expandAllBranches"],
    },
    "BRANCH.EXPAND": {
      actions: ["expandBranches"],
    },
    "BRANCH.COLLAPSE": {
      actions: ["collapseBranches"],
    },
    "SELECTED.SET": {
      actions: ["setSelected"],
    },
    "SELECTED.ALL": [
      {
        guard: and("isMultipleSelection", "moveFocus"),
        actions: ["selectAllNodes", "focusTreeLastNode"],
      },
      {
        guard: "isMultipleSelection",
        actions: ["selectAllNodes"],
      },
    ],
    "SELECTED.CLEAR": {
      actions: ["clearSelected"],
    },
    "NODE.SELECT": {
      actions: ["selectNode"],
    },
    "NODE.DESELECT": {
      actions: ["deselectNode"],
    },
    "CHECKED.TOGGLE": {
      actions: ["toggleChecked"],
    },
    "CHECKED.SET": {
      actions: ["setChecked"],
    },
    "CHECKED.CLEAR": {
      actions: ["clearChecked"],
    },
    "NODE.FOCUS": {
      actions: ["setFocusedNode"],
    },
    "NODE.ARROW_DOWN": [
      {
        guard: and("isShiftKey", "isMultipleSelection"),
        actions: ["extendSelectionToNextNode", "focusTreeNextNode"],
      },
      {
        actions: ["focusTreeNextNode"],
      },
    ],
    "NODE.ARROW_UP": [
      {
        guard: and("isShiftKey", "isMultipleSelection"),
        actions: ["extendSelectionToPrevNode", "focusTreePrevNode"],
      },
      {
        actions: ["focusTreePrevNode"],
      },
    ],
    "NODE.ARROW_LEFT": [
      {
        guard: and("isBranchNode", "isBranchExpanded"),
        actions: ["collapseBranch"],
      },
      {
        actions: ["focusBranchNode"],
      },
    ],
    "NODE.ARROW_RIGHT": {
      guard: "isBranchNode",
      actions: ["expandBranch"],
    },
    "SIBLINGS.EXPAND": {
      actions: ["expandSiblingBranches"],
    },
    "NODE.HOME": [
      {
        guard: and("isShiftKey", "isMultipleSelection"),
        actions: ["extendSelectionToFirstNode", "focusTreeFirstNode"],
      },
      {
        actions: ["focusTreeFirstNode"],
      },
    ],
    "NODE.END": [
      {
        guard: and("isShiftKey", "isMultipleSelection"),
        actions: ["extendSelectionToLastNode", "focusTreeLastNode"],
      },
      {
        actions: ["focusTreeLastNode"],
      },
    ],
    "NODE.CLICK": [
      {
        guard: and("isCtrlKey", "isMultipleSelection"),
        actions: ["toggleNodeSelection"],
      },
      {
        guard: and("isShiftKey", "isMultipleSelection"),
        actions: ["extendSelectionToNode"],
      },
      {
        guard: and("isBranchNode", "expandOnClick"),
        actions: ["selectNode", "toggleBranchNode"],
      },
      {
        actions: ["selectNode"],
      },
    ],
    "EXPAND_TRIGGER.CLICK": {
      actions: ["toggleBranchNode"],
    },
    "TREE.TYPEAHEAD": {
      actions: ["focusMatchedNode"],
    },
  },

  effects: ["trackFocusRecovery"],

  exit: ["clearPendingAborts", "cancelFrames", "resetTypeahead"],

  states: {
    idle: {
      on: {
        "NODE.RENAME": {
          target: "renaming",
          actions: ["setRenamingValue"],
        },
      },
    },
    renaming: {
      exit: ["cancelRenameFrames"],
      entry: ["syncRenameInput", "focusRenameInput"],
      on: {
        "RENAME.SUBMIT": {
          guard: "isRenameLabelValid",
          target: "idle",
          actions: ["submitRenaming"],
        },
        "RENAME.CANCEL": {
          target: "idle",
          actions: ["cancelRenaming"],
        },
      },
    },
  },

  implementations: {
    guards: {
      isBranchNode: ({ event }) => !!event.isBranch,
      isBranchExpanded: ({ context, event }) => context.get("expandedValue").includes(event.id),
      isShiftKey: ({ event }) => event.shiftKey,
      isCtrlKey: ({ event }) => event.ctrlKey,
      isMultipleSelection: ({ prop }) => prop("selectionMode") === "multiple",
      moveFocus: ({ event }) => !!event.moveFocus,
      expandOnClick: ({ prop }) => !!prop("expandOnClick"),
      isRenameLabelValid: ({ event }) => event.label.trim() !== "",
    },

    effects: {
      trackFocusRecovery({ scope, prop, context }) {
        return trackFocusRecovery(() => dom.getTreeEl(scope), {
          getItemEls: () => dom.getEnabledNodeEls(scope),
          getFallbackEls({ itemEl, nearestEls }) {
            const value = itemEl?.dataset.value
            const collection = prop("collection")
            if (value == null || !collection.findNode(value)) return nearestEls
            // Collapsed: go to the branch that hides it
            return [dom.getNodeEl(scope, getVisibleValue(collection, context.get("expandedValue"), value))]
          },
        })
      },
    },

    actions: {
      resetTypeahead({ refs }) {
        refs.get("typeaheadState").reset()
      },
      selectNode({ context, event, prop }) {
        const value = (event.id || event.value) as string | string[] | undefined
        if (value == null) return
        const values = toArray(value).filter(Boolean)
        if (!values.length) return
        const last = values[values.length - 1]
        context.set("selectedValue", (prev) => {
          // `api.select` adds to a multiple selection; a click or Enter replaces it
          if (!event.additive || prop("selectionMode") !== "multiple") return [last]
          return Array.from(new Set([...prev, ...values]))
        })
      },
      deselectNode({ context, event }) {
        const value = toArray(event.id || event.value)
        context.set("selectedValue", (prev) => prev.filter((v) => !value.includes(v)))
      },
      setFocusedNode({ context, event }) {
        context.set("focusedValue", event.id)
      },
      toggleBranchNode({ context, event, action }) {
        const isExpanded = context.get("expandedValue").includes(event.id)
        action(isExpanded ? ["collapseBranch"] : ["expandBranch"])
      },
      expandBranch(params) {
        const { event } = params
        expandBranches(params, [event.id])
      },
      expandBranches(params) {
        const { context, event } = params
        const valuesToExpand = toArray(event.value)
        expandBranches(params, diff(valuesToExpand, context.get("expandedValue")))
      },
      collapseBranch({ context, event }) {
        context.set("expandedValue", (prev) => prev.filter((v) => v !== event.id))
      },
      collapseBranches(params) {
        const { context, event } = params
        const value = toArray(event.value)
        cancelLoading(params, value)
        context.set("expandedValue", (prev) => prev.filter((v) => !value.includes(v)))
      },
      setExpanded({ context, event }) {
        if (!isArray(event.value)) return
        context.set("expandedValue", event.value)
      },
      clearExpanded(params) {
        const { context, refs } = params
        cancelLoading(params, Array.from(refs.get("pendingAborts").keys()))
        context.set("expandedValue", [])
      },
      setSelected({ context, event }) {
        if (!isArray(event.value)) return
        context.set("selectedValue", event.value)
      },
      clearSelected({ context }) {
        context.set("selectedValue", [])
      },
      focusTreeFirstNode(params) {
        const { prop, scope, refs, computed } = params
        const collection = prop("collection")
        const firstNode = computed("visibleTree").getFirstNode()
        if (!firstNode) return
        const firstValue = collection.getNodeValue(firstNode)
        const scrolled = scrollToNode(params, firstValue)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, firstValue))
        else dom.focusNode(scope, firstValue)
      },
      focusTreeLastNode(params) {
        const { prop, scope, refs, computed } = params
        const collection = prop("collection")
        const lastNode = computed("visibleTree").getLastNode()
        if (!lastNode) return
        const lastValue = collection.getNodeValue(lastNode)
        const scrolled = scrollToNode(params, lastValue)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, lastValue))
        else dom.focusNode(scope, lastValue)
      },
      focusTreeNextNode(params) {
        const { event, prop, scope, refs, computed } = params
        const collection = prop("collection")
        const nextNode = computed("visibleTree").getNextNode(event.id)
        if (!nextNode) return
        const nextValue = collection.getNodeValue(nextNode)
        const scrolled = scrollToNode(params, nextValue)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, nextValue))
        else dom.focusNode(scope, nextValue)
      },
      focusTreePrevNode(params) {
        const { event, prop, scope, refs, computed } = params
        const collection = prop("collection")
        const prevNode = computed("visibleTree").getPreviousNode(event.id)
        if (!prevNode) return
        const prevValue = collection.getNodeValue(prevNode)
        const scrolled = scrollToNode(params, prevValue)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, prevValue))
        else dom.focusNode(scope, prevValue)
      },
      focusBranchNode(params) {
        const { event, prop, scope, refs } = params
        const collection = prop("collection")
        const parentNode = collection.getParentNode(event.id)
        const parentValue = parentNode ? collection.getNodeValue(parentNode) : undefined
        if (!parentValue) return
        const scrolled = scrollToNode(params, parentValue)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, parentValue))
        else dom.focusNode(scope, parentValue)
      },
      selectAllNodes({ context, prop }) {
        context.set("selectedValue", getSelectableValues(prop("collection")))
      },
      focusMatchedNode(params) {
        const { context, prop, refs, event, scope, computed } = params
        const collection = prop("collection")
        const values = computed("visibleNodes")
          .filter(({ node }) => !collection.getNodeDisabled(node))
          .map(({ node }) => collection.getNodeValue(node))
        const value = findByText(values, refs.get("typeaheadState").type(event.key), {
          activeIndex: values.indexOf(context.get("focusedValue")!),
          itemToString: (value) => collection.stringifyNode(collection.findNode(value)!) ?? "",
        })

        if (!value) return
        const scrolled = scrollToNode(params, value)
        if (scrolled) refs.get("focusNodeFrame").request(() => dom.focusNode(scope, value))
        else dom.focusNode(scope, value)
      },
      toggleNodeSelection({ context, event }) {
        const selectedValue = addOrRemove(context.get("selectedValue"), event.id)
        context.set("selectedValue", selectedValue)
      },
      expandAllBranches(params) {
        const { context, prop } = params
        const branchValues = prop("collection").getBranchValues()
        const valuesToExpand = diff(branchValues, context.get("expandedValue"))
        expandBranches(params, valuesToExpand)
      },
      expandSiblingBranches(params) {
        const { context, event, prop } = params
        const collection = prop("collection")

        const indexPath = collection.getIndexPath(event.id)
        if (!indexPath) return

        const nodes = collection.getSiblingNodes(indexPath)
        const values = nodes
          .filter((node) => collection.isBranchNode(node))
          .map((node) => collection.getNodeValue(node))

        const valuesToExpand = diff(values, context.get("expandedValue"))
        expandBranches(params, valuesToExpand)
      },
      extendSelectionToNode(params) {
        const { context, event, prop, computed } = params
        const visibleTree = computed("visibleTree")
        const firstNode = visibleTree.getFirstNode()
        const anchorValue = getSelectionAnchor(params) ?? (firstNode && prop("collection").getNodeValue(firstNode))
        if (anchorValue == null) return

        const targetValue = event.id
        const anchor = visibleTree.getIndex(anchorValue)
        const target = visibleTree.getIndex(targetValue)
        if (target == null) return
        if (anchor == null || anchor === target) {
          context.set("selectedValue", [targetValue])
          return
        }

        const between = Array.from(visibleTree.values()).slice(Math.min(anchor, target) + 1, Math.max(anchor, target))
        const values = [anchorValue, targetValue, ...between]
        context.set(
          "selectedValue",
          values.filter((value) => isSelectable(prop("collection"), value)),
        )
      },
      extendSelectionToNextNode(params) {
        const { context, event, prop, computed } = params
        const collection = prop("collection")
        const nextNode = computed("visibleTree").getNextNode(event.id)
        if (!nextNode) return

        const nextValue = collection.getNodeValue(nextNode)
        if (nextValue == null) return

        const values = new Set(foldHiddenSelection(params, [event.id, nextValue]))

        if (values.has(event.id) && values.has(nextValue)) {
          values.delete(event.id)
        } else if (!values.has(nextValue)) {
          values.add(nextValue)
        }

        context.set("selectedValue", Array.from(values))
      },
      extendSelectionToPrevNode(params) {
        const { context, event, prop, computed } = params
        const collection = prop("collection")
        const prevNode = computed("visibleTree").getPreviousNode(event.id)
        if (!prevNode) return

        const prevValue = collection.getNodeValue(prevNode)
        if (prevValue == null) return

        const values = new Set(foldHiddenSelection(params, [event.id, prevValue]))

        if (values.has(event.id) && values.has(prevValue)) {
          values.delete(event.id)
        } else if (!values.has(prevValue)) {
          values.add(prevValue)
        }

        context.set("selectedValue", Array.from(values))
      },
      extendSelectionToFirstNode(params) {
        const { context, computed, prop } = params
        const currentSelection = getSelectionAnchor(params)
        const values: string[] = []

        for (const nodeValue of computed("visibleTree").values()) {
          if (isSelectable(prop("collection"), nodeValue)) values.push(nodeValue)
          if (nodeValue === currentSelection) break
        }

        context.set("selectedValue", values)
      },
      extendSelectionToLastNode(params) {
        const { context, computed, prop } = params
        const currentSelection = getSelectionAnchor(params)
        const values: string[] = []
        let current = false

        for (const nodeValue of computed("visibleTree").values()) {
          if (nodeValue === currentSelection) current = true
          if (current && isSelectable(prop("collection"), nodeValue)) values.push(nodeValue)
        }

        context.set("selectedValue", values)
      },
      clearPendingAborts({ refs }) {
        const aborts = refs.get("pendingAborts")
        aborts.forEach((abort) => abort.abort())
        aborts.clear()
      },
      toggleChecked({ context, event, prop }) {
        const collection = prop("collection")
        context.set("checkedValue", (prev) =>
          event.isBranch ? toggleTreeChecked(collection, prev, event.value) : addOrRemove(prev, event.value),
        )
      },
      setChecked({ context, event }) {
        context.set("checkedValue", event.value)
      },
      clearChecked({ context }) {
        context.set("checkedValue", [])
      },
      setRenamingValue({ context, event, prop }) {
        context.set("renamingValue", event.value)

        const onRenameStartFn = prop("onRenameStart")
        if (onRenameStartFn) {
          const collection = prop("collection")
          const indexPath = collection.getIndexPath(event.value)
          if (indexPath) {
            const node = collection.at(indexPath)
            if (node) {
              onRenameStartFn({
                value: event.value,
                node,
                indexPath,
              })
            }
          }
        }
      },
      submitRenaming({ context, event, prop, scope }) {
        const renamingValue = context.get("renamingValue")
        if (!renamingValue) return

        const collection = prop("collection")
        const indexPath = collection.getIndexPath(renamingValue)
        if (!indexPath) return

        const trimmedLabel = event.label.trim()

        const onBeforeRenameFn = prop("onBeforeRename")
        if (onBeforeRenameFn) {
          const details = {
            value: renamingValue,
            label: trimmedLabel,
            indexPath,
          }
          const shouldRename = onBeforeRenameFn(details)
          if (!shouldRename) {
            context.set("renamingValue", null)
            dom.focusNode(scope, renamingValue)
            return
          }
        }

        prop("onRenameComplete")?.({
          value: renamingValue,
          label: trimmedLabel,
          indexPath,
        })

        context.set("renamingValue", null)
        dom.focusNode(scope, renamingValue)
      },
      cancelRenaming({ context, scope }) {
        const renamingValue = context.get("renamingValue")
        context.set("renamingValue", null)
        if (renamingValue) {
          dom.focusNode(scope, renamingValue)
        }
      },
      syncRenameInput({ context, scope, prop, refs }) {
        refs.get("renameSyncFrame").request(() => {
          const renamingValue = context.get("renamingValue")
          if (!renamingValue) return

          const collection = prop("collection")
          const node = collection.findNode(renamingValue)
          if (!node) return

          const label = collection.stringifyNode(node)

          const inputEl = dom.getRenameInputEl(scope, renamingValue)
          setElementValue(inputEl, label)
        })
      },
      focusRenameInput({ context, scope, refs }) {
        const focusedEl = scope.getActiveElement()
        const containers = [dom.getTreeEl(scope)]
        refs.get("renameFocusFrame").request(() => {
          const activeEl = scope.getActiveElement()
          if (activeEl !== focusedEl && isFocusOutside(activeEl, containers)) return
          const renamingValue = context.get("renamingValue")
          if (!renamingValue) return

          const inputEl = dom.getRenameInputEl(scope, renamingValue)
          if (!inputEl) return
          inputEl.focus()
          inputEl.select()
        })
      },
      cancelRenameFrames({ refs }) {
        refs.get("renameSyncFrame").cancel()
        refs.get("renameFocusFrame").cancel()
      },
      cancelFrames({ refs }) {
        refs.get("focusNodeFrame").cancel()
        refs.get("renameSyncFrame").cancel()
        refs.get("renameFocusFrame").cancel()
      },
    },
  },
})

function getSelectionAnchor({ context, prop }: Params<TreeViewSchema>) {
  const anchor = context.get("selectedValue")[0]
  if (anchor == null) return
  return getVisibleValue(prop("collection"), context.get("expandedValue"), anchor)
}

function foldHiddenSelection({ context, prop }: Params<TreeViewSchema>, nodes: string[]) {
  const expandedValue = context.get("expandedValue")
  return nodes.reduce(
    (selected, node) => foldHiddenValues(prop("collection"), expandedValue, selected, node),
    context.get("selectedValue"),
  )
}

function scrollToNode(params: Params<TreeViewSchema>, value: string): boolean {
  const { prop, scope, computed } = params
  const scrollToIndexFn = prop("scrollToIndexFn")
  if (!scrollToIndexFn) return false

  const visibleTree = computed("visibleTree")
  const index = visibleTree.getIndex(value)
  if (index == null) return false

  const { node, indexPath } = visibleTree.getNode(value)!
  scrollToIndexFn({
    index,
    node,
    indexPath,
    getElement: () => dom.getNodeEl(scope, value),
  })
  return true
}
