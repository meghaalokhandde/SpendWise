
function Navbar({ currentUser, activePage }) {
    const pageTitles = {
        dashboard: 'Dashboard',
        transactions: 'Transactions',
        budget: 'Budgets',
        savings: 'Savings Goals',
        reports: 'Reports',
        settings: 'Settings'
    }

    return (
        <header className="topbar">
            <div>
                <h1>{pageTitles[activePage] || 'Dashboard'}</h1>
                <p>Welcome back! Here's your financial overview.</p>
            </div>

            <div className="profile">
                <span>🔔</span>
                <div className="avatar">
                    {(currentUser?.name || 'U').charAt(0).toUpperCase()}
                </div>
                <div>
                    <strong>{currentUser?.name || 'User'}</strong>
                    <small>Personal Account</small>
                </div>
            </div>
        </header>
    )
}

export default Navbar
