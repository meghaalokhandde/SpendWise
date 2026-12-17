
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

function Dashboard({
                       totalBalance,
                       totalIncome,
                       totalExpenses,
                       totalSavings,
                       incomeChange,
                       expenseChange,
                       monthlyData,
                       monthlyExpense,
                       monthlyBudget,
                       budgetPercentage,
                       budgetCategories,
                       transactions,
                       filteredTransactions,
                       searchTerm,
                       setSearchTerm,
                       selectedCategory,
                       setSelectedCategory,
                       openAddForm,
                       handleEdit,
                       handleDelete
                   }) {
    return (
        <>
            <section className="summary">
                <div className="card balance">
                    <p>Total Balance</p>
                    <h2>₹ {totalBalance.toLocaleString('en-IN')}</h2>
                    <small>Based on your total income and expenses</small>
                </div>

                <div className="card">
                    <p>Total Income</p>
                    <h2>₹ {totalIncome.toLocaleString('en-IN')}</h2>
                    <small className="green">
                        {incomeChange === null
                            ? 'No previous month data'
                            : `${incomeChange >= 0 ? '↑' : '↓'} ${Math.abs(incomeChange).toFixed(1)}% from last month`}
                    </small>
                </div>

                <div className="card">
                    <p>Total Expenses</p>
                    <h2>₹ {totalExpenses.toLocaleString('en-IN')}</h2>
                    <small className="red">
                        {expenseChange === null
                            ? 'No previous month data'
                            : `${expenseChange >= 0 ? '↑' : '↓'} ${Math.abs(expenseChange).toFixed(1)}% from last month`}
                    </small>
                </div>

                <div className="card">
                    <p>Total Savings</p>
                    <h2>₹ {totalSavings.toLocaleString('en-IN')}</h2>
                    <small className="green">Your current net savings</small>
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
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart
                                data={monthlyData}
                                margin={{ top: 10, right: 10, left: 0, bottom: 5 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="month" />
                                <YAxis tickFormatter={(value) => `₹${value}`} />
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
                        budgetCategories.map(({ category, amount }) => (
                            <div className="budget-item" key={category}>
                                <span>{category}</span>
                                <strong>₹ {amount.toLocaleString('en-IN')}</strong>
                            </div>
                        ))
                    ) : (
                        <p className="budget-note">
                            No expenses recorded this month.
                        </p>
                    )}
                </div>
            </section>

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

                        <button className="add-btn" onClick={openAddForm}>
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
                                    {new Date(`${transaction.date}T00:00:00`)
                                        .toLocaleDateString('en-IN', {
                                            day: '2-digit',
                                            month: 'short',
                                            year: 'numeric'
                                        })}
                                </td>
                                <td>{transaction.category}</td>
                                <td className={transaction.type === 'income' ? 'green' : 'red'}>
                                    {transaction.type === 'income' ? '+' : '-'} ₹
                                    {Number(transaction.amount).toLocaleString('en-IN')}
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
        </>
    )
}

export default Dashboard
