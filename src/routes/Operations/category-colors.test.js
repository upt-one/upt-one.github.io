// every category the feeds send gets a color of its own (#146). the names are the ones in
// LoadsByTypeV3.sql,AvgDailyLoadsV2.sql and DriversByFleetByTerminalV1.sql
import { it, expect } from 'vitest'
import loadsByType from '$lib/kpis/operations/loads-by-type.js'
import loadsByMonth from '$lib/kpis/operations/average-loads-by-month.js'
import driversByFleet from '$lib/kpis/operations/drivers-by-fleet.js'

const loads = ['AGG', 'DRY', 'CHM', 'GAS', 'OTH']
const fleets = ['WTR', 'DRY', 'CHM', 'GAS', 'OTH']
const d = {
  OperationsV1: {
    tds: '2026-12-23T10:00:00-05:00',
    LoadsByTypeV3: loads.map((cat) => ({ cat, WeekStart: '2026-12-14', WeekLabel: '12/14', Cnt: 1 })),
    AvgDailyLoadsV2: loads.map((CAT) => ({ CAT, 'FM01-01': 1 })),
    DriversByFleetByTerminalV1: fleets.map((Fleet) => ({ Terminal: 'JAC', Fleet, Cnt: 1 })),
    ICDriversByTerminalV1: [],
  },
}
const colors = (card) => Object.fromEntries(card.compute(d).data.datasets.map((x) => [x.label, x.backgroundColor]))

it.each([['loads by type', loadsByType], ['loads by month', loadsByMonth], ['drivers by fleet', driversByFleet]])(
  '%s: five categories, five colors', (_, card) => {
    const used = Object.values(colors(card))
    expect(used.filter(Boolean)).toHaveLength(5)
    expect(new Set(used).size).toBe(5)
  })

it('water is the same blue on every card', () => {
  expect(colors(loadsByType).AGG).toBe(colors(driversByFleet).WTR)
})
