import { thousands } from '../format.js'
import { invoices } from '../details.js'

export const isUnbilled = (row) => row.ivh_invoicestatus === 'HLD'

export default {
  id: 'unbilled-total',
  title: 'Unbilled Revenue - Total',
  goal: '< $350k',
  set: 'invoices',
  where: isUnbilled,
  current: thousands('ivh_totalcharge'),
  detail: invoices,
}
