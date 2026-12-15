import { useState } from 'react'
import './App.css'

function App() {


  const [transactions, setTransactions] = useState([
    {
      id: 1,
      title: 'Grocery Shopping',
      date: '12 Dec 2026',
      category: 'Food',
      amount: 2500,
      type: 'expense'
    },
    {
      id: 2,
      title: 'Monthly Salary',
      date: '10 Dec 2026',
      category: 'Income',
      amount: 35000,
      type: 'income'
    },
    {
      id: 3,
      title: 'Electricity Bill',
      date: '08 Dec 2026',
      category: 'Utilities',
      amount: 1200,
      type: 'expense'
    },
    {
      id: 4,
      title: 'Online Shopping',
      date: '05 Dec 2026',
      category: 'Shopping',
      amount: 3500,
      type: 'expense'
    }
  ])

  const [showForm, setShowForm] = useState(false)

  const [formData, setFormData] = useState({
    title: '',
    type: 'expense',
    category: '',
    amount: '',
    date: ''
  })

  const totalIncome = transactions
      .filter((t) => t.type === 'income')
      .reduce((total, t) => total + t.amount, 0)

  const totalExpenses = transactions
      .filter((t) => t.type === 'expense')
      .reduce((total, t) => total + t.amount, 0)

  const totalBalance = totalIncome - totalExpenses

  const totalSavings = totalBalance

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()

    const newTransaction = {
      id: Date.now(),
      title: formData.title,
      date: new Date(formData.date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      category: formData.category,
      amount: Number(formData.amount),
      type: formData.type
    }

    setTransactions([newTransaction, ...transactions])

    setFormData({
      title: '',
      type: 'expense',
      category: '',
      amount: '',
      date: ''
    })

    setShowForm(false)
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
              <h2>₹ {totalBalance.toLocaleString('en-IN')}</h2>              <small>↑ 12.8% from last month</small>
            </div>

            <div className="card">
              <p>Total Income</p>
              <h2>₹ {totalIncome.toLocaleString('en-IN')}</h2>              <small className="green">↑ 8.2% this month</small>
            </div>

            <div className="card">
              <p>Total Expenses</p>
              <h2>₹ {totalExpenses.toLocaleString('en-IN')}</h2>              <small className="red">↓ 4.5% this month</small>
            </div>

            <div className="card">
              <p>Total Savings</p>
              <h2>₹ {totalSavings.toLocaleString('en-IN')}</h2>              <small className="green">↑ 15.3% this month</small>
            </div>
          </section>

          <section className="content-grid">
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
                <div className="chart-bars">
                  {[45, 70, 55, 85, 60, 95, 65, 78, 50, 88, 62, 75].map((height, i) => (
                      <div className="bar-group" key={i}>
                        <div className="bar income-bar" style={{height: `${height}%`}}></div>
                        <div className="bar expense-bar" style={{height: `${height * 0.55}%`}}></div>
                      </div>
                  ))}
                </div>
                <div className="chart-labels">
                  <span>Jan</span><span>Feb</span><span>Mar</span>
                  <span>Apr</span><span>May</span><span>Jun</span>
                </div>
              </div>
              <div className="legend">
                <span>● Income</span>
                <span>● Expenses</span>
              </div>
            </div>

            <div className="panel">
              <div className="panel-heading">
                <div>
                  <h3>Budget Overview</h3>
                  <p>Monthly spending limit</p>
                </div>
                <span className="view-all">View all</span>
              </div>

              <h2 className="budget-amount">₹ 18,500 <small>/ ₹ 30,000</small></h2>
              <div className="progress">
                <div></div>
              </div>
              <p className="budget-note">61.7% of your monthly budget used</p>

              <div className="budget-item">
                <span>Food & Dining</span><strong>₹ 6,500</strong>
              </div>
              <div className="budget-item">
                <span>Shopping</span><strong>₹ 5,000</strong>
              </div>
              <div className="budget-item">
                <span>Transport</span><strong>₹ 3,000</strong>
              </div>
              <div className="budget-item">
                <span>Others</span><strong>₹ 4,000</strong>
              </div>
            </div>
          </section>

          <section className="panel transactions">
            <div className="panel-heading">
              <div>
                <h3>Recent Transactions</h3>
                <p>Your latest income and expenses</p>
              </div>
              <button
                  className="add-btn"
                  onClick={() => setShowForm(true)}
              >
                + Add Transaction
              </button>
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
              {transactions.map((transaction) => (
                  <tr key={transaction.id}>
                    <td>{transaction.title}</td>
                    <td>{transaction.date}</td>
                    <td>{transaction.category}</td>

                    <td className={transaction.type === 'income' ? 'green' : 'red'}>
                      {transaction.type === 'income' ? '+' : '-'} ₹ {transaction.amount.toLocaleString('en-IN')}
                    </td>

                    <td>
                      <span className="status">Completed</span>
                    </td>

                    <td>
                      <button
                          className="delete-btn"
                          onClick={() =>
                              setTransactions(transactions.filter((t) => t.id !== transaction.id))
                          }
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
              ))}
              </tbody>
            </table>
          </section>


          {showForm && (
              <div className="modal-overlay">
                <div className="transaction-modal">
                  <div className="modal-header">
                    <div>
                      <h2>Add Transaction</h2>
                      <p>Enter your transaction details</p>
                    </div>
                    <button
                        className="close-btn"
                        onClick={() => setShowForm(false)}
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
                          onClick={() => setShowForm(false)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="add-btn">
                        Save Transaction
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