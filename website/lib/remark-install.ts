import { visit } from "unist-util-visit"
import { parseInstallBlock } from "./package-manager"

const shellLanguages = [undefined, null, "", "bash", "sh", "shell"]

/** Turns code blocks of install commands into package manager tabs */
export function remarkInstall() {
  return (tree: any) => {
    visit(tree, "code", (node: any, index, parent: any) => {
      if (!parent || index === undefined) return
      if (!shellLanguages.includes(node.lang)) return

      const commands = parseInstallBlock(node.value)
      if (!commands) return

      parent.children[index] = {
        type: "mdxJsxFlowElement",
        name: "InstallTabs",
        attributes: [
          {
            type: "mdxJsxAttribute",
            name: "command",
            value: commands.join("\n"),
          },
        ],
        children: [],
      }
    })
  }
}
