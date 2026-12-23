// the bar chart every operations card draws, and the few ways they differ
import { getDefaultOptions, StackedBarChartLabels } from '../chart-shared.js'

export const plainLabel = (ctx) => `${ctx.dataset.label}: ${ctx.parsed.y}`
// '' leaves a blank line in the tooltip, null drops the line
export const labelUnlessZero = (zero) => (ctx) => (ctx.parsed.y === 0 ? zero : plainLabel(ctx))

export const barTotal = (ctx) => ctx.reduce((a, b) => a + b.raw, 0)

export const barOptions = ({
  stacked = true,
  label = plainLabel,
  footer = (ctx) => [`Total: ${barTotal(ctx)}`],
  everyTick = false, // chart.js drops x labels past 7 by default
  atLeast15 = false, // matt's ask: small charts scale to 15 at minimum
  topDown = false, // tooltip lists the series in the order they stack
} = {}) => {
  const options = getDefaultOptions()
  const { scales, plugins: { tooltip } } = options
  options.layout.padding.top = 50
  scales.y.display = false
  if (stacked) scales.x.stacked = scales.y.stacked = true
  if (everyTick) scales.x.ticks.maxTicksLimit = 100
  if (atLeast15) scales.y.suggestedMax = 15
  if (topDown) tooltip.itemSort = (a, b) => b.datasetIndex - a.datasetIndex
  tooltip.displayColors = true
  tooltip.footerColor = '#858796'
  tooltip.callbacks.label = label
  tooltip.callbacks.footer = footer
  return options
}

export const bar = (labels, datasets, options, { data, ...more } = {}) => ({
  type: 'bar',
  data: { labels, datasets, ...data },
  options,
  plugins: [StackedBarChartLabels],
  ...more,
})
