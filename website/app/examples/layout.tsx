import { FrameworkProvider } from "components/docs/framework"
import { ExamplesBar } from "./_components/examples-bar"
import { ExamplesSidebar } from "./_components/examples-sidebar"
import { categoryLabels, getSidebarGroups } from "lib/example-categories"
import * as styles from "./examples.css"

export default function ExamplesLayout(props: { children: React.ReactNode }) {
  const groups = getSidebarGroups()
  return (
    <FrameworkProvider value={undefined}>
      <div className={styles.shell}>
        <ExamplesSidebar groups={groups} categories={categoryLabels} />
        <div>
          <ExamplesBar groups={groups} categories={categoryLabels} />
          <main className={styles.main}>{props.children}</main>
        </div>
      </div>
    </FrameworkProvider>
  )
}
