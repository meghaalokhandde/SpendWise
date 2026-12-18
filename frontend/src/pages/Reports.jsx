
import { useEffect, useMemo, useState } from 'react'
import {
    ResponsiveContainer,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    PieChart,
    Pie,
    Cell
} from 'recharts'
import { apiRequest } from '../services/api'

const COLORS = [
    '#7566DB',
    '#A394F0',
    '#55B99A',
    '#F2AE64',
    '#E77D91',
    '#5B9BD5',
    '#9A83B8',
    '#D5A84D'
]

function Reports() {
    const [transactions, setTransactions] = useState([])
    const [period, setPeriod] = useState('month')
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchTransactions = async () => {
            try {
                setLoading(true)
                setError('')
                const data = await apiRequest('/transactions')
                setTransactions(Array.isArray(data) ? data : [])
            } catch (err) {
                setError(err.message || 'Unable to load reports.')
            } finally {
                setLoading(false)
            }
        }

        fetchTransactions()
    }, [])

    const formatCurrency = (amount) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0
        }).format(Number(amount || 0))

    const getTransactionDate = (transaction) => {
        if (!transaction.date) return null

        const date = new Date(`${transaction.date}`.slice(0, 10) + 'T00:00:00')
        return Number.isNaN(date.getTime()) ? null : date
    }

    const filteredTransactions = useMemo(() => {
        const now = new Date()

        return transactions.filter((transaction) => {
            const date = getTransactionDate(transaction)
            if (!date) return false

            if (period === 'month') {
                return (
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                )
            }

            if (period === '3months') {
                const start = new Date(now.getFullYear(), now.getMonth() - 2, 1)
                return date >= start && date <= now
            }

            if (period === 'year') {
                return date.getFullYear() === now.getFullYear()
            }

            return true
        })
    }, [transactions, period])

    const summary = useMemo(() => {
        const income = filteredTransactions
            .filter((t) => t.type?.toLowerCase() === 'income')
            .reduce((sum, t) => sum + Number(t.amount || 0), 0)

        const expenses = filteredTransactions
            .filter((t) => t.type?.toLowerCase() === 'expense')
            .reduce((sum, t) => sum + Number(t.amount || 0), 0)

        return {
            income,
            expenses,
            savings: income - expenses,
            count: filteredTransactions.length
        }
    }, [filteredTransactions])

    const monthlyData = useMemo(() => {
        const now = new Date()
        const monthCount = period === 'year' ? 12 : period === '3months' ? 3 : 6

        return Array.from({ length: monthCount }, (_, index) => {
            const date = new Date(
                now.getFullYear(),
                now.getMonth() - (monthCount - 1 - index),
                1
            )

            const monthTransactions = filteredTransactions.filter((t) => {
                const transactionDate = getTransactionDate(t)
                return transactionDate &&
                    transactionDate.getMonth() === date.getMonth() &&
                    transactionDate.getFullYear() === date.getFullYear()
            })

            return {
                month: date.toLocaleDateString('en-IN', { month: 'short' }),
                Income: monthTransactions
                    .filter((t) => t.type?.toLowerCase() === 'income')
                    .reduce((sum, t) => sum + Number(t.amount || 0), 0),
                Expenses: monthTransactions
                    .filter((t) => t.type?.toLowerCase() === 'expense')
                    .reduce((sum, t) => sum + Number(t.amount || 0), 0)
            }
        })
    }, [filteredTransactions, period])

    const categoryData = useMemo(() => {
        const categories = {}

        filteredTransactions
            .filter((t) => t.type?.toLowerCase() === 'expense')
            .forEach((transaction) => {
                const category = transaction.category || 'Other'
                categories[category] =
                    (categories[category] || 0) + Number(transaction.amount || 0)
            })

        return Object.entries(categories)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value)
    }, [filteredTransactions])

    const exportCSV = () => {
        const headers = ['Date', 'Title', 'Category', 'Type', 'Amount']

        const rows = filteredTransactions.map((t) => [
            t.date || '',
            t.title || '',
            t.category || '',
            t.type || '',
            t.amount || 0
        ])

        const escapeCSV = (value) =>
            `"${String(value).replace(/"/g, '""')}"`

        const csv = [headers, ...rows]
            .map((row) => row.map(escapeCSV).join(','))
            .join('\n')

        const blob = new Blob(['\uFEFF' + csv], {
            type: 'text/csv;charset=utf-8;'
        })

        const url = URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = 'SpendWise-Report.csv'
        link.click()
        URL.revokeObjectURL(url)
    }

    const sortedTransactions = [...filteredTransactions].sort(
        (a, b) => new Date(b.date) - new Date(a.date)
    )

    if (loading) {
        return (
            <div className="dashboard-panel reports-message">
                Loading financial reports...
            </div>
        )
    }

    if (error) {
        return (
            <div className="dashboard-panel reports-message">
                <h3>Unable to load reports</h3>
                <p>{error}</p>
                <button
                    className="primary-button"
                    onClick={() => window.location.reload()}
                >
                    Try Again
                </button>
            </div>
        )
    }

    return (
        <div className="reports-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">FINANCIAL INSIGHTS</span>
                    <h1>Reports & Analytics</h1>
                    <p>Understand your spending habits and track your finances.</p>
                </div>

                <button className="primary-button" onClick={exportCSV}>
                    ↓ Export CSV
                </button>
            </div>

            <div className="reports-filter-row">
                <span>Report Period</span>
                <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="reports-period-select"
                >
                    <option value="month">This Month</option>
                    <option value="3months">Last 3 Months</option>
                    <option value="year">This Year</option>
                    <option value="all">All Time</option>
                </select>
            </div>

            <div className="reports-summary-grid">
                <div className="reports-summary-card">
                    <div className="reports-summary-icon income-icon">↗</div>
                    <span>Total Income</span>
                    <h2>{formatCurrency(summary.income)}</h2>
                    <small>Money received</small>
                </div>

                <div className="reports-summary-card">
                    <div className="reports-summary-icon expense-icon">↘</div>
                    <span>Total Expenses</span>
                    <h2>{formatCurrency(summary.expenses)}</h2>
                    <small>Money spent</small>
                </div>

                <div className="reports-summary-card">
                    <div className="reports-summary-icon savings-icon">₹</div>
                    <span>Net Savings</span>
                    <h2 className={summary.savings < 0 ? 'negative-text' : 'positive-text'}>
                        {formatCurrency(summary.savings)}
                    </h2>
                    <small>Income minus expenses</small>
                </div>

                <div className="reports-summary-card">
                    <div className="reports-summary-icon count-icon">▤</div>
                    <span>Transactions</span>
                    <h2>{summary.count}</h2>
                    <small>Recorded transactions</small>
                </div>
            </div>

            <div className="reports-charts-grid">
                <div className="dashboard-panel reports-chart-panel">
                    <div className="reports-panel-heading">
                        <div>
                            <h3>Income vs Expenses</h3>
                            <p>Monthly financial comparison</p>
                        </div>
                    </div>

                    <div className="reports-chart">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={monthlyData} barGap={7}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                    stroke="var(--app-border)"
                                />
                                <XAxis
                                    dataKey="month"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'var(--app-muted)', fontSize: 11 }}
                                />
                                <YAxis
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: 'var(--app-muted)', fontSize: 10 }}
                                />
                                <Tooltip
                                    formatter={(value) => formatCurrency(value)}
                                    contentStyle={{
                                        background: 'var(--app-surface)',
                                        border: '1px solid var(--app-border)',
                                        borderRadius: '10px',
                                        color: 'var(--app-text)'
                                    }}
                                />
                                <Legend />
                                <Bar
                                    dataKey="Income"
                                    fill="#55B99A"
                                    radius={[5, 5, 0, 0]}
                                />
                                <Bar
                                    dataKey="Expenses"
                                    fill="#7566DB"
                                    radius={[5, 5, 0, 0]}
                                />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="dashboard-panel reports-chart-panel">
                    <div className="reports-panel-heading">
                        <div>
                            <h3>Expense Breakdown</h3>
                            <p>Spending by category</p>
                        </div>
                    </div>

                    {categoryData.length === 0 ? (
                        <div className="reports-no-data">
                            No expense data available for this period.
                        </div>
                    ) : (
                        <>
                            <div className="reports-pie-chart">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={58}
                                            outerRadius={88}
                                            paddingAngle={3}
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell
                                                    key={entry.name}
                                                    fill={COLORS[index % COLORS.length]}
                                                />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value) => formatCurrency(value)}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <div className="reports-category-list">
                                {categoryData.map((category, index) => (
                                    <div className="reports-category-item" key={category.name}>
                                        <div className="reports-category-name">
                      <span
                          className="reports-category-dot"
                          style={{
                              background: COLORS[index % COLORS.length]
                          }}
                      />
                                            <span>{category.name}</span>
                                        </div>
                                        <strong>{formatCurrency(category.value)}</strong>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>
            </div>

            <div className="dashboard-panel reports-table-panel">
                <div className="reports-panel-heading">
                    <div>
                        <h3>Transaction Report</h3>
                        <p>All transactions in the selected period</p>
                    </div>
                    <span>{sortedTransactions.length} records</span>
                </div>

                {sortedTransactions.length === 0 ? (
                    <div className="reports-no-data">
                        No transactions found for this period.
                    </div>
                ) : (
                    <div className="reports-table-wrapper">
                        <table className="reports-table">
                            <thead>
                            <tr>
                                <th>Date</th>
                                <th>Title</th>
                                <th>Category</th>
                                <th>Type</th>
                                <th>Amount</th>
                            </tr>
                            </thead>
                            <tbody>
                            {sortedTransactions.map((transaction) => (
                                <tr key={transaction.id}>
                                    <td>{transaction.date}</td>
                                    <td>{transaction.title}</td>
                                    <td>{transaction.category}</td>
                                    <td>
                      <span
                          className={`report-type ${
                              transaction.type?.toLowerCase() === 'income'
                                  ? 'report-income'
                                  : 'report-expense'
                          }`}
                      >
                        {transaction.type}
                      </span>
                                    </td>
                                    <td className={
                                        transaction.type?.toLowerCase() === 'income'
                                            ? 'positive-text'
                                            : 'negative-text'
                                    }>
                                        {formatCurrency(transaction.amount)}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Reports
