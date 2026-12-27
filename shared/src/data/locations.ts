export interface LocationNode {
  label: string
  value: string
  children?: LocationNode[]
}

export const locationData: LocationNode[] = [
  {
    label: "Canada",
    value: "ca",
    children: [
      {
        label: "Ontario",
        value: "ca-on",
        children: [
          { label: "Ottawa", value: "ca-on-ottawa" },
          { label: "Toronto", value: "ca-on-toronto" },
        ],
      },
      {
        label: "Quebec",
        value: "ca-qc",
        children: [
          { label: "Montreal", value: "ca-qc-montreal" },
          { label: "Quebec City", value: "ca-qc-quebec-city" },
        ],
      },
    ],
  },
  {
    label: "Nigeria",
    value: "ng",
    children: [
      {
        label: "Lagos",
        value: "ng-la",
        children: [
          { label: "Ikeja", value: "ng-la-ikeja" },
          { label: "Lekki", value: "ng-la-lekki" },
        ],
      },
      {
        label: "Oyo",
        value: "ng-oy",
        children: [
          { label: "Ibadan", value: "ng-oy-ibadan" },
          { label: "Ogbomosho", value: "ng-oy-ogbomosho" },
        ],
      },
    ],
  },
  { label: "Singapore", value: "sg" },
]
