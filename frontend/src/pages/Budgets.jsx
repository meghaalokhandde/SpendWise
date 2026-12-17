
function Budget({
                    monthlyBudget,
                    monthlyExpense,
                    budgetPercentage,
                    budgetCategories
                }) {
    const remainingBudget = Math.max(monthlyBudget - monthlyExpense, 0)

    return (
        <section className="content-grid">
            <div className="panel">
                <h3>Monthly Budget</h3>
                <p>Your monthly spending summary</p>

                <h2 className="budget-amount">
                    ₹ {monthlyExpense.toLocaleString('en-IN')}
                    <small> / ₹ {monthlyBudget.toLocaleString('en-IN')}</small>
                </h2>

                <div className="progress">
                    <div
                        style={{
                            width: `${Math.min(budgetPercentage, 100)}%`
                        }}
                    />
                </div>

                <p className="budget-note">
                    {budgetPercentage.toFixed(1)}% of your budget used
                </p>
            </div>

            <div className="panel">
                <h3>Budget Remaining</h3>
                <h2 className="budget-amount">
                    ₹ {remainingBudget.toLocaleString('en-IN')}
                </h2>
                <p className="budget-note">Available this month</p>
            </div>

            <div className="panel">
                <h3>Category-wise Spending</h3>
                <p>Your expenses by category this month</p>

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
    )
}

export default Budget
