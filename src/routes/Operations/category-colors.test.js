// every category the feeds send gets a color of its own (#146). the names are the ones in
// LoadsByTypeV2.sql, AvgDailyLoadsV2.sql and DriversByFleetByTerminalV1.sql
import { it, expect } from 'vitest'
import { getConfig as loadsByType } from './LoadsByType.js'
import { getConfig as loadsByMonth } from './AverageLoadsByMonth.js'
import { getConfig as driversByFleet } from './DriversByFleetByTerminal.js'

const loads = ['AGG', 'DRY', 'CHM', 'GAS', 'OTH']
const fleets = ['WTR', 'DRY', 'CHM', 'GAS', 'OTH']
const d = {
  OperationsV1: {
    tds: '2026-12-23T10:00:00-05:00',
    LoadsByTypeV2: loads.map((cat) => ({ cat, 1: 1, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1 })),
    AvgDailyLoadsV2: loads.map((CAT) => ({ CAT, 'FM01-01': 1 })),
    DriversByFleetByTerminalV1: fleets.map((Fleet) => ({ Terminal: 'JAC', Fleet, Cnt: 1 })),
    ICDriversByTerminalV1: [],
  },
}
const colors = async (getConfig) =>
  Object.fromEntries((await getConfig(d)).data.datasets.map((x) => [x.label, x.backgroundColor]))

it.each([['loads by type', loadsByType], ['loads by month', loadsByMonth], ['drivers by fleet', driversByFleet]])(
  '%s: five categories, five colors', async (_, getConfig) => {
    const used = Object.values(await colors(getConfig))
    expect(used.filter(Boolean)).toHaveLength(5)
    expect(new Set(used).size).toBe(5)
  })

it('water is the same blue on every card', async () => {
  expect((await colors(loadsByType)).AGG).toBe((await colors(driversByFleet)).WTR)
})
