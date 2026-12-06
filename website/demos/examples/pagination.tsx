import * as pagination from "@zag-js/pagination"
import { normalizeProps, useMachine } from "@zag-js/react"
import {
  LuChevronLeft,
  LuChevronRight,
  LuChevronsLeft,
  LuChevronsRight,
} from "react-icons/lu"
import { useId, useState } from "react"
import styles from "../../styles/machines/pagination.module.css"
import { Log, Stack } from "./shared"

const items = Array.from({ length: 95 }, (_, i) => `Order #${1001 + i}`)

function usePagination(props: Partial<pagination.Props> = {}) {
  const service = useMachine(pagination.machine, {
    id: useId(),
    count: 500,
    ...props,
  })
  return pagination.connect(service, normalizeProps)
}

function View(props: { api: pagination.Api; edges?: boolean }) {
  const { api, edges } = props
  const Tag = api.type === "link" ? "a" : "button"
  return (
    <nav {...api.getRootProps()}>
      <ul className={styles.List}>
        {edges && (
          <li>
            <Tag className={styles.Trigger} {...api.getFirstTriggerProps()}>
              <LuChevronsLeft />
            </Tag>
          </li>
        )}
        <li>
          <Tag className={styles.Trigger} {...api.getPreviousTriggerProps()}>
            <LuChevronLeft />
          </Tag>
        </li>
        {api.pages.map((page, i) =>
          page.type === "page" ? (
            <li key={page.value}>
              <Tag className={styles.Item} {...api.getItemProps(page)}>
                {page.value}
              </Tag>
            </li>
          ) : (
            <li key={`ellipsis-${i}`}>
              <span
                className={styles.Ellipsis}
                {...api.getEllipsisProps({ index: i })}
              >
                &#8230;
              </span>
            </li>
          ),
        )}
        <li>
          <Tag className={styles.Trigger} {...api.getNextTriggerProps()}>
            <LuChevronRight />
          </Tag>
        </li>
        {edges && (
          <li>
            <Tag className={styles.Trigger} {...api.getLastTriggerProps()}>
              <LuChevronsRight />
            </Tag>
          </li>
        )}
      </ul>
    </nav>
  )
}

/** "Showing 21–40 of 95" */
function Summary(props: { api: pagination.Api }) {
  const { api } = props
  const start = api.pageRange.start + 1
  const end = api.pageRange.end
  return (
    <span className={styles.Summary}>
      Showing {start}–{end} of {api.count}
    </span>
  )
}

export function PaginationControlled() {
  const [page, setPage] = useState(1)
  const [reason, setReason] = useState<string>()
  const api = usePagination({
    pageSize: 20,
    page,
    onPageChange(details) {
      setPage(details.page)
      setReason(details.reason)
    },
  })
  return (
    <Stack align="center">
      <View api={api} />
      <Log label="page" value={reason ? `${page} via ${reason}` : page} />
    </Stack>
  )
}

export function PaginationSlice() {
  const api = usePagination({ count: items.length, pageSize: 5 })
  return (
    <Stack align="center">
      <ul className={styles.Rows}>
        {api.slice(items).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <View api={api} />
    </Stack>
  )
}

export function PaginationPageSize() {
  const [pageSize, setPageSize] = useState(20)
  const api = usePagination({
    count: items.length,
    pageSize,
    onPageSizeChange: (details) => setPageSize(details.pageSize),
  })
  return (
    <Stack align="center">
      <View api={api} />
      <div className={styles.Footer}>
        <Summary api={api} />
        <label className={styles.PageSize}>
          Rows per page
          <select
            className={styles.Select}
            value={pageSize}
            onChange={(e) => api.setPageSize(Number(e.currentTarget.value))}
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>
        </label>
      </div>
    </Stack>
  )
}

export function PaginationInitial() {
  const api = usePagination({ defaultPage: 3, defaultPageSize: 20 })
  return (
    <Stack align="center">
      <View api={api} />
      <Summary api={api} />
    </Stack>
  )
}

export function PaginationFirstLast() {
  const api = usePagination({ pageSize: 20, defaultPage: 12 })
  return <View api={api} edges />
}

export function PaginationCompact() {
  const api = usePagination({ pageSize: 20, defaultPage: 3 })
  return (
    <nav {...api.getRootProps()} className={styles.Compact}>
      <button className={styles.Trigger} {...api.getPreviousTriggerProps()}>
        <LuChevronLeft />
      </button>
      <span className={styles.Summary}>
        Page {api.page} of {api.totalPages}
      </span>
      <button className={styles.Trigger} {...api.getNextTriggerProps()}>
        <LuChevronRight />
      </button>
    </nav>
  )
}

export function PaginationLinks() {
  const api = usePagination({
    type: "link",
    getPageUrl: (details) =>
      `#products?page=${details.page}&pageSize=${details.pageSize}`,
  })
  return (
    <Stack align="center">
      <View api={api} />
      <Log label="href" value={api.getPageUrl(api.page)} />
    </Stack>
  )
}

export function PaginationSiblings() {
  const api = usePagination({
    defaultPage: 12,
    siblingCount: 2,
    boundaryCount: 2,
  })
  return <View api={api} />
}
