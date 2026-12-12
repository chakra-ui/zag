import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine, Portal } from "@zag-js/preact"
import { useId } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/menu.css"

export default function Page() {
  const menuService = useMachine(menu.machine, { id: useId() })
  const contextService = useMachine(menu.machine, { id: useId() })

  const menuApi = menu.connect(menuService, normalizeProps)
  const contextApi = menu.connect(contextService, normalizeProps)

  return (
    <>
      <main className="context-menu">
        <button {...menuApi.getTriggerProps()}>Actions</button>
        <Portal>
          <div {...menuApi.getPositionerProps()}>
            <div {...menuApi.getContentProps()}>
              <ul {...menuApi.getListProps()}>
                <li {...menuApi.getItemProps({ value: "edit" })}>Edit</li>
                <li {...menuApi.getItemProps({ value: "delete" })}>Delete</li>
              </ul>
            </div>
          </div>
        </Portal>

        <div {...contextApi.getContextTriggerProps()}>Right Click here</div>
        <Portal>
          <div {...contextApi.getPositionerProps()}>
            <div {...contextApi.getContentProps()}>
              <ul {...contextApi.getListProps()}>
                <li {...contextApi.getItemProps({ value: "copy" })}>Copy</li>
                <li {...contextApi.getItemProps({ value: "paste" })}>Paste</li>
              </ul>
            </div>
          </div>
        </Portal>
      </main>

      <Toolbar controls={null}>
        <StateVisualizer state={contextService} />
      </Toolbar>
    </>
  )
}
