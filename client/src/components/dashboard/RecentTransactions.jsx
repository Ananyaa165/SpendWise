import { ArrowDownLeft, ArrowUpRight, ReceiptText } from 'lucide-react'
import { formatPaise } from '../../utils/formatCurrency.js'

const formatTransactionDate = date => {
  const transactionDate = new Date(date)
  if (Number.isNaN(transactionDate.getTime())) return 'Date unavailable'

  return transactionDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
  })
}

function RecentTransactions({ transactions }) {
  return (
    <section className="recent-card">
      <div className="chart-card-heading">
        <div>
          <h2>Recent transactions</h2>
          <p>Your latest recorded activity</p>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="recent-empty">
          <ReceiptText size={20} aria-hidden="true" />
          <p>No transactions to show yet.</p>
        </div>
      ) : (
        <ul className="transaction-list">
          {transactions.map(transaction => {
            const isIncome = transaction.type === 'income'
            const Icon = isIncome ? ArrowDownLeft : ArrowUpRight

            return (
              <li className="transaction-row" key={transaction._id}>
                <span className={`transaction-type-icon ${isIncome ? 'type-income' : 'type-expense'}`}>
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span className="transaction-details">
                  <strong>{transaction.title}</strong>
                  <span>
                    {transaction.category || 'Uncategorized'} · {formatTransactionDate(transaction.date)}
                  </span>
                </span>
                <strong className={`transaction-amount ${isIncome ? 'amount-income' : ''}`}>
                  {isIncome ? '+' : '−'}{formatPaise(transaction.amountPaise)}
                </strong>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RecentTransactions
