import * as drawer from "@zag-js/drawer"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import styles from "../../../shared/styles/drawer-nested-height.module.css"

function useDrawer() {
  const service = useMachine(drawer.machine, { id: useId() })
  return drawer.connect(service, normalizeProps)
}

interface DrawerProps {
  name: string
  height: string
  api: drawer.Api
  children: React.ReactNode
}

function Drawer(props: DrawerProps) {
  const { name, height, api, children } = props
  const contentProps = mergeProps(api.getContentProps(), { style: { "--own-height": height } })
  return (
    <div {...api.getPositionerProps()} className={styles.positioner}>
      <div {...contentProps} className={styles.content} data-testid={`${name}-content`}>
        <div {...api.getTitleProps()}>Drawer {name}</div>
        {children}
      </div>
    </div>
  )
}

export default function Page() {
  const first = useDrawer()
  const second = useDrawer()
  const third = useDrawer()

  return (
    <main>
      <button data-testid="first-open" onClick={() => first.setOpen(true)}>
        Open first
      </button>

      <Drawer name="first" height="200px" api={first}>
        <button data-testid="second-open" onClick={() => second.setOpen(true)}>
          Open second
        </button>
      </Drawer>

      <Drawer name="second" height="250px" api={second}>
        <button data-testid="third-open" onClick={() => third.setOpen(true)}>
          Open third
        </button>
      </Drawer>

      <Drawer name="third" height="450px" api={third}>
        <button data-testid="third-close" onClick={() => third.setOpen(false)}>
          Close third
        </button>
      </Drawer>
    </main>
  )
}
