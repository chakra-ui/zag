import { frameworks, type Framework } from "./framework-utils"

interface Project {
  id: string
  label: string
  create: string
}

export const projects: Record<Framework, Project[]> = {
  react: [
    {
      id: "next",
      label: "Next.js",
      create: "npx create-next-app@latest . --yes",
    },
    {
      id: "vite",
      label: "Vite",
      create: "npm create vite@latest . -- --template react-ts",
    },
    {
      id: "tanstack-start",
      label: "TanStack Start",
      create: "npm create @tanstack/start@latest",
    },
  ],
  solid: [
    {
      id: "solid-start",
      label: "SolidStart",
      create: "npm create solid@latest .",
    },
    {
      id: "vite",
      label: "Vite",
      create: "npm create vite@latest . -- --template solid-ts",
    },
  ],
  vue: [
    { id: "nuxt", label: "Nuxt", create: "npm create nuxt@latest ." },
    {
      id: "vite",
      label: "Vite",
      create: "npm create vite@latest . -- --template vue-ts",
    },
  ],
  svelte: [
    { id: "sveltekit", label: "SvelteKit", create: "npx sv create ." },
    {
      id: "vite",
      label: "Vite",
      create: "npm create vite@latest . -- --template svelte-ts",
    },
  ],
}

export function getProject(framework: Framework, id?: string) {
  const list = projects[framework]
  return list.find((project) => project.id === id) ?? list[0]
}

/** The setup prompt a user pastes into their coding agent */
export function getAgentPrompt(framework: Framework, projectId?: string) {
  const name = frameworks[framework].label
  const project = getProject(framework, projectId)
  return `Add Zag to this ${name} app built with ${project.label}.
If the folder is empty, scaffold the app first: ${project.create}

1. Install @zag-js/${framework} with the package manager the project already uses.
2. Install the Zag skill: npx skills@latest add chakra-ui/zag --skill zag
3. Add this to AGENTS.md, creating the file if it's missing:
   "UI components use Zag. Before building one, read https://zagjs.com/llms-${framework}.txt, then install only the @zag-js/* packages the component needs."
4. Run the build and fix anything it reports.

Then ask me which component to build first.`
}
