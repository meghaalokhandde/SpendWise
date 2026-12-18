
import { useEffect, useMemo, useState } from 'react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend
} from 'recharts'

import { apiRequest } from '../services/api'
import TransactionModal from '../components/TransactionModal'

function Dashboard() {
    const [transactions, setTransactions] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [showModal, setShowModal] = useState(false)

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

    const totals = useMemo(() => {
        const income = transactions
            .filter((item) => item.type?.toLowerCase() === 'income')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0)

        const expenses = transactions
            .filter((item) => item.type?.toLowerCase() === 'expense')
            .reduce((sum, item) => sum + Number(item.amount || 0), 0)

        return {
            income,
            expenses,
            balance: income - expenses,
            savings: income - expenses
        }
    }, [transactions])

    const monthlyData = useMemo(() => {
        const months = []

        for (let i = 5; i >= 0; i--) {
            const date = new Date()
            date.setDate(1)
            date.setMonth(date.getMonth() - i)

            const year = date.getFullYear()
            const month = date.getMonth()

            const monthTransactions = transactions.filter((item) => {
                if (!item.date) return false

                const transactionDate = new Date(`${item.date}T00:00:00`)

                return (
                    transactionDate.getFullYear() === year &&
                    transactionDate.getMonth() === month
                )
            })

            months.push({
                month: date.toLocaleString('en-IN', { month: 'short' }),
                income: monthTransactions
                    .filter((item) => item.type?.toLowerCase() === 'income')
                    .reduce((sum, item) => sum + Number(item.amount || 0), 0),
                expenses: monthTransactions
                    .filter((item) => item.type?.toLowerCase() === 'expense')
                    .reduce((sum, item) => sum + Number(item.amount || 0), 0)
            })
        }

        return months
    }, [transactions])

    const currentMonthExpenses = useMemo(() => {
        const now = new Date()

        return transactions
            .filter((item) => {
                if (item.type?.toLowerCase() !== 'expense' || !item.date) {
                    return false
                }

                const date = new Date(`${item.date}T00:00:00`)

                return (
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                )
            })
            .reduce((sum, item) => sum + Number(item.amount || 0), 0)
    }, [transactions])

    const handleAddTransaction = async (transaction) => {
        await apiRequest('/transactions', {
            method: 'POST',
            body: JSON.stringify(transaction)
        })

        await loadTransactions()
    }

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(amount)

    const recentTransactions = [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5)

    return (
        <div className="dashboard-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">YOUR FINANCES</span>
                    <h1>Overview</h1>
                    <p>Here's what's happening with your finances.</p>
                </div>

                <button
                    className="primary-button"
                    onClick={() => setShowModal(true)}
                >
                    + Add Transaction
                </button>
            </div>

            {error && (
                <div className="dashboard-error">
                    {error}
                    <button onClick={loadTransactions}>Retry</button>
                </div>
            )}

            {loading ? (
                <div className="dashboard-loading">Loading your financial data...</div>
            ) : (
                <>
                    <div className="summary-grid">
                        <div className="summary-card balance-card">
                            <div className="summary-card-top">
                                <span>Total Balance</span>
                                <span className="summary-icon">₹</span>
                            </div>
                            <h2>{formatCurrency(totals.balance)}</h2>
                            <p>Your available balance</p>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-top">
                                <span>Total Income</span>
                                <span className="summary-icon income-icon">↗</span>
                            </div>
                            <h2>{formatCurrency(totals.income)}</h2>
                            <p className="positive-text">Money received</p>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-top">
                                <span>Total Expenses</span>
                                <span className="summary-icon expense-icon">↘</span>
                            </div>
                            <h2>{formatCurrency(totals.expenses)}</h2>
                            <p className="negative-text">Money spent</p>
                        </div>

                        <div className="summary-card">
                            <div className="summary-card-top">
                                <span>Net Savings</span>
                                <span className="summary-icon savings-icon">◈</span>
                            </div>
                            <h2>{formatCurrency(totals.savings)}</h2>
                            <p>Income minus expenses</p>
                        </div>
                    </div>

                    <div className="dashboard-content-grid">
                        <section className="dashboard-panel chart-panel">
                            <div className="panel-heading">
                                <div>
                                    <h2>Income vs Expenses</h2>
                                    <p>Your last six months</p>
                                </div>
                            </div>

                            <div className="chart-container">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={monthlyData} barGap={8}>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            vertical={false}
                                            stroke="#eae8f2"
                                        />
                                        <XAxis dataKey="month" axisLine={false} tickLine={false} />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(value) =>
                                                value >= 1000 ? `${value / 1000}k` : value
                                            }
                                        />
                                        <Tooltip formatter={(value) => formatCurrency(value)} />
                                        <Legend />
                                        <Bar
                                            dataKey="income"
                                            name="Income"
                                            fill="#6859d9"
                                            radius={[5, 5, 0, 0]}
                                        />
                                        <Bar
                                            dataKey="expenses"
                                            name="Expenses"
                                            fill="#e58b96"
                                            radius={[5, 5, 0, 0]}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </section>

                        <section className="dashboard-panel spending-panel">
                            <div className="panel-heading">
                                <div>
                                    <h2>Monthly Spending</h2>
                                    <p>Current month expenses</p>
                                </div>
                            </div>

                            <div className="spending-amount">
                                {formatCurrency(currentMonthExpenses)}
                            </div>

                            <div className="spending-progress">
                                <div className="spending-progress-fill" />
                            </div>

                            <p className="spending-note">
                                Total expenses recorded this month.
                            </p>

                            <div className="spending-stat">
                                <span>Transactions</span>
                                <strong>
                                    {transactions.filter(
                                        (item) => item.type?.toLowerCase() === 'expense'
                                    ).length}
                                </strong>
                            </div>
                        </section>
                    </div>
                </>
            )}

            {showModal && (
                <TransactionModal
                    onClose={() => setShowModal(false)}
                    onSave={handleAddTransaction}
                />
            )}
        </div>
    )
}

export default Dashboard
