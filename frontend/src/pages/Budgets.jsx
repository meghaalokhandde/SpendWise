
import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../services/api'

const BUDGET_STORAGE_KEY = 'spendwiseMonthlyBudget'

function Budgets() {
    const [transactions, setTransactions] = useState([])
    const [budget, setBudget] = useState(() => {
        const saved = localStorage.getItem(BUDGET_STORAGE_KEY)
        return saved ? Number(saved) : 30000
    })
    const [budgetInput, setBudgetInput] = useState(String(budget))
    const [editingBudget, setEditingBudget] = useState(false)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const loadTransactions = async () => {
            try {
                const data = await apiRequest('/transactions')
                setTransactions(Array.isArray(data) ? data : [])
            } catch (err) {
                setError(err.message || 'Unable to load your expenses.')
            } finally {
                setLoading(false)
            }
        }

        loadTransactions()
    }, [])

    const currentMonthTransactions = useMemo(() => {
        const now = new Date()

        return transactions.filter((item) => {
            if (item.type?.toLowerCase() !== 'expense' || !item.date) {
                return false
            }

            const date = new Date(`${item.date.slice(0, 10)}T00:00:00`)

            return (
                date.getMonth() === now.getMonth() &&
                date.getFullYear() === now.getFullYear()
            )
        })
    }, [transactions])

    const totalSpent = useMemo(
        () => currentMonthTransactions.reduce(
            (sum, item) => sum + Number(item.amount || 0),
            0
        ),
        [currentMonthTransactions]
    )

    const categoryBreakdown = useMemo(() => {
        const categoryTotals = {}

        currentMonthTransactions.forEach((item) => {
            const category = item.category || 'Other'
            categoryTotals[category] =
                (categoryTotals[category] || 0) + Number(item.amount || 0)
        })

        return Object.entries(categoryTotals)
            .map(([category, amount]) => ({
                category,
                amount,
                percentage: totalSpent > 0 ? (amount / totalSpent) * 100 : 0
            }))
            .sort((a, b) => b.amount - a.amount)
    }, [currentMonthTransactions, totalSpent])

    const percentageUsed = budget > 0
        ? (totalSpent / budget) * 100
        : 0

    const remaining = budget - totalSpent

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount)

    const saveBudget = (e) => {
        e.preventDefault()

        const amount = Number(budgetInput)

        if (!Number.isFinite(amount) || amount <= 0) {
            setError('Please enter a valid budget amount.')
            return
        }

        setBudget(amount)
        localStorage.setItem(BUDGET_STORAGE_KEY, String(amount))
        setEditingBudget(false)
        setError('')
    }

    const monthName = new Date().toLocaleString('en-IN', {
        month: 'long',
        year: 'numeric'
    })

    return (
        <div className="budgets-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">PLAN YOUR SPENDING</span>
                    <h1>Budgets</h1>
                    <p>Set limits and keep your monthly expenses under control.</p>
                </div>
            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                    <button onClick={() => setError('')}>Dismiss</button>
                </div>
            )}

            {loading ? (
                <div className="dashboard-loading">Loading your budget overview...</div>
            ) : (
                <>
                    <section className="budget-overview-card">
                        <div className="budget-overview-top">
                            <div>
                                <span className="budget-month-label">MONTHLY OVERVIEW</span>
                                <h2>{monthName}</h2>
                            </div>

                            <span className="budget-status">
                {percentageUsed > 100
                    ? 'Budget exceeded'
                    : percentageUsed >= 80
                        ? 'Near your limit'
                        : 'On track'}
              </span>
                        </div>

                        <div className="budget-main-amount">
                            <div>
                                <span>Total monthly budget</span>
                                <h1>{formatCurrency(budget)}</h1>
                            </div>

                            <button
                                className="budget-edit-button"
                                onClick={() => {
                                    setBudgetInput(String(budget))
                                    setEditingBudget(!editingBudget)
                                    setError('')
                                }}
                            >
                                {editingBudget ? 'Cancel' : 'Edit Budget'}
                            </button>
                        </div>

                        {editingBudget && (
                            <form className="budget-edit-form" onSubmit={saveBudget}>
                                <input
                                    type="number"
                                    min="1"
                                    step="1"
                                    value={budgetInput}
                                    onChange={(e) => setBudgetInput(e.target.value)}
                                    placeholder="Enter monthly budget"
                                    aria-label="Monthly budget amount"
                                    required
                                />
                                <button type="submit" className="primary-button">
                                    Save Budget
                                </button>
                            </form>
                        )}

                        <div className="budget-progress-track">
                            <div
                                className={`budget-progress-value ${
                                    percentageUsed > 100 ? 'over-budget' : ''
                                }`}
                                style={{ width: `${Math.min(percentageUsed, 100)}%` }}
                            />
                        </div>

                        <div className="budget-progress-labels">
                            <span>{percentageUsed.toFixed(1)}% used</span>
                            <span>{formatCurrency(totalSpent)} spent</span>
                        </div>
                    </section>

                    <div className="budget-stats-grid">
                        <div className="budget-stat-card">
                            <span>Monthly Budget</span>
                            <h2>{formatCurrency(budget)}</h2>
                            <small>Your spending limit</small>
                        </div>

                        <div className="budget-stat-card">
                            <span>Total Spent</span>
                            <h2 className="negative-text">{formatCurrency(totalSpent)}</h2>
                            <small>{currentMonthTransactions.length} expense transactions</small>
                        </div>

                        <div className="budget-stat-card">
                            <span>{remaining >= 0 ? 'Remaining Budget' : 'Over Budget'}</span>
                            <h2 className={remaining >= 0 ? 'positive-text' : 'negative-text'}>
                                {formatCurrency(Math.abs(remaining))}
                            </h2>
                            <small>
                                {remaining >= 0 ? 'Available to spend' : 'Above your limit'}
                            </small>
                        </div>
                    </div>

                    <section className="dashboard-panel category-budget-panel">
                        <div className="panel-heading">
                            <div>
                                <h2>Category-wise Spending</h2>
                                <p>Where your money is going this month.</p>
                            </div>
                        </div>

                        {categoryBreakdown.length === 0 ? (
                            <div className="empty-transactions">
                                <div>₹</div>
                                <h3>No expenses this month</h3>
                                <p>Your category breakdown will appear here when you add expenses.</p>
                            </div>
                        ) : (
                            <div className="category-budget-list">
                                {categoryBreakdown.map((item) => (
                                    <div className="category-budget-item" key={item.category}>
                                        <div className="category-budget-info">
                                            <strong>{item.category}</strong>
                                            <span>{formatCurrency(item.amount)}</span>
                                        </div>

                                        <div className="category-budget-track">
                                            <div
                                                className="category-budget-fill"
                                                style={{ width: `${item.percentage}%` }}
                                            />
                                        </div>

                                        <small>{item.percentage.toFixed(1)}% of monthly spending</small>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    )
}

export default Budgets
