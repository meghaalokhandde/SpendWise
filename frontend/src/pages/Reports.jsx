
function Reports({
                     totalIncome,
                     totalExpenses,
                     totalSavings,
                     budgetCategories
                 }) {
    return (
        <section className="content-grid">
            <div className="panel">
                <h3>Income Report</h3>
                <h2 className="budget-amount">
                    ₹ {totalIncome.toLocaleString('en-IN')}
                </h2>
                <p className="budget-note">Total recorded income</p>
            </div>

            <div className="panel">
                <h3>Expense Report</h3>
                <h2 className="budget-amount">
                    ₹ {totalExpenses.toLocaleString('en-IN')}
                </h2>
                <p className="budget-note">Total recorded expenses</p>
            </div>

            <div className="panel">
                <h3>Net Savings</h3>
                <h2 className="budget-amount">
                    ₹ {totalSavings.toLocaleString('en-IN')}
                </h2>
                <p className="budget-note">Income minus expenses</p>
            </div>

            <div className="panel">
                <h3>Category-wise Expenses</h3>

                {budgetCategories.length > 0 ? (
                    budgetCategories.map(({ category, amount }) => (
                        <div className="budget-item" key={category}>
                            <span>{category}</span>
                            <strong>₹ {amount.toLocaleString('en-IN')}</strong>
                        </div>
                    ))
                ) : (
                    <p className="budget-note">No expense data available.</p>
                )}
            </div>
        </section>
    )
}

export default Reports
