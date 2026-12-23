import { FleetColors } from '../../chart-shared.js'
import { addDays, feedDay } from '../../frtl-utility.js'
import { bar, barOptions } from '../charts.js'
import { shortDay } from '../format.js'

// the feed's columns are weeks back, oldest first on the chart
const weeks = [6, 5, 4, 3, 2, 1]

export default {
  id: 'loads-by-type',
  title: ['Loads/Type', '6 Weeks'],
  size: 12,
  compute: ({ OperationsV1: { tds, LoadsByTypeV2: rows } }) => {
    const today = feedDay(tds)
    const monday = addDays(today, 1 - today.getDay())
    return bar(
      weeks.map((w) => shortDay(addDays(monday, -7 * w))),
      rows.map((x) => ({
        label: x.cat,
        backgroundColor: FleetColors[x.cat],
        data: weeks.map((w) => x[w]),
      })),
      barOptions(),
    )
  },
}
