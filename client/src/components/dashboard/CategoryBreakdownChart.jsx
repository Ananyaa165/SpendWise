import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { formatPaise } from '../../utils/formatCurrency.js'

const categoryColors = [
  '#427d56',
  '#6fa77a',
  '#9fc7a5',
  '#b9a76b',
  '#64829a',
  '#8b79a8',
  '#d18a69',
  '#a0a8aa',
]

function CategoryBreakdownChart({ categories }) {
  return (
    <section className="chart-card">
      <div className="chart-card-heading">
        <div>
          <h2>Spending by category</h2>
          <p>Current month expenses</p>
        </div>
      </div>

      {categories.length === 0 ? (
        <div className="chart-empty">
          <p>No category spending to show this month.</p>
        </div>
      ) : (
        <div className="category-chart-layout">
          <div className="category-chart">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categories}
                  dataKey="amountPaise"
                  nameKey="category"
                  innerRadius="62%"
                  outerRadius="88%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {categories.map((category, index) => (
                    <Cell
                      key={category.category}
                      fill={categoryColors[index % categoryColors.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={value => formatPaise(Number(value))}
                  contentStyle={{
                    border: '1px solid #e7ebe8',
                    borderRadius: '12px',
                    boxShadow: '0 8px 25px #17283f14',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="category-legend">
            {categories.map((category, index) => (
              <li key={category.category}>
                <span
                  className="category-dot"
                  style={{ backgroundColor: categoryColors[index % categoryColors.length] }}
                  aria-hidden="true"
                />
                <span className="category-name">{category.category}</span>
                <strong>{formatPaise(category.amountPaise)}</strong>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export default CategoryBreakdownChart
