import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import PageHeading from '../../components/common/PageHeading.jsx'
import BudgetCard from '../../components/dashboard/BudgetCard.jsx'
import CategoryBreakdownChart from '../../components/dashboard/CategoryBreakdownChart.jsx'
import MetricCard from '../../components/dashboard/MetricCard.jsx'
import MonthlyTrendsChart from '../../components/dashboard/MonthlyTrendsChart.jsx'
import RecentTransactions from '../../components/dashboard/RecentTransactions.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import { formatPaise } from '../../utils/formatCurrency.js'

const getPayload = (response, label) => {
  if (!response.data?.success) {
    throw new Error(response.data?.message || `Unable to load ${label}`)
  }
  return response.data.data
}

const getBudgetSummary = (currentBudget, summaryBudget) => {
  let budget
  if (currentBudget?.budget) {
    budget = {
      amountPaise: currentBudget.budget.amountPaise,
      spentPaise: currentBudget.spentPaise,
      remainingPaise: currentBudget.remainingPaise,
      utilizationPercentage: currentBudget.utilizationPercent,
      status: currentBudget.status,
    }
  } else {
    budget = summaryBudget
  }

  if (budget == null) return null

  const paiseFields = [
    'amountPaise',
    'spentPaise',
    'remainingPaise',
  ]
  const missingField = paiseFields.find(
    field => !Number.isSafeInteger(budget[field]),
  ) || (!Number.isFinite(budget.utilizationPercentage) && 'utilizationPercentage')
    || (typeof budget.status !== 'string' && 'status')
  if (missingField) {
    throw new Error(
      `The budget API response is missing a valid field: ${missingField}`,
    )
  }

  return budget
}

const fetchDashboardData = async token => {
  if (!token) {
    throw new Error('Your session is not ready. Please sign in again.')
  }

  const authConfig = {
    headers: { Authorization: `Bearer ${token}` },
  }
  const [
    summaryResponse,
    categoriesResponse,
    monthlyResponse,
    budgetResponse,
    expensesResponse,
  ] = await Promise.all([
    api.get('/dashboard/summary', authConfig),
    api.get('/dashboard/categories', authConfig),
    api.get('/dashboard/monthly', authConfig),
    api.get('/budgets/current', authConfig).catch(requestError => {
      if (requestError.response?.status === 404) {
        return { data: { success: true, data: null } }
      }
      throw requestError
    }),
    api.get('/expenses', { ...authConfig, params: { sort: 'desc' } }),
  ])

  const summary = getPayload(summaryResponse, 'dashboard summary')
  const categories = getPayload(categoriesResponse, 'category breakdown')
  const monthly = getPayload(monthlyResponse, 'monthly trends')
  const currentBudget = getPayload(budgetResponse, 'monthly budget')
  const transactions = getPayload(expensesResponse, 'transactions')

  if (
    !summary ||
    !Array.isArray(categories) ||
    !Array.isArray(monthly) ||
    !Array.isArray(transactions)
  ) {
    throw new Error('The server returned dashboard data in an unexpected format')
  }

  const summaryFields = [
    'incomePaise',
    'expensesPaise',
    'balancePaise',
    'todayExpensesPaise',
    'transactionCount',
  ]
  const missingSummaryField = summaryFields.find(
    field => !Number.isSafeInteger(summary[field]),
  )
  if (missingSummaryField) {
    throw new Error(
      `The dashboard summary is missing a required field: ${missingSummaryField}`,
    )
  }
  if (
    categories.some(category => (
      typeof category.category !== 'string'
      || !Number.isSafeInteger(category.amountPaise)
    ))
  ) {
    throw new Error('The category API response is missing category totals')
  }
  if (
    monthly.some(month => (
      typeof month.month !== 'string'
      || !Number.isSafeInteger(month.incomePaise)
      || !Number.isSafeInteger(month.expensesPaise)
    ))
  ) {
    throw new Error('The monthly trends response is missing required totals')
  }
  if (
    transactions.some(transaction => (
      typeof transaction._id !== 'string'
      || typeof transaction.title !== 'string'
      || !Number.isSafeInteger(transaction.amountPaise)
      || !['income', 'expense'].includes(transaction.type)
    ))
  ) {
    throw new Error('The expenses API response is missing transaction details')
  }

  return {
    summary,
    categories,
    monthly,
    budget: getBudgetSummary(currentBudget, summary.budget),
    transactions: transactions.slice(0, 5),
  }
}

function DashboardPage() {
  const { logout, token } = useAuth()
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)

  useEffect(() => {
    let canceled = false

    fetchDashboardData(token)
      .then(data => {
        if (!canceled) setDashboard(data)
      })
      .catch(requestError => {
        if (canceled) return
        if (requestError.response?.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }

        setError(
          requestError.response?.data?.message
            || requestError.message
            || 'Unable to load your dashboard. Please try again.',
        )
      })
      .finally(() => {
        if (!canceled) setIsLoading(false)
      })

    return () => {
      canceled = true
    }
  }, [retry, logout, navigate, token])

  const retryLoadingDashboard = () => {
    setError('')
    setIsLoading(true)
    setRetry(value => value + 1)
  }

  if (isLoading && !dashboard) {
    return (
      <main className="dashboard-state" aria-live="polite" aria-busy="true">
        <span className="dashboard-spinner" aria-hidden="true" />
        <p>Loading your financial overview…</p>
      </main>
    )
  }

  if (error && !dashboard) {
    return (
      <section className="dashboard-error" role="alert">
        <h1>We couldn’t load your dashboard</h1>
        <p>{error}</p>
        <button type="button" onClick={retryLoadingDashboard}>
          Try again
        </button>
      </section>
    )
  }

  if (!dashboard) return null

  const { summary, categories, monthly, budget, transactions } = dashboard
  const allTimeWindowIsEmpty = monthly.every(
    month => month.incomePaise === 0 && month.expensesPaise === 0,
  )

  return (
    <div className="dashboard-page">
      <PageHeading
        title="Your overview"
        description="A clear picture of your money this month."
      />

      {error && (
        <div className="dashboard-refresh-error" role="alert">
          {error}
          <button type="button" onClick={retryLoadingDashboard}>
            Retry
          </button>
        </div>
      )}
      {isLoading && (
        <p className="dashboard-refreshing" role="status">Updating your dashboard…</p>
      )}

      <section className="metric-grid" aria-label="Current month summary">
        <MetricCard
          label="Income this month"
          amount={formatPaise(summary.incomePaise)}
          kind="income"
        />
        <MetricCard
          label="Expenses this month"
          amount={formatPaise(summary.expensesPaise)}
          kind="expense"
        />
        <MetricCard
          label="Balance this month"
          amount={formatPaise(summary.balancePaise)}
          kind="balance"
        />
        <MetricCard
          label="Spent today"
          amount={formatPaise(summary.todayExpensesPaise)}
          kind="today"
        />
        <MetricCard
          label="Transactions this month"
          amount={summary.transactionCount.toLocaleString('en-IN')}
          kind="count"
        />
      </section>

      <BudgetCard budget={budget} />

      <section className="dashboard-chart-grid">
        <CategoryBreakdownChart categories={categories} />
        <MonthlyTrendsChart
          months={monthly}
          isEmpty={allTimeWindowIsEmpty}
        />
      </section>

      <RecentTransactions transactions={transactions} />
    </div>
  )
}

export default DashboardPage
