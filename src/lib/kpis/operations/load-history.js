import { against, byTerminal, dayColumns, last10, onDay } from '../terminal-days.js'

// actual loads against what that day's scheduled drivers should have hauled
export default {
  id: 'load-history',
  title: ['Load History vs Forecast (Gas)', 'Daily Actuals + 6 Wk Avgs'],
  size: 12,
  compute: ({ OperationsV1: { tds, LoadHistoryV1: history, DriverCountPerDayV1: drivers } }) => history
    .map((row) => [row, byTerminal(drivers, row.Terminal)])
    .filter(([, scheduled]) => scheduled)
    .map(([row, scheduled]) => ({
      Terminal: row.Terminal,
      ...dayColumns(tds, last10, (offset) =>
        against(onDay(row, offset), row.ALC * (onDay(scheduled, offset) ?? 0))),
      'M-F': row['M-F'].toFixed(0),
      'S+S': row['S+S'].toFixed(0),
      ALC: row.ALC.toFixed(1),
    })),
}
