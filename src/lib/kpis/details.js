// what opens under a billing kpi: how its rows are grouped, and the columns of each row.
// the property names are the ones BillingKPIsRow and BillingKPIsRowDetail read.
import { countBy, sumBy, sumByMany, number_format } from '../frtl-utility.js'
import { day } from './format.js'

// a column is [header, key] or [header, key, value of the row]. the header row and the cells
// both come from the one list, so they cannot fall out of step.
const columns = (cols) => ({
  hdrs: cols.map(([header]) => header),
  mapf: (row) => Object.fromEntries(cols.map(([, key, value]) => [key, value ? value(row) : row[key]])),
})
const dayOf = (key) => (row) => day(row[key])

const number = ['Number', 'ord_hdrnumber']
const billto = ['BillTo', 'ord_billto']
const driver = ['Driver1', 'ord_driver1']
const delivered = ['Delivered', 'ord_completiondate', dayOf('ord_completiondate')]
const route = [billto, ['Shipper', 'ord_shipper'], ['Consignee', 'ord_consignee'], delivered, driver]

// orders, counted per terminal
const orders = (cols, more) => ({
  ...columns(cols),
  thdr: 'Count',
  kfil: 'ord_revtype2',
  tsum: (rows) => countBy(rows, 'ord_revtype2', 'ord_hdrnumber'),
  sumv: (tt) => tt.val.toFixed(0),
  ...more,
})

export const nonCompletions = orders([
  ['Age', 'age'], number, billto,
  ['CompletionDate', 'ord_completiondate', dayOf('ord_completiondate')],
  driver, ['Status', 'ord_status'], ['InvStatus', 'ord_invoicestatus'],
])

export const lateCompletions = orders([
  ['Age', 'age'], number, billto, driver,
  ['Completed', 'ord_completiondate', dayOf('ord_completiondate')],
  ['Updated', 'updated_dt', dayOf('updated_dt')],
  ['Note', 'update_note'], ['UpdatedBy', 'updated_by'],
])

export const missingPaperwork = orders(
  [number, ['InvStatus', 'ord_invoicestatus'], ...route, ['Missing', 'missing']],
  { thdr: 'Amount (Count)', mpf: 'ord_hdrnumber' },
)

// showMPS adds the missing paperwork count beside each group, matched on mpf
export const unrateable = orders([number, ...route], { mpf: 'ord_hdrnumber', showMPS: true })

export const doNotInvoice = (csvf) => orders(
  [number, ...route, ['Reasons', 'errormask', (row) => row.reason]],
  { mpf: 'ord_hdrnumber', showMPS: true, isDNI: true, csvf },
)

const dollarsAndCount = (tt, rows) => `$${number_format(tt.val, 2)} (${rows.length})`

export const invoices = {
  ...columns([
    ['Number', 'ivh_invoicenumber'],
    ['Status', 'ivh_invoicestatus'],
    ['BillTo', 'ivh_billto'],
    ['Shipper', 'ivh_shipper'],
    ['Consignee', 'ivh_consignee'],
    ['Shipped', 'ivh_shipdate', dayOf('ivh_shipdate')],
    ['Delivered', 'ivh_deliverydate', dayOf('ivh_deliverydate')],
    ['Total', 'ivh_totalcharge', (row) => row.ivh_totalcharge.toFixed(2)],
    ['Qty', 'ivh_quantity'],
    ['Ref_Num', 'ref_number'],
  ]),
  thdr: 'Amount (Count)',
  kfil: 'ivh_revtype2',
  tsum: (rows) => sumBy(rows, 'ivh_revtype2', 'ivh_totalcharge'),
  sumv: dollarsAndCount,
  mpf: 'ivh_invoicenumber',
  showMPS: true,
  isInvoice: true,
}

export const lostAccessorials = {
  ...columns([
    ['Terminal', 'ivh_revtype1', (row) => row.ivh_revtype2],
    ['BillTo', 'ivh_billto'],
    ['Invoice#', 'ivh_invoicenumber'],
    ['Description', 'pyt_description'],
    ['Qty', 'pyd_quantity'],
    ['Amount', 'pyd_amount'],
    ['Who', 'pyd_createdby'],
    ['When', 'pyd_createdon', dayOf('pyd_createdon')],
    ['Status', 'ivh_invoicestatus'],
  ]),
  thdr: 'Amount (Count)',
  kfil: 'Date',
  tsum: (rows) => sumBy(rows, 'Date', 'pyd_amount').sort((a, b) => b.key.localeCompare(a.key)),
  sumv: dollarsAndCount,
}

// a success rate per driver, rolled up per terminal, best first. field is the counted column
// the feed sends, success turns a row or a rollup into how many succeeded.
export const driverRate = ({ field, success, thdr, sumv }) => {
  const rate = (row) => ({
    SuccessCount: success(row),
    SuccessRate: Math.round(100.0 * success(row) / row.TotalCount),
    ...row,
  })
  return {
    hdrs: ['Driver', field, 'TotalCount'],
    mapf: rate,
    thdr,
    kfil: 'ord_revtype2',
    tsum: (rows) => sumByMany(rows, 'ord_revtype2', field, 'TotalCount')
      .map((group) => ({ key: group.ord_revtype2, ...rate(group) }))
      .sort((a, b) => b.SuccessRate - a.SuccessRate),
    sumv,
    isDriverStats: true,
  }
}
