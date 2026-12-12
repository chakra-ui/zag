import * as menu from "@zag-js/menu"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createUniqueId } from "solid-js"
import { Portal } from "@solidjs/web"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/menu.css"

export default function Page() {
  const menuService = useMachine(menu.machine, { id: createUniqueId() })
  const contextService = useMachine(menu.machine, { id: createUniqueId() })

  const menuApi = createMemo(() => menu.connect(menuService, normalizeProps))
  const contextApi = createMemo(() => menu.connect(contextService, normalizeProps))

  return (
    <>
      <main class="context-menu">
        <button {...menuApi().getTriggerProps()}>Actions</button>
        <Portal>
          <div {...menuApi().getPositionerProps()}>
            <div {...menuApi().getContentProps()}>
              <ul {...menuApi().getListProps()}>
                <li {...menuApi().getItemProps({ value: "edit" })}>Edit</li>
                <li {...menuApi().getItemProps({ value: "delete" })}>Delete</li>
              </ul>
            </div>
          </div>
        </Portal>

        <div {...contextApi().getContextTriggerProps()}>Right Click here</div>
        <Portal>
          <div {...contextApi().getPositionerProps()}>
            <div {...contextApi().getContentProps()}>
              <ul {...contextApi().getListProps()}>
                <li {...contextApi().getItemProps({ value: "copy" })}>Copy</li>
                <li {...contextApi().getItemProps({ value: "paste" })}>Paste</li>
              </ul>
            </div>
          </div>
        </Portal>
      </main>

      <Toolbar>
        <StateVisualizer state={contextService} />
      </Toolbar>
    </>
  )
}
