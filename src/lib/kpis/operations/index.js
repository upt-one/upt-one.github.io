// the operations page, top to bottom. each card has an id, a title, a width in bootstrap
// columns, and compute(data), which returns a chart, a list of charts, or table rows.
//
// not here: the Firjac card (reads FirjacFirstLoadsV1, which the feed stopped sending, #23)
// and LULCharts (reads LULCountsV1, no feed sends it and no page shows it).
import loadsByBillto from './loads-by-billto.js'
import driversByFleet from './drivers-by-fleet.js'
import tractors from './tractors.js'
import loadsByType from './loads-by-type.js'
import averageLoadsByMonth from './average-loads-by-month.js'
import driversPerDay from './drivers-per-day.js'
import loadForecast from './load-forecast.js'
import loadHistory from './load-history.js'
import loadHistoryVsTarget from './load-history-vs-target.js'
import lowLevelAlarms from './low-level-alarms.js'
import loadCharts from './load-charts.js'
import mixLoads from './mix-loads.js'

export const operations = [
  loadsByBillto,
  driversByFleet,
  tractors,
  loadsByType,
  averageLoadsByMonth,
  driversPerDay,
  loadForecast,
  loadHistory,
  loadHistoryVsTarget,
  lowLevelAlarms,
  loadCharts,
  mixLoads,
]
