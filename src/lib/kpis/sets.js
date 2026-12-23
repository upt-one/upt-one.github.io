// the base rows the billing kpis are cut from. each set is one feed table and the column that
// holds its company (revtype1, #46). a kpi names a set and says which rows it keeps, so a set
// is described here once however many kpis use it.
const sets = {
  invoices: ['BillingV1', 'InvoicesV2', 'ivh_revtype1'],
  lostAccessorials: ['BillingV1', 'LostAccessorialsV2', 'ivh_revtype1'],
  doNotInvoice: ['BillingV1', 'OrdersV2', 'ord_revtype1'],
  unrateable: ['BillingV1', 'UnrateableV2', 'ord_revtype1'],
  nonCompletions: ['BillingV1', 'NonCompletionsV2', 'ord_revtype1'],
  lateCompletions: ['BillingV1', 'LateCompletionsV2', 'ord_revtype1'],
  manualCompletions: ['BillingV1', 'ManualCompletionsV2', 'ord_revtype1'],
  missingPaperwork: ['EbeV1', 'MissingPaperworkV2', 'ord_revtype1'],
  mobileCapture: ['EbeV1', 'MobileCaptureV2', 'ord_revtype1'],
}

export const setNames = Object.keys(sets)

// every set for one payload, cut to one company when a division is picked
export const readSets = (data, division = '') =>
  Object.fromEntries(Object.entries(sets).map(([name, [feed, table, company]]) => {
    const rows = data[feed][table]
    return [name, division ? rows.filter((r) => r[company] === division) : rows]
  }))
