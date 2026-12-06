import * as segmentedControl from "@zag-js/segmented-control"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { settingsSections } from "@zag-js/shared"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/segmented-control.css"

export default function Page() {
  const service = useMachine(segmentedControl.machine, {
    id: useId(),
    name: "section",
    orientation: "vertical",
    defaultValue: "profile",
  })

  const api = segmentedControl.connect(service, normalizeProps)
  const section = settingsSections.find((s) => s.id === api.value)!

  return (
    <>
      <main>
        <div className="segmented-control settings-nav">
          <p className="hint">Use the up and down arrow keys to switch sections.</p>
          <div className="layout">
            <div {...api.getRootProps()}>
              <span {...api.getLabelProps()}>Settings section</span>
              <div {...api.getIndicatorProps()} />
              {settingsSections.map((opt) => (
                <button key={opt.id} {...api.getItemProps({ value: opt.id })}>
                  <span {...api.getItemTextProps({ value: opt.id })}>{opt.label}</span>
                </button>
              ))}
              <input {...api.getHiddenInputProps()} />
            </div>
            <div className="panel" role="region" aria-label={section.label}>
              <p className="title">{section.label}</p>
              <p className="description">{section.description}</p>
            </div>
          </div>
        </div>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
