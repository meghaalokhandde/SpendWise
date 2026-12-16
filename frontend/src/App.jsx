
import { useEffect, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts'
import './App.css'

function App() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [transactions, setTransactions] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)

  const API_URL = 'http://localhost:8081/api/transactions'

  const emptyForm = {
    title: '',
    type: 'expense',
    category: '',
    amount: '',
    date: ''
  }

  const [formData, setFormData] = useState(emptyForm)

  // Load transactions from backend
  useEffect(() => {
    fetch(API_URL)
        .then((response) => {
          if (!response.ok) {
            throw new Error('Failed to fetch transactions')
          }
          return response.json()
        })
        .then((data) => setTransactions(data))
        .catch((error) => {
          console.error('Error fetching transactions:', error)
        })
  }, [])

  // Calculate dashboard totals
  const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((total, t) => total + Number(t.amount), 0)

  const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((total, t) => total + Number(t.amount), 0)

  const totalBalance = totalIncome - totalExpenses
  const totalSavings = totalBalance

  // Calculate current and previous month totals
  const previousMonthDate = new Date(
      new Date().getFullYear(),
      new Date().getMonth() - 1,
      1
  )

  const previousMonthTransactions = transactions.filter((transaction) => {
    const transactionDate = new Date(`${transaction.date}T00:00:00`)

    return (
        transactionDate.getMonth() === previousMonthDate.getMonth() &&
        transactionDate.getFullYear() === previousMonthDate.getFullYear()
    )
  })

  const previousIncome = previousMonthTransactions
      .filter((t) => t.type === 'income')
      .reduce((total, t) => total + Number(t.amount), 0)

  const previousExpenses = previousMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((total, t) => total + Number(t.amount), 0)

  const currentIncome = totalIncome
  const currentExpenses = totalExpenses

  const getMonthlyChange = (current, previous) => {
    if (previous === 0) {
      return null
    }

    return ((current - previous) / previous) * 100
  }

  const incomeChange = getMonthlyChange(currentIncome, previousIncome)
  const expenseChange = getMonthlyChange(currentExpenses, previousExpenses)

  // Monthly budget limit
  const monthlyBudget = 30000

// Get current month and year
  const today = new Date()
  const currentMonth = today.getMonth()
  const currentYear = today.getFullYear()

// Get current month's transactions
  const currentMonthTransactions = transactions.filter((transaction) => {
    const transactionDate = new Date(`${transaction.date}T00:00:00`)

    return (
        transactionDate.getMonth() === currentMonth &&
        transactionDate.getFullYear() === currentYear
    )
  })

// Calculate current month's expenses
  const monthlyExpense = currentMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((total, t) => total + Number(t.amount), 0)

// Calculate budget percentage
  const budgetPercentage = (monthlyExpense / monthlyBudget) * 100

// Calculate category-wise expenses
  const categorySpending = currentMonthTransactions
      .filter((t) => t.type === 'expense')
      .reduce((result, transaction) => {
        const category = transaction.category || 'Other'

        result[category] =
            (result[category] || 0) + Number(transaction.amount)

        return result
      }, {})

  const budgetCategories = Object.entries(categorySpending)

  // Search and category filter logic
  const filteredTransactions = transactions.filter((transaction) => {
    const matchesSearch =
        transaction.title
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
        transaction.category
            .toLowerCase()
            .includes(searchTerm.toLowerCase())

    const matchesCategory =
        selectedCategory === 'All' ||
        transaction.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  // Calculate monthly income and expenses for chart
  const monthlyData = Array.from({ length: 6 }, (_, index) => {
    const currentDate = new Date()

    const monthDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - (5 - index),
        1
    )

    const month = monthDate.getMonth()
    const year = monthDate.getFullYear()

    const monthTransactions = transactions.filter((transaction) => {
      const transactionDate = new Date(`${transaction.date}T00:00:00`)

      return (
          transactionDate.getMonth() === month &&
          transactionDate.getFullYear() === year
      )
    })

    const income = monthTransactions
        .filter((t) => t.type === 'income')
        .reduce((total, t) => total + Number(t.amount), 0)

    const expense = monthTransactions
        .filter((t) => t.type === 'expense')
        .reduce((total, t) => total + Number(t.amount), 0)

    return {
      month: monthDate.toLocaleString('en-IN', { month: 'short' }),
      income,
      expense
    }
  })

  // Handle form changes
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  // Open form for adding a transaction
  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
  }

  // Open form with existing transaction details
  const handleEdit = (transaction) => {
    setEditingId(transaction.id)

    setFormData({
      title: transaction.title,
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount,
      date: transaction.date
    })

    setShowForm(true)
  }

  // Add or update transaction
  const handleSubmit = async (e) => {
    e.preventDefault()

    const transactionData = {
      title: formData.title,
      category: formData.category,
      amount: Number(formData.amount),
      type: formData.type,
      date: formData.date
    }

    try {
      const isEditing = editingId !== null

      const response = await fetch(
          isEditing ? `${API_URL}/${editingId}` : API_URL,
          {
            method: isEditing ? 'PUT' : 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(transactionData)
          }
      )

      if (!response.ok) {
        throw new Error('Failed to save transaction')
      }

      const savedTransaction = await response.json()

      if (isEditing) {
        setTransactions((previousTransactions) =>
            previousTransactions.map((t) =>
                t.id === editingId ? savedTransaction : t
            )
        )
      } else {
        setTransactions((previousTransactions) => [
          savedTransaction,
          ...previousTransactions
        ])
      }

      setFormData(emptyForm)
      setEditingId(null)
      setShowForm(false)

    } catch (error) {
      console.error('Error saving transaction:', error)
      alert('Unable to save transaction. Please try again.')
    }
  }

  // Delete transaction
  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        throw new Error('Failed to delete transaction')
      }

      setTransactions((previousTransactions) =>
          previousTransactions.filter((t) => t.id !== id)
      )

    } catch (error) {
      console.error('Error deleting transaction:', error)
      alert('Unable to delete transaction. Please try again.')
    }
  }

  return (
      <div className="app">

        <aside className="sidebar">
          <h2 className="logo">Spend<span>Wise.</span></h2>

          <p className="menu-title">MENU</p>

          <nav>
            <a className="active" href="#">▦ Dashboard</a>
            <a href="#">↔ Transactions</a>
            <a href="#">◷ Budgets</a>
            <a href="#">◎ Savings Goals</a>
            <a href="#">▤ Reports</a>
          </nav>

          <div className="sidebar-bottom">
            <a href="#">⚙ Settings</a>
            <a href="#">↪ Logout</a>
          </div>
        </aside>

        <main className="main-content">

          <header className="topbar">
            <div>
              <h1>Dashboard</h1>
              <p>Welcome back! Here's your financial overview.</p>
            </div>

            <div className="profile">
              <span>🔔</span>
              <div className="avatar">M</div>
              <div>
                <strong>Megha</strong>
                <small>Personal Account</small>
              </div>
            </div>
          </header>

          <section className="summary">

            <div className="card balance">
              <p>Total Balance</p>
              <h2>₹ {totalBalance.toLocaleString('en-IN')}</h2>
              <small>Based on your total income and expenses</small>            </div>

            <div className="card">
              <p>Total Income</p>
              <h2>₹ {totalIncome.toLocaleString('en-IN')}</h2>
              <small className="green">
                {incomeChange === null
                    ? 'No previous month data'
                    : `${incomeChange >= 0 ? '↑' : '↓'} ${Math.abs(incomeChange).toFixed(1)}% from last month`}
              </small>            </div>

            <div className="card">
              <p>Total Expenses</p>
              <h2>₹ {totalExpenses.toLocaleString('en-IN')}</h2>
              <small className="red">
                {expenseChange === null
                    ? 'No previous month data'
                    : `${expenseChange >= 0 ? '↑' : '↓'} ${Math.abs(expenseChange).toFixed(1)}% from last month`}
              </small>            </div>

            <div className="card">
              <p>Total Savings</p>
              <h2>₹ {totalSavings.toLocaleString('en-IN')}</h2>
              <small className="green">Your current net savings</small>            </div>

          </section>

          <section className="content-grid">

            {/* Financial Overview */}
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Financial Overview</h3>
                  <p>Your income and expenses</p>
                </div>

                <select>
                  <option>Last 6 months</option>
                  <option>This year</option>
                </select>
              </div>

              <div className="chart-placeholder">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart
                      data={monthlyData}
                      margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />

                    <XAxis dataKey="month" />

                    <YAxis
                        tickFormatter={(value) => `₹${value}`}
                    />

                    <Tooltip
                        formatter={(value) =>
                            `₹${Number(value).toLocaleString('en-IN')}`
                        }
                    />

                    <Legend />

                    <Bar
                        dataKey="income"
                        name="Income"
                        fill="#22c55e"
                        radius={[5, 5, 0, 0]}
                    />

                    <Bar
                        dataKey="expense"
                        name="Expenses"
                        fill="#ef4444"
                        radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Budget Overview */}
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Budget Overview</h3>
                  <p>Monthly spending limit</p>
                </div>

                <span className="view-all">View all</span>
              </div>

              <h2 className="budget-amount">
                ₹ {monthlyExpense.toLocaleString('en-IN')}
                <small> / ₹ {monthlyBudget.toLocaleString('en-IN')}</small>
              </h2>

              <div className="progress">
                <div
                    style={{
                      width: `${Math.min(budgetPercentage, 100)}%`
                    }}
                ></div>
              </div>

              <p className="budget-note">
                {budgetPercentage.toFixed(1)}% of your monthly budget used
              </p>

              {budgetCategories.length > 0 ? (
                  budgetCategories.map(([category, amount]) => (
                      <div className="budget-item" key={category}>
                        <span>{category}</span>
                        <strong>
                          ₹ {amount.toLocaleString('en-IN')}
                        </strong>
                      </div>
                  ))
              ) : (
                  <p className="budget-note">
                    No expenses recorded this month.
                  </p>
              )}
            </div>

          </section>

          {/* Recent Transactions */}
          <section className="panel transactions">

            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest income and expenses</p>
              </div>

              <div className="transaction-filters">
                <input
                    type="text"
                    placeholder="Search transactions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />

                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="All">All Categories</option>

                  {[...new Set(transactions.map((t) => t.category))].map(
                      (category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                      )
                  )}
                </select>

                <button
                    className="add-btn"
                    onClick={openAddForm}
                >
                  + Add Transaction
                </button>
              </div>
            </div>

            <table>
              <thead>
              <tr>
                <th>Transaction</th>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
              </thead>

                <tbody>
                {filteredTransactions.length > 0 ? (
                    filteredTransactions.map((transaction) => (
                        <tr key={transaction.id}>
                            <td>{transaction.title}</td>

                            <td>
                                {new Date(`${transaction.date}T00:00:00`).toLocaleDateString('en-IN', {
                                    day: '2-digit',
                                    month: 'short',
                                    year: 'numeric'
                                })}
                            </td>

                            <td>{transaction.category}</td>

                            <td className={transaction.type === 'income' ? 'green' : 'red'}>
                                {transaction.type === 'income' ? '+' : '-'} ₹ {Number(transaction.amount).toLocaleString('en-IN')}
                            </td>

                            <td>
                                <span className="status">Completed</span>
                            </td>

                            <td>
                                <button
                                    className="edit-btn"
                                    onClick={() => handleEdit(transaction)}
                                >
                                    Edit
                                </button>

                                <button
                                    className="delete-btn"
                                    onClick={() => handleDelete(transaction.id)}
                                >
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="6" className="empty-state">
                            <div>
                                <h3>No transactions found</h3>
                                <p>Try a different search or category.</p>
                            </div>
                        </td>
                    </tr>
                )}
                </tbody>
            </table>

          </section>

          {/* Add / Edit Transaction Modal */}
          {showForm && (
              <div className="modal-overlay">

                <div className="transaction-modal">

                  <div className="modal-header">
                    <div>
                      <h2>{editingId !== null ? 'Edit Transaction' : 'Add Transaction'}</h2>
                      <p>Enter your transaction details</p>
                    </div>

                    <button
                        className="close-btn"
                        onClick={() => {
                          setShowForm(false)
                          setEditingId(null)
                          setFormData(emptyForm)
                        }}
                    >
                      ×
                    </button>
                  </div>

                  <form onSubmit={handleSubmit}>

                    <label>Transaction Name</label>
                    <input
                        type="text"
                        name="title"
                        placeholder="e.g. Grocery Shopping"
                        value={formData.title}
                        onChange={handleChange}
                        required
                    />

                    <label>Transaction Type</label>
                    <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                    >
                      <option value="expense">Expense</option>
                      <option value="income">Income</option>
                    </select>

                    <label>Category</label>
                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        required
                    >
                      <option value="">Select Category</option>
                      <option value="Food">Food</option>
                      <option value="Shopping">Shopping</option>
                      <option value="Utilities">Utilities</option>
                      <option value="Transport">Transport</option>
                      <option value="Health">Health</option>
                      <option value="Entertainment">Entertainment</option>
                      <option value="Income">Income</option>
                      <option value="Other">Other</option>
                    </select>

                    <label>Amount (₹)</label>
                    <input
                        type="number"
                        name="amount"
                        placeholder="Enter amount"
                        min="1"
                        value={formData.amount}
                        onChange={handleChange}
                        required
                    />

                    <label>Date</label>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        required
                    />

                    <div className="modal-actions">

                      <button
                          type="button"
                          className="cancel-btn"
                          onClick={() => {
                            setShowForm(false)
                            setEditingId(null)
                            setFormData(emptyForm)
                          }}
                      >
                        Cancel
                      </button>

                      <button type="submit" className="add-btn">
                        {editingId !== null ? 'Update Transaction' : 'Save Transaction'}
                      </button>

                    </div>
                  </form>
                </div>
              </div>
          )}

        </main>
      </div>
  )
}

export default App
