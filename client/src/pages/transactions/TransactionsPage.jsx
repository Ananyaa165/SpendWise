import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../../services/api.js'
import PageHeading from '../../components/common/PageHeading.jsx'
import TransactionFilters from '../../components/transactions/TransactionFilters.jsx'
import TransactionForm from '../../components/transactions/TransactionForm.jsx'
import TransactionList from '../../components/transactions/TransactionList.jsx'
import { useAuth } from '../../hooks/useAuth.js'

const fetchTransactions = async (token, params) => {
  if (!token) {
    throw new Error('Your session is not ready. Please sign in again.')
  }

  const response = await api.get('/expenses', {
    headers: { Authorization: `Bearer ${token}` },
    params,
  })

  if (!response.data?.success || !Array.isArray(response.data.data)) {
    throw new Error(response.data?.message || 'The server returned an invalid transaction list')
  }

  return response.data.data
}

const getRequestError = error => {
  const response = error.response?.data
  const fieldErrors = {}

  for (const item of response?.errors || []) {
    if (item.field && !fieldErrors[item.field]) {
      fieldErrors[item.field] = item.message
    }
  }

  return {
    message: response?.message
      || (error.response
        ? 'Unable to complete the transaction request.'
        : error.message || 'Unable to reach SpendWise. Check your connection and try again.'),
    fieldErrors,
  }
}

const initialFilters = {
  search: '',
  type: '',
  category: '',
  startDate: '',
  endDate: '',
}

function TransactionsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [transactions, setTransactions] = useState([])
  const [filters, setFilters] = useState(initialFilters)
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [sortBy, setSortBy] = useState('date')
  const [sortDirection, setSortDirection] = useState('desc')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reloadCount, setReloadCount] = useState(0)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [selectedTransaction, setSelectedTransaction] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formError, setFormError] = useState('')
  const [formFieldErrors, setFormFieldErrors] = useState({})
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setDebouncedSearch(filters.search.trim())
    }, 300)

    return () => window.clearTimeout(timeout)
  }, [filters.search])

  useEffect(() => {
    let canceled = false
    const params = { sort: sortBy === 'date' ? sortDirection : 'desc' }

    if (debouncedSearch) params.search = debouncedSearch
    if (filters.type) params.type = filters.type
    if (filters.category) params.category = filters.category
    if (filters.startDate) params.startDate = filters.startDate
    if (filters.endDate) params.endDate = filters.endDate

    fetchTransactions(token, params)
      .then(data => {
        if (!canceled) {
          setTransactions(data)
          setError('')
        }
      })
      .catch(requestError => {
        if (canceled) return
        if (requestError.response?.status === 401) {
          logout()
          navigate('/login', { replace: true })
          return
        }
        setError(getRequestError(requestError).message)
      })
      .finally(() => {
        if (!canceled) setIsLoading(false)
      })

    return () => {
      canceled = true
    }
  }, [
    token,
    filters.type,
    filters.category,
    filters.startDate,
    filters.endDate,
    debouncedSearch,
    sortBy,
    sortDirection,
    reloadCount,
    logout,
    navigate,
  ])

  const visibleTransactions = useMemo(() => {
    const dateOrder = (left, right) => (
      new Date(left.date).getTime() - new Date(right.date).getTime()
    )
    const amountOrder = (left, right) => left.amountPaise - right.amountPaise
    const compare = sortBy === 'amount' ? amountOrder : dateOrder
    const direction = sortDirection === 'asc' ? 1 : -1

    return [...transactions].sort((left, right) => compare(left, right) * direction)
  }, [transactions, sortBy, sortDirection])

  const openCreateForm = () => {
    setSelectedTransaction(null)
    setFormError('')
    setFormFieldErrors({})
    setIsFormOpen(true)
  }

  const openEditForm = transaction => {
    setSelectedTransaction(transaction)
    setFormError('')
    setFormFieldErrors({})
    setIsFormOpen(true)
  }

  const closeForm = () => {
    if (isSubmitting) return
    setIsFormOpen(false)
    setSelectedTransaction(null)
    setFormError('')
    setFormFieldErrors({})
  }

  const handleSave = async payload => {
    setIsSubmitting(true)
    setFormError('')
    setFormFieldErrors({})
    setNotice('')

    try {
      const response = selectedTransaction
        ? await api.put(`/expenses/${selectedTransaction._id}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        })
        : await api.post('/expenses', payload, {
          headers: { Authorization: `Bearer ${token}` },
        })

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to save transaction')
      }

      setIsFormOpen(false)
      setSelectedTransaction(null)
      setNotice(selectedTransaction ? 'Transaction updated.' : 'Transaction added.')
      setIsLoading(true)
      setReloadCount(count => count + 1)
    } catch (requestError) {
      const result = getRequestError(requestError)
      setFormError(result.message)
      setFormFieldErrors(result.fieldErrors)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async transaction => {
    const confirmed = window.confirm(`Delete "${transaction.title}"? This cannot be undone.`)
    if (!confirmed) return

    setDeletingId(transaction._id)
    setError('')
    setNotice('')

    try {
      const response = await api.delete(`/expenses/${transaction._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.data?.success) {
        throw new Error(response.data?.message || 'Unable to delete transaction')
      }

      setNotice('Transaction deleted.')
      setIsLoading(true)
      setReloadCount(count => count + 1)
    } catch (requestError) {
      setError(getRequestError(requestError).message)
    } finally {
      setDeletingId(null)
    }
  }

  const handleFilterChange = (name, value) => {
    setFilters(current => ({ ...current, [name]: value }))
    setIsLoading(true)
    setError('')
    setNotice('')
  }

  const clearFilters = () => {
    setFilters(initialFilters)
    setSortBy('date')
    setSortDirection('desc')
    setIsLoading(true)
    setError('')
    setNotice('')
  }

  const retryLoading = () => {
    setIsLoading(true)
    setError('')
    setReloadCount(count => count + 1)
  }

  const hasActiveFilters = Boolean(
    filters.search || filters.type || filters.category || filters.startDate || filters.endDate,
  )

  return (
    <div className="transactions-page">
      <div className="transactions-heading">
        <PageHeading
          title="Transactions"
          description="Search, review, and manage your income and spending."
        />
        <button
          className="transaction-primary-button"
          type="button"
          onClick={openCreateForm}
          disabled={isSubmitting || Boolean(deletingId)}
        >
          Add transaction
        </button>
      </div>

      {notice && <p className="transaction-notice" role="status">{notice}</p>}
      {error && (
        <div className="transaction-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={retryLoading}>Try again</button>
        </div>
      )}

      <TransactionFilters
        filters={filters}
        sortBy={sortBy}
        sortDirection={sortDirection}
        onFilterChange={handleFilterChange}
        onSortByChange={value => {
          setSortBy(value)
          setIsLoading(true)
          setError('')
        }}
        onSortDirectionChange={value => {
          setSortDirection(value)
          setIsLoading(true)
          setError('')
        }}
        onClear={clearFilters}
      />

      {isLoading && (
        <div className="transactions-loading" role="status" aria-live="polite">
          <span className="dashboard-spinner" aria-hidden="true" />
          Loading transactions…
        </div>
      )}

      {!isLoading && error && transactions.length === 0 && (
        <div className="transactions-empty transactions-empty-error">
          <h2>Transactions couldn’t be loaded</h2>
          <p>{error}</p>
          <button type="button" onClick={retryLoading}>Try again</button>
        </div>
      )}

      {!isLoading && !error && visibleTransactions.length === 0 && (
        <div className="transactions-empty">
          <h2>{hasActiveFilters ? 'No matching transactions' : 'No transactions yet'}</h2>
          <p>
            {hasActiveFilters
              ? 'Try adjusting your search or filters.'
              : 'Add your first income or expense to get started.'}
          </p>
        </div>
      )}

      {!isLoading && visibleTransactions.length > 0 && (
        <TransactionList
          transactions={visibleTransactions}
          isDeleting={Boolean(deletingId)}
          onEdit={openEditForm}
          onDelete={handleDelete}
        />
      )}

      {isFormOpen && (
        <TransactionForm
          key={selectedTransaction?._id || 'new-transaction'}
          transaction={selectedTransaction}
          isSubmitting={isSubmitting}
          error={formError}
          fieldErrors={formFieldErrors}
          onSubmit={handleSave}
          onClose={closeForm}
          onClearFieldError={field => {
            setFormFieldErrors(current => ({ ...current, [field]: '' }))
            setFormError('')
          }}
        />
      )}
    </div>
  )
}

export default TransactionsPage
