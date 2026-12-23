import { FleetColors, months } from '../../chart-shared.js'
import { bar, barOptions } from '../charts.js'

// the feed's month columns are named FM01-01, the calendar month last
export default {
  id: 'average-loads-by-month',
  title: ['μ Loads/Day', 'CFY by Month'],
  size: 6,
  compute: ({ OperationsV1: { AvgDailyLoadsV2: rows } }) => bar(
    Object.keys(rows[0]).slice(1).map((x) => months[x.split('-')[1] - 1]),
    rows.map(({ CAT, ...loads }) => ({
      label: CAT,
      backgroundColor: FleetColors[CAT],
      data: Object.values(loads),
    })),
    barOptions(),
  ),
}
