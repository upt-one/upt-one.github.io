import { count } from '../format.js'
import { doNotInvoice } from '../details.js'
import { dniCsvRow } from '../../../routes/Billing/dni.js'

export default {
  id: 'do-not-invoice-total',
  title: 'Do Not Invoice - Total',
  goal: '< 50',
  set: 'doNotInvoice',
  current: count,
  detail: doNotInvoice(dniCsvRow),
}
