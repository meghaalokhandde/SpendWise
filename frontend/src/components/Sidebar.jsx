
const menuItems = [
    { name: 'Dashboard', icon: '⌂' },
    { name: 'Transactions', icon: '⇄' },
    { name: 'Budgets', icon: '▤' },
    { name: 'Savings', icon: '◈' },
    { name: 'Reports', icon: '▥' }
]

function Sidebar({
                     activePage,
                     setActivePage,
                     collapsed,
                     setCollapsed,
                     onLogout
                 }) {
    return (
        <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
            <div className="sidebar-top">
                <div className="sidebar-logo">
                    <span className="brand-symbol">S</span>
                    {!collapsed && <span>SpendWise</span>}
                </div>

                <button
                    className="collapse-button"
                    onClick={() => setCollapsed(!collapsed)}
                    title="Toggle sidebar"
                >
                    {collapsed ? '›' : '‹'}
                </button>
            </div>

            <p className="sidebar-label">{!collapsed && 'WORKSPACE'}</p>

            <nav className="sidebar-menu">
                {menuItems.map((item) => (
                    <button
                        key={item.name}
                        className={`menu-item ${activePage === item.name ? 'active' : ''}`}
                        onClick={() => setActivePage(item.name)}
                        title={collapsed ? item.name : ''}
                    >
                        <span className="menu-icon">{item.icon}</span>
                        {!collapsed && <span>{item.name}</span>}
                    </button>
                ))}
            </nav>

            <div className="sidebar-bottom">
                <button
                    className={`menu-item ${activePage === 'Settings' ? 'active' : ''}`}
                    onClick={() => setActivePage('Settings')}
                    title={collapsed ? 'Settings' : ''}
                >
                    <span className="menu-icon">⚙</span>
                    {!collapsed && <span>Settings</span>}
                </button>

                <button className="menu-item logout-item" onClick={onLogout}>
                    <span className="menu-icon">↪</span>
                    {!collapsed && <span>Logout</span>}
                </button>
            </div>
        </aside>
    )
}

export default Sidebar
