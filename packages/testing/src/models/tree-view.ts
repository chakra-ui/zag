import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("tree-view", "root")
const node = partSelector("tree-view", "node")

/** Drives a tree view. Nodes, branches and leaves alike, are found by their text: see `TextMatch` */
export class TreeViewModel extends Model {
  static readonly anchor = root
  readonly component = "TreeView"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get label() {
    return this.find({ from: this.rootPart, name: "label", css: partSelector("tree-view", "label") })
  }

  get tree() {
    return this.find({ from: this.rootPart, name: "tree", css: partSelector("tree-view", "tree") })
  }

  get nodes() {
    return this.find({ from: this.tree, name: "nodes", css: node })
  }

  /** A node's row: a branch or a leaf */
  node(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({ from: this.tree, name: `node(${formatTextMatch(label)})`, css: node, text: label, ...options })
  }

  /** The input shown while a node is being renamed */
  get renameInput() {
    return this.find({ from: this.tree, name: "renameInput", css: partSelector("tree-view", "node-rename-input") })
  }

  protected parts() {
    return { root: this.rootPart, tree: this.tree, nodes: this.nodes }
  }

  // Actions

  /** A pointer on the node, with `modifiers` held to extend the selection; Enter on the focused node for keyboard */
  clickNode(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickNode",
      args: options.modifiers ? [label, { modifiers: options.modifiers }] : [label],
      options,
      run: async (interactionType) => {
        const target = this.node(label, options)
        if (interactionType === "keyboard") {
          await this.press({ target, interactionType })
          return
        }
        await this.waitFor(target)
        await this.driver.click(target, {
          interactionType,
          delay: options.delay,
          force: options.force,
          modifiers: options.modifiers,
        })
      },
    })
  }

  focusNode(label: TextMatch, options: TextMatchOptions = {}) {
    return this.act({
      name: "focusNode",
      args: [label],
      run: async () => {
        await this.waitFor(this.node(label, options))
        await this.driver.focus(this.node(label, options))
      },
    })
  }

  // Grabbers

  /** Texts of the selected nodes, in order */
  async grabSelectedNodes() {
    const nodes = await this.driver.snapshot(this.nodes)
    return nodes.filter((el) => el.attrs["aria-selected"] === "true").map((el) => el.text)
  }

  async grabFocusedNode(): Promise<string | null> {
    const nodes = await this.driver.snapshot(this.nodes)
    return nodes.find((el) => el.focused)?.text ?? null
  }

  // Assertions

  seeNode(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeNode",
      args: [label],
      check: async () => {
        const el = await this.first(this.node(label, options))
        return { pass: !!el?.visible, actual: el ? "node is hidden" : "node is not rendered" }
      },
    })
  }

  dontSeeNode(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeNode",
      args: [label],
      check: async () => ({ pass: !(await this.first(this.node(label, options)))?.visible, actual: "node is visible" }),
    })
  }

  seeNodeIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeNodeIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.node(label, options))
        return {
          pass: el?.attrs["aria-selected"] === "true",
          actual: `selected nodes are ${JSON.stringify(await this.grabSelectedNodes())}`,
        }
      },
    })
  }

  dontSeeNodeIsSelected(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeNodeIsSelected",
      args: [label],
      check: async () => {
        const el = await this.first(this.node(label, options))
        return {
          pass: !!el && el.attrs["aria-selected"] !== "true",
          actual: el ? "node is selected" : "node is not rendered",
        }
      },
    })
  }

  seeNodeIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeNodeIsFocused",
      args: [label],
      check: async () => ({
        pass: !!(await this.first(this.node(label, options)))?.focused,
        actual: `focused node is ${JSON.stringify(await this.grabFocusedNode())}`,
      }),
    })
  }

  dontSeeNodeIsFocused(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeNodeIsFocused",
      args: [label],
      check: async () => {
        const el = await this.first(this.node(label, options))
        return { pass: !!el && !el.focused, actual: el ? "node is focused" : "node is not rendered" }
      },
    })
  }

  /** The branch is expanded */
  seeNodeIsExpanded(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeNodeIsExpanded",
      args: [label],
      check: async () => {
        const expanded = (await this.first(this.node(label, options)))?.attrs["aria-expanded"]
        return { pass: expanded === "true", actual: `aria-expanded is ${expanded}` }
      },
    })
  }

  /** The branch is collapsed */
  dontSeeNodeIsExpanded(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeNodeIsExpanded",
      args: [label],
      check: async () => {
        const expanded = (await this.first(this.node(label, options)))?.attrs["aria-expanded"]
        return { pass: expanded === "false", actual: `aria-expanded is ${expanded}` }
      },
    })
  }

  /** The node is the one in the tab sequence */
  seeNodeIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seeNodeIsTabbable",
      args: [label],
      check: async () => {
        const tabIndex = (await this.first(this.node(label, options)))?.attrs.tabindex
        return { pass: tabIndex === "0", actual: `tabindex is ${tabIndex}` }
      },
    })
  }

  dontSeeNodeIsTabbable(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeeNodeIsTabbable",
      args: [label],
      check: async () => {
        const tabIndex = (await this.first(this.node(label, options)))?.attrs.tabindex
        return { pass: tabIndex != null && tabIndex !== "0", actual: `tabindex is ${tabIndex}` }
      },
    })
  }

  /** No branch in the tree is collapsed */
  seeAllBranchesAreExpanded() {
    return this.see({
      name: "seeAllBranchesAreExpanded",
      check: async () => {
        const collapsed = (await this.driver.snapshot(this.nodes)).filter((el) => el.attrs["aria-expanded"] === "false")
        return { pass: collapsed.length === 0, actual: `collapsed: ${JSON.stringify(collapsed.map((el) => el.text))}` }
      },
    })
  }

  dontSeeAllBranchesAreExpanded() {
    return this.see({
      name: "dontSeeAllBranchesAreExpanded",
      check: async () => {
        const collapsed = (await this.driver.snapshot(this.nodes)).filter((el) => el.attrs["aria-expanded"] === "false")
        return { pass: collapsed.length > 0, actual: "every branch is expanded" }
      },
    })
  }

  /** No branch in the tree is expanded */
  seeAllBranchesAreCollapsed() {
    return this.see({
      name: "seeAllBranchesAreCollapsed",
      check: async () => {
        const expanded = (await this.driver.snapshot(this.nodes)).filter((el) => el.attrs["aria-expanded"] === "true")
        return { pass: expanded.length === 0, actual: `expanded: ${JSON.stringify(expanded.map((el) => el.text))}` }
      },
    })
  }

  dontSeeAllBranchesAreCollapsed() {
    return this.see({
      name: "dontSeeAllBranchesAreCollapsed",
      check: async () => {
        const expanded = (await this.driver.snapshot(this.nodes)).filter((el) => el.attrs["aria-expanded"] === "true")
        return { pass: expanded.length > 0, actual: "every branch is collapsed" }
      },
    })
  }

  seeRenameInputIsFocused() {
    return this.see({
      name: "seeRenameInputIsFocused",
      check: async () => {
        const el = await this.first(this.renameInput)
        return { pass: !!el?.focused, actual: el ? "rename input is not focused" : "rename input is not rendered" }
      },
    })
  }

  dontSeeRenameInputIsFocused() {
    return this.see({
      name: "dontSeeRenameInputIsFocused",
      check: async () => ({ pass: !(await this.first(this.renameInput))?.focused, actual: "rename input is focused" }),
    })
  }

  seeRenameInputValue(value: string) {
    return this.see({
      name: "seeRenameInputValue",
      args: [value],
      check: async () => {
        const actual = (await this.first(this.renameInput))?.value
        return { pass: actual === value, actual: `rename input value is ${JSON.stringify(actual)}` }
      },
    })
  }
}
