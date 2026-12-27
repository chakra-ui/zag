"use client"

import * as menu from "@zag-js/menu"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { menuControls, menuData } from "@zag-js/shared"
import { useId } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import { useControls } from "@/hooks/use-controls"
import { useEffectOnce } from "@/hooks/use-effect-once"
import "@styles/menu.css"

export default function Page() {
  const controls = useControls(menuControls)
  const service = useMachine(menu.machine, {
    id: useId(),
    ...controls.context,
  })
  const root = menu.connect(service, normalizeProps)

  const subService = useMachine(menu.machine, {
    id: useId(),
    virtualFocus: controls.context.virtualFocus,
    dir: controls.context.dir,
  })
  const sub = menu.connect(subService, normalizeProps)

  const sub2Service = useMachine(menu.machine, {
    id: useId(),
    virtualFocus: controls.context.virtualFocus,
    dir: controls.context.dir,
  })
  const sub2 = menu.connect(sub2Service, normalizeProps)

  useEffectOnce(() => {
    root.setChild(subService)
    sub.setParent(service)
  })

  useEffectOnce(() => {
    sub.setChild(sub2Service)
    sub2.setParent(subService)
  })

  const triggerItemProps = root.getTriggerItemProps(sub)
  const triggerItem2Props = sub.getTriggerItemProps(sub2)

  const [level1, level2, level3] = menuData

  return (
    <>
      <main>
        <div>
          <button data-testid="trigger" {...root.getTriggerProps()}>
            Click me
          </button>

          <Portal>
            <div {...root.getPositionerProps()}>
              <div data-testid="menu" {...root.getContentProps()}>
                <ul {...root.getListProps()}>
                  {level1.map((item) => {
                    const props = item.trigger ? triggerItemProps : root.getItemProps({ value: item.value })
                    return (
                      <li key={item.value} data-testid={item.value} {...props}>
                        {item.label}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </Portal>

          <Portal>
            <div {...sub.getPositionerProps()}>
              <div data-testid="more-tools-submenu" {...sub.getContentProps()}>
                <ul {...sub.getListProps()}>
                  {level2.map((item) => {
                    const props = item.trigger ? triggerItem2Props : sub.getItemProps({ value: item.value })
                    return (
                      <li key={item.value} data-testid={item.value} {...props}>
                        {item.label}
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          </Portal>

          <Portal>
            <div {...sub2.getPositionerProps()}>
              <div data-testid="open-nested-submenu" {...sub2.getContentProps()}>
                <ul {...sub2.getListProps()}>
                  {level3.map((item) => (
                    <li key={item.value} data-testid={item.value} {...sub2.getItemProps({ value: item.value })}>
                      {item.label}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Portal>
        </div>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} label="Root Machine" />
        <StateVisualizer state={subService} label="Sub Machine" />
        <StateVisualizer state={sub2Service} label="Sub2 Machine" />
      </Toolbar>
    </>
  )
}
