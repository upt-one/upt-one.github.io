import { count } from '../format.js'
import { invoices } from '../details.js'

export default {
  id: 'on-hold-for-audit',
  title: 'On Hold for Audit',
  goal: '< 50',
  set: 'invoices',
  where: (row) => row.ivh_invoicestatus === 'HLA',
  current: count,
  detail: invoices,
}
