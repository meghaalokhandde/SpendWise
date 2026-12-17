
function Transactions({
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
    const categories = [...new Set(
        transactions.map((item) => item.category).filter(Boolean)
    )]

    return (
        <section className="panel transactions">
            <div className="panel-heading">
                <div>
                    <h3>All Transactions</h3>
                    <p>Manage your income and expenses</p>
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
                        {categories.map((category) => (
                            <option key={category} value={category}>
                                {category}
                            </option>
                        ))}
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
                    filteredTransactions.map((item) => (
                        <tr key={item.id}>
                            <td>{item.title}</td>
                            <td>
                                {item.date
                                    ? new Date(item.date + 'T00:00:00').toLocaleDateString('en-IN')
                                    : '-'}
                            </td>
                            <td>{item.category}</td>
                            <td className={item.type === 'income' ? 'green' : 'red'}>
                                {item.type === 'income' ? '+' : '-'} ₹
                                {Number(item.amount).toLocaleString('en-IN')}
                            </td>
                            <td><span className="status">Completed</span></td>
                            <td>
                                <button className="edit-btn" onClick={() => handleEdit(item)}>
                                    Edit
                                </button>
                                <button className="delete-btn" onClick={() => handleDelete(item.id)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))
                ) : (
                    <tr>
                        <td colSpan="6" className="empty-state">
                            No transactions found.
                        </td>
                    </tr>
                )}
                </tbody>
            </table>
        </section>
    )
}

export default Transactions
