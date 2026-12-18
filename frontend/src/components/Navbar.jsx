
function Navbar({ activePage, theme, onToggleTheme, onToggleSidebar }) {
    return (
        <header className="navbar">
            <div className="navbar-left">
                <button className="mobile-menu-button" onClick={onToggleSidebar}>
                    ☰
                </button>
                <div>
                    <h3>{activePage}</h3>
                    <p>Welcome to your financial workspace</p>
                </div>
            </div>

            <div className="navbar-right">
                <button
                    className="theme-toggle"
                    onClick={onToggleTheme}
                    title="Toggle theme"
                >
                    {theme === 'light' ? '☾' : '☀'}
                </button>

                <div className="profile-avatar">U</div>
            </div>
        </header>
    )
}

export default Navbar
