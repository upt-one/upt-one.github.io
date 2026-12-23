import { against, byTerminal, dayColumns, last10, onDay } from '../terminal-days.js'

// actual loads against the terminal's target for that weekday. Targets is seven numbers,
// sunday first. only terminals with scheduled drivers show.
export default {
  id: 'load-history-vs-target',
  title: ['Load History vs Targets (Gas)', 'Daily Actuals'],
  size: 12,
  compute: ({ OperationsV1: { tds, LoadHistoryV1: history, DriverCountPerDayV1: drivers, TargetsV1: targets } }) => history
    .filter((row) => byTerminal(drivers, row.Terminal))
    .map((row) => {
      const week = byTerminal(targets, row.Terminal)?.Targets?.split(',') ?? []
      return {
        Terminal: row.Terminal,
        ...dayColumns(tds, last10, (offset, date) =>
          against(onDay(row, offset), Number(week[date.getDay()] ?? 0))),
      }
    }),
}
