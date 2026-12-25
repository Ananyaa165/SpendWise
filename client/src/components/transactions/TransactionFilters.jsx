import { ListFilter, RotateCcw } from 'lucide-react'
import { TRANSACTION_CATEGORIES, TRANSACTION_TYPES } from './transactionOptions.js'

function TransactionFilters({
  filters,
  sortBy,
  sortDirection,
  onFilterChange,
  onSortByChange,
  onSortDirectionChange,
  onClear,
}) {
  const hasFilters = Object.values(filters).some(Boolean)
    || sortBy !== 'date'
    || sortDirection !== 'desc'

  return (
    <section className="transaction-filters" aria-label="Filter transactions">
      <div className="transaction-filter-heading">
        <span><ListFilter size={17} aria-hidden="true" /> Filters</span>
        <button type="button" onClick={onClear} disabled={!hasFilters}>
          <RotateCcw size={14} aria-hidden="true" />
          Clear all
        </button>
      </div>

      <div className="transaction-filter-grid">
        <label className="transaction-filter-field search-field">
          <span>Search title</span>
          <input
            type="search"
            value={filters.search}
            maxLength={100}
            placeholder="Search transactions"
            onChange={event => onFilterChange('search', event.target.value)}
          />
        </label>

        <label className="transaction-filter-field">
          <span>Type</span>
          <select
            value={filters.type}
            onChange={event => onFilterChange('type', event.target.value)}
          >
            <option value="">All types</option>
            {TRANSACTION_TYPES.map(type => (
              <option key={type.value} value={type.value}>{type.label}</option>
            ))}
          </select>
        </label>

        <label className="transaction-filter-field">
          <span>Category</span>
          <select
            value={filters.category}
            onChange={event => onFilterChange('category', event.target.value)}
          >
            <option value="">All categories</option>
            {TRANSACTION_CATEGORIES.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </label>

        <label className="transaction-filter-field">
          <span>From</span>
          <input
            type="date"
            value={filters.startDate}
            max={filters.endDate || undefined}
            onChange={event => onFilterChange('startDate', event.target.value)}
          />
        </label>

        <label className="transaction-filter-field">
          <span>To</span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || undefined}
            onChange={event => onFilterChange('endDate', event.target.value)}
          />
        </label>

        <label className="transaction-filter-field">
          <span>Sort by</span>
          <select value={sortBy} onChange={event => onSortByChange(event.target.value)}>
            <option value="date">Date</option>
            <option value="amount">Amount</option>
          </select>
        </label>

        <label className="transaction-filter-field">
          <span>Order</span>
          <select
            value={sortDirection}
            onChange={event => onSortDirectionChange(event.target.value)}
          >
            <option value="desc">Newest / highest first</option>
            <option value="asc">Oldest / lowest first</option>
          </select>
        </label>
      </div>
    </section>
  )
}

export default TransactionFilters
