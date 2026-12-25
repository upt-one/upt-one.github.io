import { total } from '../format.js'
import { driverRate } from '../details.js'

export default {
  id: 'mobile-capture-success',
  title: 'Mobile Capture Success',
  goal: '95%',
  set: 'mobileCapture',
  // a division filter can empty the set, and nothing to count is not 0%
  current: (rows) => (rows.length
    ? `${(total(rows, 'DriverScanCount') * 100.0 / total(rows, 'TotalCount')).toFixed(0)}%`
    : 'n/a'),
  detail: driverRate({
    field: 'DriverScanCount',
    success: (row) => row.DriverScanCount,
    thdr: 'Driver Scan %',
    sumv: (tt) => `${tt.SuccessRate.toFixed(0)}%`,
  }),
}
