import { byTerminal, dayColumns, next10, onDay, reaches } from '../terminal-days.js'

const isWeekend = (date) => [0, 6].includes(date.getDay())

// scheduled drivers times the terminal's loads per driver (ALC). the bar to reach is the
// terminal's own 6 week average, M-F or S+S, not the numbers in TargetsV1.
export default {
  id: 'load-forecast',
  title: ['Load Forecast vs Targets (Gas)', 'Using 6 Wk ALC + Driver/Day'],
  size: 12,
  compute: ({ OperationsV1: { tds, DriverCountPerDayV1: drivers, LoadHistoryV1: history } }) => drivers
    .map((row) => [row, byTerminal(history, row.Terminal)])
    .filter(([, average]) => average)
    .map(([row, average]) => ({
      Terminal: row.Terminal,
      ...dayColumns(tds, next10, (offset, date) =>
        reaches((onDay(row, offset) * average.ALC).toFixed(0), average[isWeekend(date) ? 'S+S' : 'M-F'])),
      'M-F': average['M-F'],
      'S+S': average['S+S'],
    })),
}
