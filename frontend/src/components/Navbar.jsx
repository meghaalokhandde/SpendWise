
import { useState } from 'react'

function Navbar({ activePage, theme, onToggleTheme, onToggleSidebar, userName, onOpenProfile }) {
    const [showProfileMenu, setShowProfileMenu] = useState(false)

    const firstLetter = userName?.trim()?.charAt(0).toUpperCase() || 'U'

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

                <div className="profile-menu-container">
                    <button
                        className="profile-avatar"
                        onClick={() => setShowProfileMenu(!showProfileMenu)}
                        title="Open profile menu"
                    >
                        {firstLetter}
                    </button>

                    {showProfileMenu && (
                        <div className="profile-dropdown">
                            <p>{userName || 'User'}</p>

                            <button
                                onClick={() => {
                                    setShowProfileMenu(false)
                                    onOpenProfile?.()
                                }}
                            >
                                Profile & Settings
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    )
}

export default Navbar
