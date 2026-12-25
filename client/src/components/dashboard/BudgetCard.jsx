import { AlertTriangle, CircleCheck, Wallet } from 'lucide-react'
import { formatPaise } from '../../utils/formatCurrency.js'

function BudgetCard({ budget }) {
  if (!budget) {
    return (
      <section className="budget-card budget-card-empty">
        <div className="budget-empty-icon">
          <Wallet size={19} aria-hidden="true" />
        </div>
        <div>
          <h2>No budget set for this month</h2>
          <p>Create a monthly budget to track your spending progress here.</p>
        </div>
      </section>
    )
  }

  const utilization = Number(budget.utilizationPercentage) || 0
  const safeProgress = Math.min(utilization, 100)
  const isExceeded = budget.status === 'exceeded'
  const isWarning = budget.status === 'warning'
  const statusText = isExceeded
    ? 'Budget exceeded'
    : isWarning
      ? 'Approaching your limit'
      : 'On track'
  const StatusIcon = isExceeded || isWarning ? AlertTriangle : CircleCheck

  return (
    <section className={`budget-card ${isExceeded ? 'budget-card-exceeded' : ''}`}>
      <div className="budget-card-header">
        <div className="budget-title">
          <span className="budget-title-icon">
            <Wallet size={18} aria-hidden="true" />
          </span>
          <div>
            <h2>Monthly budget</h2>
            <p>{formatPaise(budget.spentPaise)} spent of {formatPaise(budget.amountPaise)}</p>
          </div>
        </div>
        <div className={`budget-status ${isExceeded ? 'status-exceeded' : isWarning ? 'status-warning' : ''}`}>
          <StatusIcon size={16} aria-hidden="true" />
          <span>{statusText}</span>
        </div>
      </div>

      <div
        className="budget-progress-track"
        role="progressbar"
        aria-label="Monthly budget utilization"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow={Math.round(safeProgress)}
      >
        <div
          className={`budget-progress-fill ${isExceeded ? 'fill-exceeded' : isWarning ? 'fill-warning' : ''}`}
          style={{ width: `${safeProgress}%` }}
        />
      </div>

      <div className="budget-card-footer">
        <span>{utilization.toLocaleString('en-IN', { maximumFractionDigits: 1 })}% used</span>
        <span className={budget.remainingPaise < 0 ? 'remaining-negative' : ''}>
          {budget.remainingPaise < 0
            ? `${formatPaise(Math.abs(budget.remainingPaise))} over budget`
            : `${formatPaise(budget.remainingPaise)} remaining`}
        </span>
      </div>
    </section>
  )
}

export default BudgetCard
