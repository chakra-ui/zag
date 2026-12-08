export interface ChartNode {
  id: string
  x: number
  y: number
  w: number
  h: number
}

export interface ChartEdge {
  id: string
  label: string
  /** SVG path, drawn from source to target */
  d: string
  labelX: number
  labelY: number
}

export interface ChartStep {
  /** The edge that fires to reach this step */
  edge?: string
  /** The active state */
  active: string
}

export interface Chart {
  viewBox: string
  description: string
  initial: { x: number; y: number; to: number }
  nodes: ChartNode[]
  edges: ChartEdge[]
  steps: ChartStep[]
}

const select: Chart = {
  viewBox: "0 40 680 120",
  description:
    "A select's statechart: idle goes to focused on TRIGGER.FOCUS, focused goes to open on TRIGGER.CLICK, open goes back to focused on ITEM.CLICK, and focused goes to idle on TRIGGER.BLUR.",
  initial: { x: 22, y: 90, to: 58 },
  nodes: [
    { id: "idle", x: 60, y: 72, w: 130, h: 56 },
    { id: "focused", x: 290, y: 72, w: 130, h: 56 },
    { id: "open", x: 520, y: 72, w: 130, h: 56 },
  ],
  edges: [
    {
      id: "focus",
      label: "TRIGGER.FOCUS",
      d: "M190 90 L288 90",
      labelX: 240,
      labelY: 68,
    },
    {
      id: "blur",
      label: "TRIGGER.BLUR",
      d: "M290 110 L192 110",
      labelX: 240,
      labelY: 140,
    },
    {
      id: "click",
      label: "TRIGGER.CLICK",
      d: "M420 90 L518 90",
      labelX: 470,
      labelY: 68,
    },
    {
      id: "select",
      label: "ITEM.CLICK",
      d: "M520 110 L422 110",
      labelX: 470,
      labelY: 140,
    },
  ],
  steps: [
    { active: "idle" },
    { edge: "focus", active: "focused" },
    { edge: "click", active: "open" },
    { edge: "select", active: "focused" },
    { edge: "blur", active: "idle" },
  ],
}

const stopwatch: Chart = {
  viewBox: "0 60 680 155",
  description:
    "A stopwatch's statechart: idle goes to running on START, running goes to paused on PAUSE, paused goes back to running on RESUME, and RESET goes back to idle from running or paused.",
  initial: { x: 22, y: 108, to: 58 },
  nodes: [
    { id: "idle", x: 60, y: 80, w: 130, h: 56 },
    { id: "running", x: 290, y: 80, w: 130, h: 56 },
    { id: "paused", x: 520, y: 80, w: 130, h: 56 },
  ],
  edges: [
    {
      id: "start",
      label: "START",
      d: "M190 98 L288 98",
      labelX: 240,
      labelY: 84,
    },
    {
      id: "reset-running",
      label: "RESET",
      d: "M290 118 L192 118",
      labelX: 240,
      labelY: 134,
    },
    {
      id: "pause",
      label: "PAUSE",
      d: "M420 98 L518 98",
      labelX: 470,
      labelY: 84,
    },
    {
      id: "resume",
      label: "RESUME",
      d: "M520 118 L422 118",
      labelX: 470,
      labelY: 134,
    },
    {
      id: "reset-paused",
      label: "RESET",
      d: "M585 136 C 585 200, 125 200, 125 138",
      labelX: 355,
      labelY: 198,
    },
  ],
  steps: [
    { active: "idle" },
    { edge: "start", active: "running" },
    { edge: "pause", active: "paused" },
    { edge: "resume", active: "running" },
    { edge: "reset-running", active: "idle" },
    { edge: "start", active: "running" },
    { edge: "pause", active: "paused" },
    { edge: "reset-paused", active: "idle" },
  ],
}

export const charts = { select, stopwatch }

export type ChartName = keyof typeof charts
