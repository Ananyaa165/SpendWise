import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatPaise } from '../../utils/formatCurrency.js'

const formatCompactPaise = amountPaise => new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  notation: 'compact',
  maximumFractionDigits: 1,
}).format(amountPaise / 100)

function MonthlyTrendsChart({ months, isEmpty }) {
  return (
    <section className="chart-card">
      <div className="chart-card-heading">
        <div>
          <h2>Income vs. expenses</h2>
          <p>Monthly totals for the last six months</p>
        </div>
        <div className="trend-legend" aria-label="Chart legend">
          <span><i className="legend-income" />Income</span>
          <span><i className="legend-expenses" />Expenses</span>
        </div>
      </div>

      <div className="monthly-chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={months} margin={{ top: 12, right: 4, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="#edf0ee" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#758092', fontSize: 11 }}
              tickFormatter={month => {
                const [year, number] = month.split('-')
                return new Date(Number(year), Number(number) - 1)
                  .toLocaleDateString('en-IN', { month: 'short' })
              }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              width={57}
              tick={{ fill: '#758092', fontSize: 10 }}
              tickFormatter={formatCompactPaise}
            />
            <Tooltip
              formatter={value => formatPaise(Number(value))}
              labelFormatter={month => {
                const [year, number] = month.split('-')
                return new Date(Number(year), Number(number) - 1)
                  .toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
              }}
              contentStyle={{
                border: '1px solid #e7ebe8',
                borderRadius: '12px',
                boxShadow: '0 8px 25px #17283f14',
              }}
            />
            <Bar dataKey="incomePaise" name="Income" fill="#6fa77a" radius={[5, 5, 0, 0]} />
            <Bar dataKey="expensesPaise" name="Expenses" fill="#263d59" radius={[5, 5, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      {isEmpty && (
        <p className="chart-empty-note">No transactions recorded in the last six months.</p>
      )}
    </section>
  )
}

export default MonthlyTrendsChart
