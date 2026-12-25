// the billing page, top to bottom. to add a kpi, write its file and put it in this list.
import { date_diff_indays, feedDay } from '../../frtl-utility.js'
import { readSets } from '../sets.js'
import nonCompletions from './non-completions.js'
import lateCompletions from './late-completions.js'
import orderCompletionSuccess from './order-completion-success.js'
import mobileCaptureSuccess from './mobile-capture-success.js'
import missingPaperworkOld from './missing-paperwork-old.js'
import missingPaperworkTotal from './missing-paperwork-total.js'
import lostAccessorials from './lost-accessorials.js'
import doNotInvoiceOld from './do-not-invoice-old.js'
import doNotInvoiceTotal from './do-not-invoice-total.js'
import unableToBeRated from './unable-to-be-rated.js'
import onHoldForAudit from './on-hold-for-audit.js'
import unbilledOld from './unbilled-old.js'
import unbilledYoung from './unbilled-young.js'
import unbilledTotal from './unbilled-total.js'

export const billing = [
  nonCompletions,
  lateCompletions,
  orderCompletionSuccess,
  mobileCaptureSuccess,
  missingPaperworkOld,
  missingPaperworkTotal,
  lostAccessorials,
  doNotInvoiceOld,
  doNotInvoiceTotal,
  unableToBeRated,
  onHoldForAudit,
  unbilledOld,
  unbilledYoung,
  unbilledTotal,
]

// one kpi's rows: its set, the rows it keeps, plus any column it adds. age(date) is whole days
// from that date to the feed's own timestamp.
export const rowsOf = (kpi, sets, age) => {
  const kept = kpi.where ? sets[kpi.set].filter((row) => kpi.where(row, age)) : sets[kpi.set]
  return kpi.add ? kept.map((row) => ({ ...row, ...kpi.add(row) })) : kept
}

// same shape and order as routes/Billing/BillingKPIs.js getKPIs, plus a stable id per kpi
export const getKPIs = async (data, division = '') => {
  const sets = readSets(data, division)
  const today = feedDay(data.BillingV1.tds) // once, not per row
  const age = (date) => date_diff_indays(date, today)
  return billing.map((kpi) => {
    const rows = rowsOf(kpi, sets, age)
    return { id: kpi.id, KPI: kpi.title, Current: kpi.current(rows), Goal: kpi.goal, rows, ...kpi.detail }
  })
}
