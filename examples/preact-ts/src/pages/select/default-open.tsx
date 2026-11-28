import { normalizeProps, Portal, useMachine } from "@zag-js/preact"
import * as select from "@zag-js/select"
import { selectControls, selectData } from "@zag-js/shared"
import { serializeForm } from "@zag-js/dom-query/form"
import { ChevronsUpDownIcon, XIcon } from "lucide-preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/select.css"

interface Item {
  label: string
  value: string
}

export default function Page() {
  const controls = useControls(selectControls)

  const service = useMachine(select.machine as select.Machine<Item>, {
    collection: select.collection({ items: selectData }),
    id: useId(),
    name: "country",
    defaultOpen: true,
    onHighlightChange(details) {
      console.log("onHighlightChange", details)
    },
    onValueChange(details) {
      console.log("onChange", details)
    },
    onOpenChange(details) {
      console.log("onOpenChange", details)
    },
    ...controls.context,
  })

  const api = select.connect(service, normalizeProps)

  return (
    <>
      <main className="select">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Label</label>
          {/* control */}
          <div {...api.getControlProps()}>
            <button {...api.getTriggerProps()}>
              <span>{api.valueAsString || "Select option"}</span>
            </button>
            <div className="select-indicator-group">
              <button {...api.getClearTriggerProps()}>
                <XIcon />
              </button>
              <span {...api.getIndicatorProps()}>
                <ChevronsUpDownIcon />
              </span>
            </div>
          </div>

          <form
            onChange={(e) => {
              const formData = serializeForm(e.currentTarget)
              console.log(formData)
            }}
          >
            {/* Hidden select */}
            <select {...api.getHiddenSelectProps()}>
              {api.empty && <option value="" />}
              {selectData.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </form>

          {/* UI select */}
          <Portal>
            <div {...api.getPositionerProps()}>
              <div {...api.getContentProps()}>
                <div {...api.getListProps()}>
                  {selectData.map((item) => (
                    <div key={item.value} {...api.getItemProps({ item })}>
                      <span {...api.getItemTextProps({ item })}>{item.label}</span>
                      <span {...api.getItemIndicatorProps({ item })}>✓</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Portal>
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
