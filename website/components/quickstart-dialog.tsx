"use client"

import * as dialog from "@zag-js/dialog"
import * as radio from "@zag-js/radio-group"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { getAgentPrompt, getProject, projects } from "lib/agent-prompt"
import { frameworks, FRAMEWORKS, type Framework } from "lib/framework-utils"
import { useEffect, useState, type ReactNode } from "react"
import { LuCheck, LuCopy, LuX } from "react-icons/lu"
import { TbMarkdown } from "react-icons/tb"
import {
  SiNextdotjs,
  SiNuxt,
  SiSolid,
  SiSvelte,
  SiTanstack,
  SiVite,
} from "react-icons/si"
import {
  PreactLogo,
  ReactLogo,
  SolidLogo,
  SvelteLogo,
  VueLogo,
} from "../app/(site)/_home/framework-logos"
import { useFramework } from "./docs/framework"
import styles from "./quickstart-dialog.module.css"

interface QuickstartDialogProps {
  id: string
  className?: string | undefined
  children: ReactNode
}

const logos = {
  react: ReactLogo,
  solid: SolidLogo,
  vue: VueLogo,
  svelte: SvelteLogo,
  preact: PreactLogo,
} satisfies Record<Framework, unknown>

const starterLogos: Record<string, typeof SiVite> = {
  next: SiNextdotjs,
  vite: SiVite,
  "tanstack-start": SiTanstack,
  "solid-start": SiSolid,
  nuxt: SiNuxt,
  sveltekit: SiSvelte,
}

/** Builds an agent setup prompt from the user's framework and starter */
export function QuickstartDialog(props: QuickstartDialogProps) {
  const { framework, setFramework } = useFramework()
  const [projectId, setProjectId] = useState<string>()
  const [copied, setCopied] = useState(false)

  const project = getProject(framework, projectId)
  const prompt = getAgentPrompt(framework, project.id)

  const dialogService = useMachine(dialog.machine, { id: props.id })
  const dialogApi = dialog.connect(dialogService, normalizeProps)

  const frameworkService = useMachine(radio.machine, {
    id: `${props.id}-framework`,
    name: "framework",
    value: framework,
    onValueChange(details) {
      if (details.value) setFramework(details.value as Framework)
    },
  })
  const frameworkApi = radio.connect(frameworkService, normalizeProps)

  const projectService = useMachine(radio.machine, {
    id: `${props.id}-project`,
    name: "project",
    value: project.id,
    onValueChange(details) {
      if (details.value) setProjectId(details.value)
    },
  })
  const projectApi = radio.connect(projectService, normalizeProps)

  useEffect(() => {
    if (!copied) return
    const timer = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timer)
  }, [copied])

  async function copy() {
    await navigator.clipboard.writeText(prompt)
    setCopied(true)
  }

  return (
    <>
      <button className={props.className} {...dialogApi.getTriggerProps()}>
        {props.children}
      </button>
      {dialogApi.open && (
        <Portal>
          <div className={styles.backdrop} {...dialogApi.getBackdropProps()} />
          <div
            className={styles.positioner}
            {...dialogApi.getPositionerProps()}
          >
            <div className={styles.content} {...dialogApi.getContentProps()}>
              <header className={styles.header}>
                <div>
                  <h2 className={styles.title} {...dialogApi.getTitleProps()}>
                    Set up Zag with your agent
                  </h2>
                  <p
                    className={styles.description}
                    {...dialogApi.getDescriptionProps()}
                  >
                    Choose your stack, then paste the prompt into Claude Code,
                    Cursor or Codex.
                  </p>
                </div>
                <button
                  className={styles.close}
                  aria-label="Close"
                  {...dialogApi.getCloseTriggerProps()}
                >
                  <LuX />
                </button>
              </header>

              <div className={styles.body}>
                <div className={styles.group} {...frameworkApi.getRootProps()}>
                  <span
                    className={styles.groupLabel}
                    {...frameworkApi.getLabelProps()}
                  >
                    Framework
                  </span>
                  <div className={styles.frameworks}>
                    {FRAMEWORKS.map((value) => {
                      const Icon = logos[value]
                      return (
                        <label
                          key={value}
                          className={styles.tile}
                          {...frameworkApi.getItemProps({ value })}
                        >
                          <Icon className={styles.tileIcon} />
                          <span {...frameworkApi.getItemTextProps({ value })}>
                            {frameworks[value].label}
                          </span>
                          <input
                            {...frameworkApi.getItemHiddenInputProps({ value })}
                          />
                        </label>
                      )
                    })}
                  </div>
                </div>

                <div className={styles.group} {...projectApi.getRootProps()}>
                  <span
                    className={styles.groupLabel}
                    {...projectApi.getLabelProps()}
                  >
                    Starter
                  </span>
                  <div className={styles.projects}>
                    {projects[framework].map((item) => (
                      <label
                        key={item.id}
                        className={styles.chip}
                        {...projectApi.getItemProps({ value: item.id })}
                      >
                        <StarterLogo id={item.id} />
                        <span
                          {...projectApi.getItemTextProps({ value: item.id })}
                        >
                          {item.label}
                        </span>
                        <input
                          {...projectApi.getItemHiddenInputProps({
                            value: item.id,
                          })}
                        />
                      </label>
                    ))}
                  </div>
                </div>

                <figure className={styles.preview}>
                  <figcaption className={styles.previewBar}>
                    <span className={styles.fileName}>
                      <TbMarkdown aria-hidden="true" />
                      prompt.md
                    </span>
                  </figcaption>
                  <pre className={styles.lines}>{prompt}</pre>
                </figure>
              </div>

              <footer className={styles.footer}>
                <span className={styles.status} role="status">
                  {copied ? "Copied to your clipboard." : ""}
                </span>
                <button
                  type="button"
                  className={styles.copy}
                  onClick={copy}
                  data-copied={copied || undefined}
                >
                  {copied ? <LuCheck /> : <LuCopy />}
                  {copied ? "Copied" : "Copy prompt"}
                </button>
              </footer>
            </div>
          </div>
        </Portal>
      )}
    </>
  )
}

function StarterLogo(props: { id: string }) {
  const Logo = starterLogos[props.id]
  return Logo ? <Logo className={styles.chipLogo} aria-hidden="true" /> : null
}
