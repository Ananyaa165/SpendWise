import { ArrowDownLeft, ArrowUpRight, Wallet, CalendarDays, ListChecks } from 'lucide-react'

const icons = {
  income: ArrowDownLeft,
  expense: ArrowUpRight,
  balance: Wallet,
  today: CalendarDays,
  count: ListChecks,
}

function MetricCard({ label, amount, kind }) {
  const Icon = icons[kind]

  return (
    <article className={`metric-card metric-card-${kind}`}>
      <div className="metric-card-top">
        <span className="metric-label">{label}</span>
        <span className="metric-icon">
          <Icon size={18} strokeWidth={1.9} aria-hidden="true" />
        </span>
      </div>
      <p className="metric-value">{amount}</p>
    </article>
  )
}

export default MetricCard
