import { AnatomyLabel } from "../anatomy-label"
import { createComponent } from "../create-component"

export const ScrollPickerAnatomy = createComponent((props) => {
  const { palette, ...rest } = props
  return (
    <svg width={1456} height={812} viewBox="0 0 1456 812" fill="none" xmlns="http://www.w3.org/2000/svg" {...rest}>
      <rect x={520} y={130} width={416} height={590} stroke={palette[9]} strokeWidth={3} strokeDasharray="12 12" />
      <text x={560} y={200} fill={palette[0]} fontSize={34} fontFamily="sans-serif">
        Hour
      </text>
      <rect x={560} y={240} width={336} height={440} rx={12} stroke={palette[8]} strokeWidth={3} />
      <rect x={576} y={420} width={304} height={80} rx={10} fill={palette[5]} />
      <text
        x={728}
        y={292}
        fill={palette[0]}
        fillOpacity={0.35}
        fontSize={32}
        fontFamily="sans-serif"
        textAnchor="middle"
      >
        07
      </text>
      <text
        x={728}
        y={378}
        fill={palette[0]}
        fillOpacity={0.6}
        fontSize={34}
        fontFamily="sans-serif"
        textAnchor="middle"
      >
        08
      </text>
      <text x={728} y={472} fill={palette[0]} fontSize={38} fontFamily="sans-serif" textAnchor="middle">
        09
      </text>
      <text
        x={728}
        y={566}
        fill={palette[0]}
        fillOpacity={0.6}
        fontSize={34}
        fontFamily="sans-serif"
        textAnchor="middle"
      >
        10
      </text>
      <text
        x={728}
        y={652}
        fill={palette[0]}
        fillOpacity={0.35}
        fontSize={32}
        fontFamily="sans-serif"
        textAnchor="middle"
      >
        11
      </text>
      <AnatomyLabel palette={palette} x={728} y={70} points="728,90 728,130" align="middle">
        root
      </AnatomyLabel>
      <AnatomyLabel palette={palette} x={250} y={190} points="370,190 550,190">
        label
      </AnatomyLabel>
      <AnatomyLabel palette={palette} x={250} y={300} points="370,300 560,300">
        viewport
      </AnatomyLabel>
      <AnatomyLabel palette={palette} x={250} y={550} points="370,550 690,550">
        item
      </AnatomyLabel>
      <AnatomyLabel palette={palette} x={1000} y={460} points="880,460 980,460">
        indicator
      </AnatomyLabel>
      <AnatomyLabel palette={palette} x={1000} y={640} points="896,640 980,640">
        control
      </AnatomyLabel>
    </svg>
  )
})
