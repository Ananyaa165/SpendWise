import { useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { PAYMENT_METHODS, TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from './transactionOptions.js'

const localDateValue = () => {
  const now = new Date()
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 10)
}

const amountInputFromPaise = amountPaise => (
  `${Math.floor(amountPaise / 100)}.${String(amountPaise % 100).padStart(2, '0')}`
)

const initialForm = transaction => ({
  title: transaction?.title || '',
  amount: transaction ? amountInputFromPaise(transaction.amountPaise) : '',
  type: transaction?.type || 'expense',
  category: transaction?.category || TRANSACTION_CATEGORIES[0],
  paymentMethod: transaction?.paymentMethod || 'other',
  date: transaction?.date
    ? new Date(transaction.date).toISOString().slice(0, 10)
    : localDateValue(),
  description: transaction?.description || '',
})

const parseInrToPaise = value => {
  const amountText = value.trim()
  if (!/^\d+(?:\.\d{1,2})?$/.test(amountText)) return null

  const [rupees, fraction = ''] = amountText.split('.')
  const paise = BigInt(rupees) * 100n + BigInt(fraction.padEnd(2, '0'))
  if (paise <= 0n || paise > BigInt(Number.MAX_SAFE_INTEGER)) return null
  return Number(paise)
}

function TransactionForm({
  transaction,
  isSubmitting,
  error,
  fieldErrors,
  onSubmit,
  onClose,
  onClearFieldError,
}) {
  const [form, setForm] = useState(() => initialForm(transaction))
  const [validationErrors, setValidationErrors] = useState({})
  const errors = { ...fieldErrors, ...validationErrors }
  const isEditing = Boolean(transaction)

  const updateField = event => {
    const { name, value } = event.target
    setForm(current => ({ ...current, [name]: value }))
    setValidationErrors(current => ({ ...current, [name]: '' }))
    onClearFieldError(name)
  }

  const handleSubmit = event => {
    event.preventDefault()
    const amountPaise = parseInrToPaise(form.amount)
    const nextErrors = {}

    if (!form.title.trim()) nextErrors.title = 'Title is required'
    else if (form.title.trim().length > 100) {
      nextErrors.title = 'Title cannot exceed 100 characters'
    }
    if (amountPaise === null) {
      nextErrors.amount = 'Enter a positive amount with up to two decimal places'
    }
    if (!TRANSACTION_TYPES.some(type => type.value === form.type)) {
      nextErrors.type = 'Select a valid transaction type'
    }
    if (!TRANSACTION_CATEGORIES.includes(form.category)) {
      nextErrors.category = 'Select a valid category'
    }
    if (!PAYMENT_METHODS.some(method => method.value === form.paymentMethod)) {
      nextErrors.paymentMethod = 'Select a valid payment method'
    }
    if (!form.date) nextErrors.date = 'Date is required'
    if (form.description.trim().length > 500) {
      nextErrors.description = 'Description cannot exceed 500 characters'
    }

    setValidationErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    onSubmit({
      title: form.title.trim(),
      amountPaise,
      type: form.type,
      category: form.category,
      paymentMethod: form.paymentMethod,
      date: form.date,
      description: form.description.trim(),
    })
  }

  return (
    <div className="transaction-modal-backdrop">
      <section
        className="transaction-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="transaction-form-title"
      >
        <header className="transaction-modal-header">
          <div>
            <h2 id="transaction-form-title">
              {isEditing ? 'Edit transaction' : 'Add transaction'}
            </h2>
            <p>Amounts are entered in Indian rupees.</p>
          </div>
          <button
            className="transaction-icon-button"
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close form"
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <form className="transaction-form" onSubmit={handleSubmit} noValidate>
          <label className="transaction-form-field" htmlFor="transaction-title">
            Title
            <input
              id="transaction-title"
              name="title"
              type="text"
              maxLength={100}
              value={form.title}
              onChange={updateField}
              aria-invalid={Boolean(errors.title)}
              required
            />
            {errors.title && <span className="transaction-field-error">{errors.title}</span>}
          </label>

          <div className="transaction-form-grid">
            <label className="transaction-form-field" htmlFor="transaction-amount">
              Amount (INR)
              <input
                id="transaction-amount"
                name="amount"
                type="number"
                min="0.01"
                max="90071992547409.91"
                step="0.01"
                inputMode="decimal"
                placeholder="0.00"
                value={form.amount}
                onChange={updateField}
                aria-invalid={Boolean(errors.amount)}
                required
              />
              {errors.amount && <span className="transaction-field-error">{errors.amount}</span>}
            </label>

            <label className="transaction-form-field" htmlFor="transaction-type">
              Type
              <select
                id="transaction-type"
                name="type"
                value={form.type}
                onChange={updateField}
                aria-invalid={Boolean(errors.type)}
                required
              >
                {TRANSACTION_TYPES.map(type => (
                  <option key={type.value} value={type.value}>{type.label}</option>
                ))}
              </select>
              {errors.type && <span className="transaction-field-error">{errors.type}</span>}
            </label>

            <label className="transaction-form-field" htmlFor="transaction-category">
              Category
              <select
                id="transaction-category"
                name="category"
                value={form.category}
                onChange={updateField}
                aria-invalid={Boolean(errors.category)}
                required
              >
                {TRANSACTION_CATEGORIES.map(category => (
                  <option key={category} value={category}>{category}</option>
                ))}
              </select>
              {errors.category && <span className="transaction-field-error">{errors.category}</span>}
            </label>

            <label className="transaction-form-field" htmlFor="transaction-method">
              Payment method
              <select
                id="transaction-method"
                name="paymentMethod"
                value={form.paymentMethod}
                onChange={updateField}
                aria-invalid={Boolean(errors.paymentMethod)}
                required
              >
                {PAYMENT_METHODS.map(method => (
                  <option key={method.value} value={method.value}>{method.label}</option>
                ))}
              </select>
              {errors.paymentMethod && (
                <span className="transaction-field-error">{errors.paymentMethod}</span>
              )}
            </label>

            <label className="transaction-form-field" htmlFor="transaction-date">
              Date
              <input
                id="transaction-date"
                name="date"
                type="date"
                value={form.date}
                onChange={updateField}
                aria-invalid={Boolean(errors.date)}
                required
              />
              {errors.date && <span className="transaction-field-error">{errors.date}</span>}
            </label>
          </div>

          <label className="transaction-form-field" htmlFor="transaction-description">
            Description <span className="transaction-optional">(optional)</span>
            <textarea
              id="transaction-description"
              name="description"
              maxLength={500}
              rows={3}
              value={form.description}
              onChange={updateField}
              aria-invalid={Boolean(errors.description)}
            />
            {errors.description && (
              <span className="transaction-field-error">{errors.description}</span>
            )}
          </label>

          {error && <p className="transaction-error" role="alert">{error}</p>}

          <footer className="transaction-form-actions">
            <button
              className="transaction-secondary-button"
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button className="transaction-primary-button" type="submit" disabled={isSubmitting}>
              {isSubmitting && <LoaderCircle className="spinner" size={17} aria-hidden="true" />}
              {isSubmitting
                ? 'Saving…'
                : isEditing
                  ? 'Save changes'
                  : 'Add transaction'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default TransactionForm
