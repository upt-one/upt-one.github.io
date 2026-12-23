// units at 90% or more of a maintenance interval, per shop, with the units behind each count
export default {
  id: 'pm-due',
  compute: ({ MaintenanceV1: { PMDueV1, PMDueDetailsV1 } }) => ({
    rows: PMDueV1,
    rowDetails: PMDueDetailsV1
      .map((x) => ({
        Terminal: x.shop_name,
        Unit: x.unitnumber,
        Type: x.type,
        DuePct: x.duepercent,
        Interval: x.interval,
        Utilization: x.utilization,
        Factor: x.metertype,
        Description: x.description,
        unittype: x.unittype,
      }))
      .sort((a, b) => a.Unit.localeCompare(b.Unit) || a.Type.localeCompare(b.Type)),
  }),
}
