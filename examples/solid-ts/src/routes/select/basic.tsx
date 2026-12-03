import * as select from "@zag-js/select"
import { selectControls, selectData } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { serializeForm } from "@zag-js/dom-query/form"
import { ChevronsUpDownIcon, XIcon } from "lucide-solid"
import { For, createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/select.css"

export default function Page() {
  const controls = useControls(selectControls)

  const id = createUniqueId()
  const service = useMachine(
    select.machine,
    controls.mergeProps<select.Props>(() => ({
      collection: select.collection({ items: selectData }),
      id,
      onHighlightChange(details) {
        console.log("onHighlightChange", details)
      },
      onValueChange(details) {
        console.log("onChange", details)
      },
      onOpenChange(details) {
        console.log("onOpenChange", details)
      },
    })),
  )

  const api = createMemo(() => select.connect(service, normalizeProps))

  return (
    <>
      <main class="select">
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Label</label>
          {/* control */}
          <div {...api().getControlProps()}>
            <button {...api().getTriggerProps()}>
              <span>{api().valueAsString || "Select option"}</span>
            </button>
            <div class="select-indicator-group">
              <button {...api().getClearTriggerProps()}>
                <XIcon />
              </button>
              <span {...api().getIndicatorProps()}>
                <ChevronsUpDownIcon />
              </span>
            </div>
          </div>

          <form
            onInput={(e) => {
              const form = e.currentTarget as HTMLFormElement
              const formData = serializeForm(form)
              console.log(formData)
            }}
          >
            {/* Hidden select */}
            <select {...api().getHiddenSelectProps()}>
              <For keyed={false} each={selectData}>
                {(option) => <option value={option().value}>{option().label}</option>}
              </For>
            </select>
          </form>

          {/* UI select */}
          <Portal>
            <div {...api().getPositionerProps()}>
              <div {...api().getContentProps()}>
                <div {...api().getListProps()}>
                  <For keyed={false} each={selectData}>
                    {(item) => (
                      <div {...api().getItemProps({ item: item() })}>
                        <span {...api().getItemTextProps({ item: item() })}>{item().label}</span>
                        <span {...api().getItemIndicatorProps({ item: item() })}>✓</span>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </div>
          </Portal>
        </div>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
