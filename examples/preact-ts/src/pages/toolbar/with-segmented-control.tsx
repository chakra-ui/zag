import { mergeProps, normalizeProps, useMachine } from "@zag-js/preact"
import * as segmentedControl from "@zag-js/segmented-control"
import * as toolbar from "@zag-js/toolbar"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar as ControlsPanel } from "../../components/toolbar"
import "@styles/toolbar.css"
import "@styles/segmented-control.css"

const views = [
  { value: "list", label: "List" },
  { value: "board", label: "Board" },
  { value: "calendar", label: "Calendar" },
]

function ViewSwitcher(props: { toolbar: toolbar.Api }) {
  const service = useMachine(segmentedControl.machine, {
    id: useId(),
    toolbar: props.toolbar,
    defaultValue: "board",
  })
  const api = segmentedControl.connect(service, normalizeProps)

  return (
    <div {...api.getRootProps()} aria-label="View">
      <div {...api.getIndicatorProps()} />
      {views.map((view) => (
        <button
          key={view.value}
          {...mergeProps(api.getItemProps({ value: view.value }), props.toolbar.getItemProps({ value: view.value }))}
        >
          <span {...api.getItemTextProps({ value: view.value })}>{view.label}</span>
        </button>
      ))}
    </div>
  )
}

export default function Page() {
  const service = useMachine(toolbar.machine, { id: useId() })
  const api = toolbar.connect(service, normalizeProps)

  return (
    <>
      <main className="toolbar">
        <div {...api.getRootProps()} aria-label="Project">
          <button {...api.getItemProps({ value: "filter" })}>Filter</button>
          <button {...api.getItemProps({ value: "sort" })}>Sort</button>

          <div {...api.getSeparatorProps()} />

          <ViewSwitcher toolbar={api} />

          <div {...api.getSeparatorProps()} />

          <button {...api.getItemProps({ value: "share" })}>Share</button>
        </div>
      </main>

      <ControlsPanel>
        <StateVisualizer state={service} />
      </ControlsPanel>
    </>
  )
}
