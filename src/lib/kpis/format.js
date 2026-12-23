import { feedDay } from '../frtl-utility.js'

const label = (options) => (d) => feedDay(d).toLocaleDateString('en-US', options)

// a feed date as shown on a page: 'Dec 23', '12/23', 'Dec'
export const day = label({ month: 'short', day: 'numeric' })
export const shortDay = label({ month: 'numeric', day: 'numeric' })
export const month = label({ month: 'short' })

// what a kpi shows in its Current column
export const count = (rows) => `${rows.length}`
export const thousands = (field) => (rows) =>
  `$${(rows.reduce((a, r) => a + r[field], 0) / 1000).toFixed(0)}k`.replace('$0', '<$1')
export const countAndThousands = (field) => (rows) => `${count(rows)} (${thousands(field)(rows)})`

export const total = (rows, field) => rows.map((r) => parseInt(r[field])).reduce((a, b) => a + b, 0)
