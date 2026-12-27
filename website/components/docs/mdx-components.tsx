import { Blockquote } from "components/ui/blockquote"
import { AnatomyTabs } from "./anatomy-tabs"
import { Code } from "components/ui/code"
import {
  components as allComponents,
  snippets as allSnippets,
  utilities as allUtilities,
  getSnippetBody,
  type Doc,
  type PackageDoc,
  type Snippet,
} from "lib/source"
import Image from "next/image"
import Link from "next/link"
import { type FC } from "react"
import { cx } from "styled-system/css"
import { Box, styled } from "styled-system/jsx"
import { Showcase } from "../../demos"
import { FRAMEWORKS } from "../../lib/framework-utils"
import { getExampleGroup } from "../../lib/examples-index"
import { parseInstallBlock } from "../../lib/package-manager"
import { CodeBlock } from "./code-block"
import { Changelog } from "./changelog"
import { CodeSnippet, type SnippetPanel } from "./code-snippet"
import { ContributorGrid } from "./contributor-grid"
import { CssVarTable } from "./css-var-table"
import { DataAttrTable } from "./data-attr-table"
import { PartsTable } from "./parts-table"
import { MigrationPrompt } from "./migration-prompt"
import { QuickstartActions } from "./quickstart-actions"
import { Example } from "./example"
import { GuideCards, LinkCards } from "./guide-cards"
import { ArtCards } from "./art-cards"
import { AgentFlow } from "./agent-flow"
import { AgentSequence } from "./agent-sequence"
import { AgentToolsCompare } from "./agent-tools-compare"
import { DataFlow } from "./data-flow"
import { EffectFlow } from "./effect-flow"
import { EventFlow } from "./event-flow"
import { GuardFlow } from "./guard-flow"
import { HolidayMark } from "./holiday-mark"
import { HowItFits } from "./how-it-fits"
import { Statechart } from "./statechart"
import { FileTabs } from "./file-tabs"
import { InstallTabs } from "./install-tabs"
import { KeyboardTable } from "./keyboard-table"
import * as styles from "./mdx.css"
import { ResourceLinkGroup } from "./mdx/resource-link"
import { Steps } from "./mdx/steps"
import { Prompt } from "./prompt-block"
import { OptionsTable, PropTable } from "./prop-table"
import * as table from "./prop-table.css"
import { StatGrid } from "./stat-grid"
import { TabIndex } from "./tab-index"
import { YearCompare } from "./year-compare"

function snippetPanel(snippet: Snippet): SnippetPanel {
  const Body = getSnippetBody(snippet.key)
  const code = snippet.body.raw.split("\n").slice(1, -1).join("\n")
  return {
    code,
    // install tabs and file tabs bring their own frame and copy button
    bare:
      parseInstallBlock(code) !== null ||
      snippet.body.raw.includes("<FileTabs"),
    node: (
      <div className="prose" data-framework={snippet.framework}>
        {Body ? <Body components={components} /> : null}
      </div>
    ),
  }
}

function Anchor({ as: Comp = "a", className, ...props }: any) {
  return <Comp {...props} className={cx(styles.link, className)} />
}

const components: Record<string, FC<any>> = {
  LLMsTxtLink(props) {
    return (
      <Anchor target="_blank" rel="noopener" {...props}>
        <Code className="prose">{props.href}</Code>
      </Anchor>
    )
  },
  Showcase,
  Changelog() {
    return <Changelog components={components} />
  },
  AnatomyTabs,
  Example,
  InstallTabs,
  FileTabs,
  TabIndex,
  Steps,
  GuideCards,
  LinkCards,
  ArtCards,
  Prompt,
  AgentFlow,
  AgentSequence,
  AgentToolsCompare,
  ContributorGrid,
  HolidayMark,
  StatGrid,
  YearCompare,
  DataFlow,
  EffectFlow,
  EventFlow,
  GuardFlow,
  HowItFits,
  MigrationPrompt,
  QuickstartActions,
  Statechart,
  Admonition(props) {
    return <div {...props} />
  },
  Image(props) {
    return (
      <Box rounded="surface" overflow="hidden" mt="6" display="inline-block">
        <Image alt="" {...props} />
      </Box>
    )
  },
  Resources(props) {
    const item =
      allComponents.find((c) => c.package === props.pkg) ??
      allUtilities.find((u) => u.package === props.pkg)
    if (!item) return null
    const examplesHref = getExampleGroup(item.slug)
      ? `/examples/${item.slug}`
      : undefined
    return (
      <ResourceLinkGroup
        pkg={props.pkg}
        item={item}
        examplesHref={examplesHref}
      />
    )
  },
  blockquote(props) {
    return <Blockquote {...props} />
  },
  h1(props) {
    return <styled.h1 textStyle="docTitle" mb="5" maxW="85ch" {...props} />
  },
  h2(props) {
    return <styled.h2 textStyle="h2Doc" mt="12" mb="3" {...props} />
  },
  h3(props) {
    return <styled.h3 textStyle="h3Doc" mt="6" mb="4" {...props} />
  },
  h4(props) {
    return <styled.h4 textStyle="h4Doc" mt="6" mb="2" {...props} />
  },
  pre: CodeBlock,
  li(props) {
    return (
      <styled.li
        css={{
          "&::marker": {
            color: "text.muted",
          },
        }}
        {...props}
      />
    )
  },
  inlineCode(props) {
    return <Code className="prose" {...props} />
  },
  ApiTable(props) {
    return <PropTable type="api" {...props} />
  },
  OptionsTable,
  KeyboardTable,
  DataAttrTable,
  ContextTable(props) {
    return <PropTable type="context" {...props} />
  },
  CssVarTable,
  PartsTable,
  PropValueTable: (props: {
    items: { headings: string[]; data: Array<[string, string]> }
  }) => {
    const { data, headings } = props.items
    return (
      <div className={table.root}>
        <table className={table.table}>
          <thead>
            <tr>
              {headings.map((heading) => (
                <th key={heading} className={table.th}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map(([prop, value], idx) => (
              <tr key={idx}>
                <td className={table.td} width="1%">
                  <code className={table.key}>{prop}</code>
                </td>
                <td className={table.td}>
                  <code className={table.fullType}>{value}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )
  },
  table(props) {
    return (
      <div className={table.root}>
        <table {...props} className={table.table} />
      </div>
    )
  },
  th(props) {
    return <th {...props} className={table.th} />
  },
  td(props) {
    return <td {...props} className={table.td} />
  },
  code(props) {
    if (typeof props.children === "string") {
      return <components.inlineCode {...props} />
    }
    return <div className="prose">{props.children}</div>
  },
  CodeSnippet(props) {
    const panels = Object.fromEntries(
      FRAMEWORKS.map((framework) => {
        const snippet = allSnippets.find(
          (p) => p.id === props.id && p.framework === framework,
        )
        return [framework, snippet ? snippetPanel(snippet) : null]
      }),
    )
    return <CodeSnippet panels={panels} />
  },
  a(props) {
    const href = props.href
    const isInternalLink =
      href && (href.startsWith("/") || href.startsWith("#"))

    if (isInternalLink) {
      return (
        <Anchor as={Link} href={href} {...props}>
          {props.children}
        </Anchor>
      )
    }

    return <Anchor target="_blank" rel="noopener" {...props} />
  },
}

export { components as mdxComponents }

/** `<Resources>` for the page being rendered, since utility pages share packages */
export function DocResources({ doc }: { doc: Doc }) {
  if (!doc.package || !doc.sourceUrl) return null
  const examplesHref = getExampleGroup(doc.slug)
    ? `/examples/${doc.slug}`
    : undefined
  return (
    <ResourceLinkGroup
      pkg={doc.package}
      item={doc as PackageDoc}
      examplesHref={examplesHref}
    />
  )
}
