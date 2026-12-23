import { TerminalColors } from '../../chart-shared.js'
import { addMonths, feedDay } from '../../frtl-utility.js'
import { bar, barOptions, labelUnlessZero } from '../charts.js'
import { month } from '../format.js'

// the feed's columns are months back, '-11' to '-1', then 'c' for the current month
const back = [...Array(12).keys()].reverse()
const column = (n) => (n === 0 ? 'c' : `-${n}`)

// loads carrying both gas and diesel. rows is the same data for the download button.
export default {
  id: 'mix-loads',
  title: ['Mix Loads', '12 Month'],
  size: 12,
  compute: ({ OperationsV1: { tds, MixLoadsV1: rows } }) => {
    const today = feedDay(tds)
    const labels = back.map((n) => month(addMonths(today, -n)))
    const options = barOptions({ atLeast15: true, label: labelUnlessZero('') })
    options.scales.x.ticks.maxTicksLimit = null
    Object.assign(options.plugins.legend, { display: true, position: 'bottom' })
    return bar(
      labels,
      rows.map((x, i) => ({
        label: x.terminal,
        backgroundColor: TerminalColors[i] ?? TerminalColors[0],
        data: back.map((n) => x[column(n)] ?? 0),
      })),
      options,
      {
        rows: rows.map((x) => ({
          Terminal: x.terminal,
          ...Object.fromEntries(back.map((n, i) => [labels[i], x[column(n)]])),
        })),
      },
    )
  },
}
