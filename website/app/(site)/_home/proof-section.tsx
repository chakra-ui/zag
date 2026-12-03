import { getCommunityStats } from "lib/community-stats"
import { cx } from "styled-system/css"
import { wrap } from "./home.css"
import {
  maker,
  makerList,
  makerLogo,
  makerTile,
  makers,
  makersLabel,
  proof,
  statLabel,
  statValue,
  stats,
} from "./proof.css"

// Download counts round down, so the page never overstates them
const floor = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 0,
  roundingMode: "floor",
})
const compact = new Intl.NumberFormat("en", {
  notation: "compact",
  maximumFractionDigits: 1,
})

async function getStatItems() {
  const stats = await getCommunityStats()
  // Last known values, shown when a stats request fails
  if (!stats) {
    return [
      { value: "10M", label: "monthly downloads" },
      { value: "60M+", label: "downloads in the past year" },
      { value: "5.3K", label: "GitHub stars" },
      { value: "161", label: "contributors" },
    ]
  }
  return [
    { value: floor.format(stats.monthlyDownloads), label: "monthly downloads" },
    {
      value: `${floor.format(stats.yearlyDownloads)}+`,
      label: "downloads in the past year",
    },
    { value: compact.format(stats.githubStars), label: "GitHub stars" },
    { value: String(stats.contributors), label: "contributors" },
  ]
}

const makerItems = [
  { name: "OVHcloud", logo: "ovh" },
  { name: "AdGuard", logo: "adguardteam" },
  { name: "leboncoin", logo: "leboncoin" },
  { name: "DFINITY", logo: "dfinity" },
  { name: "Tonkeeper", logo: "tonkeeper" },
  { name: "Evil Martians", logo: "evilmartians" },
  { name: "HASH", logo: "hashintel" },
  { name: "Skeleton", logo: "skeletonlabs" },
] as const

export async function ProofSection() {
  const statItems = await getStatItems()
  return (
    <section className={cx(wrap, proof)} aria-label="Numbers">
      <div className={stats}>
        {statItems.map((item) => (
          <div key={item.label}>
            <p className={statValue}>{item.value}</p>
            <p className={statLabel}>{item.label}</p>
          </div>
        ))}
      </div>
      <div className={makers}>
        <p className={makersLabel}>Used by teams at</p>
        <ul className={makerList}>
          {makerItems.map((item) => (
            <li key={item.name} className={cx("group", maker)}>
              <span className={makerTile}>
                <img
                  src={`/logos/users/${item.logo}.png`}
                  className={makerLogo}
                  alt=""
                  width={22}
                  height={22}
                />
              </span>
              {item.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
