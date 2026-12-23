import { total } from '../format.js'
import { driverRate } from '../details.js'

export default {
  id: 'mobile-capture-success',
  title: 'Mobile Capture Success',
  goal: '95%',
  set: 'mobileCapture',
  // || 1: a division filter can empty the set
  current: (rows) =>
    `${(total(rows, 'DriverScanCount') * 100.0 / (total(rows, 'TotalCount') || 1)).toFixed(0)}%`,
  detail: driverRate({
    field: 'DriverScanCount',
    success: (row) => row.DriverScanCount,
    thdr: 'Driver Scan %',
    sumv: (tt) => `${tt.SuccessRate.toFixed(0)}%`,
  }),
}
