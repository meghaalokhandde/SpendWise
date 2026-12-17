
function Sidebar({ activePage, onNavigate, onLogout }) {
    const menuItems = [
        { id: 'dashboard', label: 'Dashboard', icon: '▦' },
        { id: 'transactions', label: 'Transactions', icon: '↕' },
        { id: 'budget', label: 'Budgets', icon: '◫' },
        { id: 'savings', label: 'Savings Goals', icon: '◎' },
        { id: 'reports', label: 'Reports', icon: '▤' },
        { id: 'settings', label: 'Settings', icon: '⚙' }
    ]

    return (
        <aside className="sidebar">
            <div className="logo">
                <h2>SpendWise</h2>
            </div>

            <nav>
                {menuItems.map((item) => (
                    <a
                        key={item.id}
                        href="#"
                        className={activePage === item.id ? 'active' : ''}
                        onClick={(e) => {
                            e.preventDefault()
                            onNavigate(item.id)
                        }}
                    >
                        <span>{item.icon}</span>
                        {item.label}
                    </a>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <a href="#" onClick={(e) => {
                    e.preventDefault()
                    onLogout()
                }}>
                    <span>↪</span> Logout
                </a>
            </div>
        </aside>
    )
}

export default Sidebar
