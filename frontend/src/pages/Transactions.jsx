
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../services/api'
import TransactionModal from '../components/TransactionModal'

function Transactions() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingTransaction, setEditingTransaction] = useState(null)
    const [search, setSearch] = useState('')
    const [typeFilter, setTypeFilter] = useState('all')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [sortOrder, setSortOrder] = useState('newest')

    const loadTransactions = async () => {
        try {
            setError('')
            const data = await apiRequest('/transactions')
            setTransactions(Array.isArray(data) ? data : [])
        } catch (err) {
            setError(err.message || 'Unable to load transactions.')
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadTransactions()
    }, [])

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2
        }).format(Number(amount || 0))

    const totals = useMemo(() => {
        const income = transactions
            .filter((item) => item.type?.toLowerCase() === 'income')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0)

        const expenses = transactions
            .filter((item) => item.type?.toLowerCase() === 'expense')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0)

        return { income, expenses }
    }, [transactions])

    const categories = useMemo(
        () => [...new Set(transactions.map((item) => item.category).filter(Boolean))],
        [transactions]
    )

    const filteredTransactions = useMemo(() => {
        let result = [...transactions]

        if (typeFilter !== 'all') {
            result = result.filter(
                (item) => item.type?.toLowerCase() === typeFilter
            )
        }

        if (categoryFilter !== 'all') {
            result = result.filter((item) => item.category === categoryFilter)
        }

        if (search.trim()) {
            const query = search.toLowerCase()

            result = result.filter((item) =>
                [item.title, item.category, item.type]
                    .some((value) => value?.toLowerCase().includes(query))
            )
        }

        result.sort((a, b) => {
            const dateDifference = new Date(b.date) - new Date(a.date)
            return sortOrder === 'newest' ? dateDifference : -dateDifference
        })

        return result
    }, [transactions, typeFilter, categoryFilter, search, sortOrder])

    const handleSave = async (transaction) => {
        if (editingTransaction) {
            await apiRequest(`/transactions/${editingTransaction.id}`, {
                method: 'PUT',
                body: JSON.stringify(transaction)
            })
        } else {
            await apiRequest('/transactions', {
                method: 'POST',
                body: JSON.stringify(transaction)
            })
        }

        setEditingTransaction(null)
        await loadTransactions()
    }

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this transaction?'
        )

        if (!confirmed) return

        try {
            setError('')

            await apiRequest(`/transactions/${id}`, {
                method: 'DELETE'
            })

            await loadTransactions()
        } catch (err) {
            setError(err.message || 'Unable to delete transaction.')
        }
    }

    const openAddModal = () => {
        setEditingTransaction(null)
        setShowModal(true)
    }

    const openEditModal = (transaction) => {
        setEditingTransaction(transaction)
        setShowModal(true)
    }

    const closeModal = () => {
        setShowModal(false)
        setEditingTransaction(null)
    }

    return (
        <div className="transactions-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">MONEY MANAGEMENT</span>
                    <h1>Transactions</h1>
                    <p>Track and manage all your income and expenses.</p>
                </div>

                <button className="primary-button" onClick={openAddModal}>
                    + Add Transaction
                </button>
            </div>

            <div className="transaction-summary-grid">
                <div className="transaction-summary-card">
                    <span>Total Transactions</span>
                    <h2>{transactions.length}</h2>
                    <small>All recorded activity</small>
                </div>

                <div className="transaction-summary-card">
                    <span>Total Income</span>
                    <h2 className="positive-text">{formatCurrency(totals.income)}</h2>
                    <small>Money received</small>
                </div>

                <div className="transaction-summary-card">
                    <span>Total Expenses</span>
                    <h2 className="negative-text">{formatCurrency(totals.expenses)}</h2>
                    <small>Money spent</small>
                </div>
            </div>

            <section className="dashboard-panel transactions-list-panel">
                <div className="transactions-list-heading">
                    <div>
                        <h2>All Transactions</h2>
                        <p>Search, filter and manage your records.</p>
                    </div>
                    <span className="recent-count">
            {filteredTransactions.length} results
          </span>
                </div>

                <div className="transaction-filters">
                    <input
                        type="search"
                        placeholder="Search transactions..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        aria-label="Search transactions"
                    />

                    <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        aria-label="Filter by transaction type"
                    >
                        <option value="all">All Types</option>
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>

                    <select
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                        aria-label="Filter by category"
                    >
                        <option value="all">All Categories</option>
                        {categories.map((category) => (
                            <option key={category} value={category}>{category}</option>
                        ))}
                    </select>

                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                        aria-label="Sort transactions"
                    >
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                    </select>
                </div>

                {error && (
                    <div className="dashboard-error">
                        {error}
                        <button onClick={loadTransactions}>Retry</button>
                    </div>
                )}

                {loading ? (
                    <div className="dashboard-loading">Loading transactions...</div>
                ) : filteredTransactions.length === 0 ? (
                    <div className="empty-transactions">
                        <div>↗</div>
                        <h3>No transactions found</h3>
                        <p>
                            {transactions.length === 0
                                ? 'Add your first transaction to get started.'
                                : 'Try changing your search or filters.'}
                        </p>
                    </div>
                ) : (
                    <div className="transaction-table-wrapper">
                        <table className="transaction-table manage-transactions-table">
                            <thead>
                            <tr>
                                <th>Transaction</th>
                                <th>Category</th>
                                <th>Date</th>
                                <th>Type</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                            </thead>

                            <tbody>
                            {filteredTransactions.map((item) => (
                                <tr key={item.id}>
                                    <td className="transaction-title">{item.title}</td>
                                    <td>{item.category}</td>
                                    <td>{item.date}</td>
                                    <td>
                      <span className={`transaction-type-badge ${item.type?.toLowerCase()}`}>
                        {item.type}
                      </span>
                                    </td>
                                    <td className={
                                        item.type?.toLowerCase() === 'income'
                                            ? 'positive-text'
                                            : 'negative-text'
                                    }>
                                        {item.type?.toLowerCase() === 'income' ? '+' : '-'}
                                        {formatCurrency(item.amount)}
                                    </td>
                                    <td>
                                        <div className="transaction-actions">
                                            <button
                                                className="edit-transaction-button"
                                                onClick={() => openEditModal(item)}
                                                title="Edit transaction"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                className="delete-transaction-button"
                                                onClick={() => handleDelete(item.id)}
                                                title="Delete transaction"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {showModal && (
                <TransactionModal
                    initialData={editingTransaction}
                    onClose={closeModal}
                    onSave={handleSave}
                />
            )}
        </div>
    )
}

export default Transactions
