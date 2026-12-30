import { FleetColors } from '../../chart-shared.js'
import { bar, barOptions } from '../charts.js'

const unique = (values) => [...new Set(values)]

// the feed cuts the weeks, monday to sunday, and names each one. nothing here works out a date.
export default {
  id: 'loads-by-type',
  title: ['Loads/Type', '6 Weeks, Mon-Sun'],
  size: 12,
  compute: ({ OperationsV1: { LoadsByTypeV3: rows } }) => {
    const weeks = unique(rows.map((x) => x.WeekStart)).sort()
    return bar(
      weeks.map((week) => rows.find((x) => x.WeekStart === week).WeekLabel),
      unique(rows.map((x) => x.cat)).map((cat) => ({
        label: cat,
        backgroundColor: FleetColors[cat],
        data: weeks.map((week) => rows.find((x) => x.cat === cat && x.WeekStart === week)?.Cnt ?? 0),
      })),
      barOptions(),
    )
  },
}
