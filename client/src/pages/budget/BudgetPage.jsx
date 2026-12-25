import { useCallback, useEffect, useMemo, useState } from 'react'
import { AlertTriangle, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, LoaderCircle, Save } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import BudgetCard from '../../components/dashboard/BudgetCard.jsx'
import PageHeading from '../../components/common/PageHeading.jsx'
import { useAuth } from '../../hooks/useAuth.js'
import api from '../../services/api.js'
import { formatPaise } from '../../utils/formatCurrency.js'

const MIN_BUDGET_YEAR = 2020

const currentUtcMonth = () => {
  const now = new Date()
  return { year: now.getUTCFullYear(), month: now.getUTCMonth() + 1 }
}

const getMonthDateRange = (year, month) => ({
  startDate: new Date(Date.UTC(year, month - 1, 1)).toISOString().slice(0, 10),
  endDate: new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10),
})

const normalizeBudget = summary => {
  const budget = summary.budget || summary
  const utilizationPercentage = summary.utilizationPercentage ?? summary.utilizationPercent

  return {
    amountPaise: summary.amountPaise ?? budget.amountPaise,
    spentPaise: summary.spentPaise,
    remainingPaise: summary.remainingPaise,
    utilizationPercentage,
    status: summary.status,
  }
}

const amountInputFromPaise = amountPaise => (
  `${Math.floor(amountPaise / 100)}.${String(amountPaise % 100).padStart(2, '0')}`
)

const parseInrToPaise = value => {
  const amountText = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(amountText)) return null

  const [rupees, fraction = ''] = amountText.split('.')
  const amountPaise = BigInt(rupees) * 100n + BigInt(fraction.padEnd(2, '0'))
  if (amountPaise <= 0n || amountPaise > BigInt(Number.MAX_SAFE_INTEGER)) return null
  return Number(amountPaise)
}

function BudgetPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [selectedMonth, setSelectedMonth] = useState(currentUtcMonth)
  const [budget, setBudget] = useState(null)
  const [spentPaise, setSpentPaise] = useState(0)
  const [hasExpenses, setHasExpenses] = useState(false)
  const [amount, setAmount] = useState('')
  const [amountError, setAmountError] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  const { year, month } = selectedMonth
  const currentMonth = useMemo(() => currentUtcMonth(), [])
  const isCurrentMonth = year === currentMonth.year && month === currentMonth.month
  const canGoForward = year < currentMonth.year
    || (year === currentMonth.year && month < currentMonth.month)
  const displayMonth = useMemo(
    () => new Intl.DateTimeFormat('en-IN', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(year, month - 1, 1))),
    [year, month],
  )

  const loadMonth = useCallback(async () => {
    if (!token) {
      setError('Your session is not ready. Please sign in again.')
      setIsLoading(false)
      return
    }

    setIsLoading(true)
    setError('')
    setMessage('')
    setHasExpenses(false)

    try {
      const response = await api.get(`/budgets/${year}/${month}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || 'The server returned an invalid budget response')
      }

      const summary = normalizeBudget(response.data.data)
      setBudget(summary)
      setSpentPaise(summary.spentPaise)
      setHasExpenses(summary.spentPaise > 0)
      setAmount(amountInputFromPaise(summary.amountPaise))
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }

      if (requestError.response?.status !== 404) {
        setError(
          requestError.response?.data?.message
            || requestError.message
            || 'Unable to load this month’s budget.',
        )
        setBudget(null)
        setAmount('')
        return
      }

      setBudget(null)
      setAmount('')
      try {
        const { startDate, endDate } = getMonthDateRange(year, month)
        const expensesResponse = await api.get('/expenses', {
          headers: { Authorization: `Bearer ${token}` },
          params: { type: 'expense', startDate, endDate },
        })

        if (!expensesResponse.data?.success || !Array.isArray(expensesResponse.data.data)) {
          setError(
            expensesResponse.data?.message || 'The server returned an invalid expenses response',
          )
          return
        }

        const expenses = expensesResponse.data.data
        const invalidExpense = expenses.some(expense => (
          !Number.isSafeInteger(expense.amountPaise) || expense.amountPaise < 0
        ))
        if (invalidExpense) {
          setError('The server returned an invalid expense amount')
          return
        }
        const total = expenses.reduce((sum, expense) => sum + expense.amountPaise, 0)
        if (!Number.isSafeInteger(total)) {
          setError('The monthly expense total exceeds the supported amount')
          return
        }

        setSpentPaise(total)
        setHasExpenses(expenses.length > 0)
      } catch (expensesError) {
        if (expensesError.response?.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }
        setError(
          expensesError.response?.data?.message
            || expensesError.message
            || 'Unable to load expenses for this month.',
        )
      }
    } finally {
      setIsLoading(false)
    }
  }, [token, year, month, logout, navigate])

  useEffect(() => {
    let canceled = false
    Promise.resolve().then(() => {
      if (!canceled) loadMonth()
    })

    return () => {
      canceled = true
    }
  }, [loadMonth, reloadKey])

  const changeMonth = direction => {
    setSelectedMonth(current => {
      const next = new Date(Date.UTC(current.year, current.month - 1 + direction, 1))
      return { year: next.getUTCFullYear(), month: next.getUTCMonth() + 1 }
    })
    setError('')
    setMessage('')
    setAmountError('')
  }

  const handleSave = async event => {
    event.preventDefault()
    const amountPaise = parseInrToPaise(amount)
    if (amountPaise === null) {
      setAmountError('Enter a positive amount with up to two decimal places.')
      return
    }
    if (!token) {
      setError('Your session has expired. Please sign in again.')
      return
    }

    setIsSaving(true)
    setAmountError('')
    setError('')
    setMessage('')
    try {
      const response = await api.put(
        `/budgets/${year}/${month}`,
        { amountPaise },
        { headers: { Authorization: `Bearer ${token}` } },
      )
      if (!response.data?.success || !response.data.data) {
        throw new Error(response.data?.message || 'The server returned an invalid budget response')
      }

      setMessage('Monthly budget saved successfully.')
      setReloadKey(key => key + 1)
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        logout()
        navigate('/login', { replace: true })
        return
      }

      const validationError = requestError.response?.data?.errors?.find(
        item => item.field === 'amountPaise',
      )
      setAmountError(validationError?.message || '')
      setError(
        requestError.response?.data?.message
          || requestError.message
          || 'Unable to save the monthly budget.',
      )
    } finally {
      setIsSaving(false)
    }
  }

  const displayBudget = budget
    ? { ...budget, spentPaise, remainingPaise: budget.amountPaise - spentPaise }
    : null

  return (
    <div className="budget-page">
      <div className="budget-page-heading">
        <PageHeading
          title="Monthly budget"
          description="Plan your spending and keep your goals in view."
        />
      </div>

      <section className="budget-period-panel" aria-label="Selected budget month">
        <div className="budget-period-title">
          <span className="budget-period-icon"><CalendarDays size={19} aria-hidden="true" /></span>
          <div>
            <span className="budget-period-label">Selected month</span>
            <h2>{displayMonth}</h2>
          </div>
        </div>
        <div className="budget-period-actions">
          <button
            type="button"
            className="budget-period-button"
            onClick={() => changeMonth(-1)}
            disabled={isLoading || (year === MIN_BUDGET_YEAR && month === 1)}
            aria-label="View previous month"
          >
            <ChevronLeft size={18} aria-hidden="true" />
            <span>Previous</span>
          </button>
          <button
            type="button"
            className="budget-period-button"
            onClick={() => changeMonth(1)}
            disabled={isLoading || !canGoForward}
            aria-label="View next month"
          >
            <span>Next</span>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </section>

      {message && (
        <p className="budget-feedback budget-feedback-success" role="status">
          <CheckCircle2 size={17} aria-hidden="true" />
          {message}
        </p>
      )}
      {error && <p className="budget-feedback budget-feedback-error" role="alert">{error}</p>}

      {isLoading ? (
        <div className="budget-page-loading" role="status" aria-live="polite">
          <LoaderCircle size={20} className="budget-spinner" aria-hidden="true" />
          Loading {displayMonth} budget…
        </div>
      ) : !error ? (
        <>
          <section className="budget-overview-grid" aria-label="Monthly budget overview">
            <article className="budget-overview-card">
              <span>Monthly budget</span>
              <strong>{budget ? formatPaise(budget.amountPaise) : 'Not set'}</strong>
            </article>
            <article className="budget-overview-card">
              <span>Total expenses</span>
              <strong>{formatPaise(spentPaise)}</strong>
              {!hasExpenses && <small>No expenses recorded this month</small>}
            </article>
            <article className="budget-overview-card">
              <span>{budget ? 'Remaining budget' : 'Budget status'}</span>
              <strong>
                {budget ? formatPaise(budget.remainingPaise) : 'No budget set'}
              </strong>
            </article>
          </section>

          <BudgetCard budget={displayBudget} />

          {budget && budget.status === 'warning' && (
            <p className="budget-status-message budget-warning-message">
              <AlertTriangle size={17} aria-hidden="true" />
              You have used at least 80% of this month’s budget.
            </p>
          )}
          {budget && budget.status === 'exceeded' && (
            <p className="budget-status-message budget-exceeded-message">
              <AlertTriangle size={17} aria-hidden="true" />
              Your spending is over this month’s budget.
            </p>
          )}

          <section className="budget-editor-panel">
            <div className="budget-editor-copy">
              <h2>{budget ? 'Update this month’s budget' : 'Set a monthly budget'}</h2>
              <p>
                {isCurrentMonth
                  ? 'Choose a limit for your spending this month.'
                  : `Set or update the budget for ${displayMonth}.`}
              </p>
            </div>
            <form className="budget-editor-form" onSubmit={handleSave} noValidate>
              <label htmlFor="monthly-budget-amount">Budget amount (INR)</label>
              <div className="budget-editor-input-row">
                <input
                  id="monthly-budget-amount"
                  type="number"
                  min="0.01"
                  max="90071992547409.91"
                  step="0.01"
                  inputMode="decimal"
                  placeholder="e.g. 15000.00"
                  value={amount}
                  onChange={event => {
                    setAmount(event.target.value)
                    setAmountError('')
                    setError('')
                    setMessage('')
                  }}
                  aria-invalid={Boolean(amountError)}
                  aria-describedby={amountError ? 'budget-amount-error' : undefined}
                  disabled={isSaving}
                />
                <button type="submit" className="budget-save-button" disabled={isSaving}>
                  {isSaving
                    ? <LoaderCircle size={17} className="budget-spinner" aria-hidden="true" />
                    : <Save size={17} aria-hidden="true" />}
                  {isSaving ? 'Saving…' : budget ? 'Update budget' : 'Set budget'}
                </button>
              </div>
              {amountError && (
                <span id="budget-amount-error" className="budget-field-error">
                  {amountError}
                </span>
              )}
            </form>
          </section>
        </>
      ) : (
        <div className="budget-load-error">
          <p>We couldn’t load this month’s budget information.</p>
          <button type="button" onClick={() => setReloadKey(key => key + 1)}>
            Try again
          </button>
        </div>
      )}
    </div>
  )
}

export default BudgetPage
