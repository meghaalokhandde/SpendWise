
import { useEffect, useState } from 'react'
import './App.css'

import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Budget from './pages/Budgets'
import Savings from './pages/Savings'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'

const API_URL = 'http://localhost:8081/api/transactions'

const emptyForm = {
  title: '',
  type: 'expense',
  category: '',
  amount: '',
  date: ''
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  const [currentUser, setCurrentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user')) || null
    } catch {
      return null
    }
  })

  const [authPage, setAuthPage] = useState('login')
  const [activePage, setActivePage] = useState('dashboard')

  const [transactions, setTransactions] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(emptyForm)

  // Authentication
  const handleAuthentication = (data) => {
    localStorage.setItem('token', data.token)

    const user = {
      name: data.name,
      email: data.email
    }

    localStorage.setItem('user', JSON.stringify(user))

    setToken(data.token)
    setCurrentUser(user)
    setActivePage('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')

    setToken(null)
    setCurrentUser(null)
    setTransactions([])
    setActivePage('dashboard')
    setAuthPage('login')
    setShowForm(false)
    setEditingId(null)
    setFormData(emptyForm)
  }

  // Fetch transactions
  useEffect(() => {
    if (!token) {
      setTransactions([])
      return
    }

    fetch(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`
      }
    })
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
  }, [token])

  // Transaction form handlers
  const handleChange = (e) => {
    const { name, value } = e.target

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }))
  }

  const openAddForm = () => {
    setEditingId(null)
    setFormData(emptyForm)
    setShowForm(true)
  }

  const handleEdit = (transaction) => {
    setEditingId(transaction.id)

    setFormData({
      title: transaction.title || '',
      type: transaction.type || 'expense',
      category: transaction.category || '',
      amount: transaction.amount ?? '',
      date: transaction.date || ''
    })

    setShowForm(true)
  }

  // Add / Update transaction
  const handleSubmit = async (e) => {
    e.preventDefault()

    const transactionData = {
      ...formData,
      amount: Number(formData.amount)
    }

    const isEditing = editingId !== null

    try {
      const response = await fetch(
          isEditing ? `${API_URL}/${editingId}` : API_URL,
          {
            method: isEditing ? 'PUT' : 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(transactionData)
          }
      )

      if (!response.ok) {
        throw new Error('Unable to save transaction')
      }

      const savedTransaction = await response.json()

      if (isEditing) {
        setTransactions((previous) =>
            previous.map((item) =>
                item.id === editingId ? savedTransaction : item
            )
        )
      } else {
        setTransactions((previous) => [
          savedTransaction,
          ...previous
        ])
      }

      setShowForm(false)
      setEditingId(null)
      setFormData(emptyForm)
    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Delete transaction
  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this transaction?')) {
      return
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Unable to delete transaction')
      }

      setTransactions((previous) =>
          previous.filter((item) => item.id !== id)
      )
    } catch (error) {
      console.error(error)
      alert(error.message)
    }
  }

  // Financial calculations
  const totalIncome = transactions
      .filter((item) => item.type === 'income')
      .reduce((total, item) => total + Number(item.amount || 0), 0)

  const totalExpenses = transactions
      .filter((item) => item.type === 'expense')
      .reduce((total, item) => total + Number(item.amount || 0), 0)

  const totalBalance = totalIncome - totalExpenses
  const totalSavings = totalBalance

  const monthlyBudget = 30000

  const currentMonth = new Date().getMonth()
  const currentYear = new Date().getFullYear()

  const isCurrentMonth = (item) => {
    if (!item.date) return false

    const date = new Date(item.date + 'T00:00:00')

    return (
        date.getMonth() === currentMonth &&
        date.getFullYear() === currentYear
    )
  }

  const monthlyExpense = transactions
      .filter((item) => item.type === 'expense' && isCurrentMonth(item))
      .reduce((total, item) => total + Number(item.amount || 0), 0)

  const budgetPercentage = monthlyBudget
      ? (monthlyExpense / monthlyBudget) * 100
      : 0

  // Current month category spending
  const categorySpending = {}

  transactions
      .filter((item) => item.type === 'expense' && isCurrentMonth(item))
      .forEach((item) => {
        const category = item.category || 'Other'

        categorySpending[category] =
            (categorySpending[category] || 0) + Number(item.amount || 0)
      })

  const budgetCategories = Object.entries(categorySpending).map(
      ([category, amount]) => ({
        category,
        amount
      })
  )

  // Search and category filter
  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
        (item.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.category || '').toLowerCase().includes(searchTerm.toLowerCase())

    const matchesCategory =
        selectedCategory === 'All' ||
        item.category === selectedCategory

    return matchesSearch && matchesCategory
  })

  // Last 6 months chart data
  const monthlyData = []

  for (let i = 5; i >= 0; i--) {
    const date = new Date(currentYear, currentMonth - i, 1)

    const month = date.toLocaleString('default', {
      month: 'short'
    })

    const monthTransactions = transactions.filter((item) => {
      if (!item.date) return false

      const transactionDate = new Date(item.date + 'T00:00:00')

      return (
          transactionDate.getMonth() === date.getMonth() &&
          transactionDate.getFullYear() === date.getFullYear()
      )
    })

    const income = monthTransactions
        .filter((item) => item.type === 'income')
        .reduce((total, item) => total + Number(item.amount || 0), 0)

    const expense = monthTransactions
        .filter((item) => item.type === 'expense')
        .reduce((total, item) => total + Number(item.amount || 0), 0)

    monthlyData.push({
      month,
      income,
      expense
    })
  }

  // Authentication screens
  if (!token) {
    return authPage === 'login' ? (
        <Login
            onLogin={handleAuthentication}
            onSwitchToRegister={() => setAuthPage('register')}
        />
    ) : (
        <Register
            onRegister={handleAuthentication}
            onSwitchToLogin={() => setAuthPage('login')}
        />
    )
  }

  // Page selection
  const renderPage = () => {
    switch (activePage) {
      case 'dashboard':
        return (
            <Dashboard
                totalBalance={totalBalance}
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                totalSavings={totalSavings}
                incomeChange={0}
                expenseChange={0}
                monthlyData={monthlyData}
                monthlyExpense={monthlyExpense}
                monthlyBudget={monthlyBudget}
                budgetPercentage={budgetPercentage}
                budgetCategories={budgetCategories}
                transactions={transactions}
                filteredTransactions={filteredTransactions}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                openAddForm={openAddForm}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
            />
        )

      case 'transactions':
        return (
            <Transactions
                transactions={transactions}
                filteredTransactions={filteredTransactions}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                openAddForm={openAddForm}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
            />
        )

      case 'budget':
        return (
            <Budget
                monthlyBudget={monthlyBudget}
                monthlyExpense={monthlyExpense}
                budgetPercentage={budgetPercentage}
                budgetCategories={budgetCategories}
            />
        )

      case 'savings':
        return <Savings />

      case 'reports':
        return (
            <Reports
                totalIncome={totalIncome}
                totalExpenses={totalExpenses}
                totalSavings={totalSavings}
                budgetCategories={budgetCategories}
            />
        )

      case 'settings':
        return <Settings />

      default:
        return <Dashboard
            totalBalance={totalBalance}
            totalIncome={totalIncome}
            totalExpenses={totalExpenses}
            totalSavings={totalSavings}
            incomeChange={0}
            expenseChange={0}
            monthlyData={monthlyData}
            monthlyExpense={monthlyExpense}
            monthlyBudget={monthlyBudget}
            budgetPercentage={budgetPercentage}
            budgetCategories={budgetCategories}
            transactions={transactions}
            filteredTransactions={filteredTransactions}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            openAddForm={openAddForm}
            handleEdit={handleEdit}
            handleDelete={handleDelete}
        />
    }
  }

  return (
      <div className="app">
        <Sidebar
            activePage={activePage}
            onNavigate={setActivePage}
            onLogout={handleLogout}
        />

        <main className="main-content">
          <Navbar
              currentUser={currentUser}
              activePage={activePage}
          />

          {renderPage()}

          {/* Add / Edit Transaction Modal */}
          {showForm && (
              <div className="modal-overlay">
                <div className="transaction-modal">
                  <div className="modal-header">
                    <div>
                      <h2>
                        {editingId !== null ? 'Edit Transaction' : 'Add Transaction'}
                      </h2>
                      <p>Enter your transaction details</p>
                    </div>

                    <button
                        type="button"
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
