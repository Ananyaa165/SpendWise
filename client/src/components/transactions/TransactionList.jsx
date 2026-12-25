import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from 'lucide-react'
import { formatPaise } from '../../utils/formatCurrency.js'
import { PAYMENT_METHODS } from './transactionOptions.js'

const formatDate = value => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const paymentLabel = value => (
  PAYMENT_METHODS.find(method => method.value === value)?.label || 'Other'
)

function TransactionList({ transactions, isDeleting, onEdit, onDelete }) {
  return (
    <section className="transaction-list-panel" aria-label="Transactions">
      <div className="transaction-list-heading">
        <h2>All transactions</h2>
        <span>{transactions.length} {transactions.length === 1 ? 'record' : 'records'}</span>
      </div>
      <ul className="transaction-items">
        {transactions.map(transaction => {
          const isIncome = transaction.type === 'income'
          const Icon = isIncome ? ArrowDownLeft : ArrowUpRight

          return (
            <li className="transaction-item" key={transaction._id}>
              <span className={`transaction-type-icon ${isIncome ? 'type-income' : 'type-expense'}`}>
                <Icon size={19} aria-hidden="true" />
              </span>
              <div className="transaction-item-main">
                <div className="transaction-item-title-row">
                  <strong className="transaction-item-title">{transaction.title}</strong>
                  <span className={`transaction-type-pill ${isIncome ? 'pill-income' : 'pill-expense'}`}>
                    {isIncome ? 'Income' : 'Expense'}
                  </span>
                </div>
                <div className="transaction-item-meta">
                  <span>{transaction.category}</span>
                  <span>{paymentLabel(transaction.paymentMethod)}</span>
                  <span>{formatDate(transaction.date)}</span>
                </div>
                {transaction.description && (
                  <p className="transaction-description">{transaction.description}</p>
                )}
              </div>
              <strong className={`transaction-amount ${isIncome ? 'amount-income' : ''}`}>
                {isIncome ? '+' : '−'}{formatPaise(transaction.amountPaise)}
              </strong>
              <div className="transaction-actions">
                <button
                  className="transaction-icon-button"
                  type="button"
                  onClick={() => onEdit(transaction)}
                  disabled={isDeleting}
                  aria-label={`Edit ${transaction.title}`}
                >
                  <Pencil size={16} aria-hidden="true" />
                </button>
                <button
                  className="transaction-icon-button transaction-delete-button"
                  type="button"
                  onClick={() => onDelete(transaction)}
                  disabled={isDeleting}
                  aria-label={`Delete ${transaction.title}`}
                >
                  <Trash2 size={16} aria-hidden="true" />
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default TransactionList
