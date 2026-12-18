import { useState } from 'react'
import './App.css'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Transactions from './pages/Transactions'
import Budgets from './pages/Budgets'
import Savings from './pages/Savings'
import Reports from './pages/Reports'
import Settings from './pages/Settings'

function App() {
    const [token, setToken] = useState(localStorage.getItem('token'))
    const [showRegister, setShowRegister] = useState(false)
    const [activePage, setActivePage] = useState('Dashboard')
    const [collapsed, setCollapsed] = useState(false)

    const [theme, setTheme] = useState(
        localStorage.getItem('spendwiseTheme') || 'light'
    )

    const handleLogin = (response) => {
        localStorage.setItem('token', response.token)

        if (response.user) {
            localStorage.setItem('user', JSON.stringify(response.user))
        }

        setToken(response.token)
    }

    const handleRegister = (response) => {
        localStorage.setItem('token', response.token)

        if (response.user) {
            localStorage.setItem('user', JSON.stringify(response.user))
        }

        setToken(response.token)
    }

    const handleLogout = () => {
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setToken(null)
        setActivePage('Dashboard')
    }

    const toggleTheme = () => {
        const newTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(newTheme)
        localStorage.setItem('spendwiseTheme', newTheme)
    }

    if (!token) {
        return showRegister ? (
            <Register
                onRegister={handleRegister}
                onLoginClick={() => setShowRegister(false)}
            />
        ) : (
            <Login
                onLogin={handleLogin}
                onRegisterClick={() => setShowRegister(true)}
            />
        )
    }

    return (
        <div className={`app-container ${theme}-theme`}>
            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
                collapsed={collapsed}
                setCollapsed={setCollapsed}
                onLogout={handleLogout}
            />

            <div className="main-section">
                <Navbar
                    activePage={activePage}
                    theme={theme}
                    onToggleTheme={toggleTheme}
                    onLogout={handleLogout}
                    onToggleSidebar={() => setCollapsed(!collapsed)}
                />

                <main className="page-content">
                    {activePage === 'Dashboard' ? (
                        <Dashboard />
                    ) : activePage === 'Transactions' ? (
                        <Transactions />
                    ) : activePage === 'Budgets' ? (
                        <Budgets />
                    ) : activePage === 'Savings' ? (
                        <Savings />
                    ) : activePage === 'Reports' ? (
                        <Reports />
                    ) : activePage === 'Settings' ? (
                        <Settings
                            theme={theme}
                            onToggleTheme={toggleTheme}
                            onLogout={handleLogout}
                        />
                    ) : (
                        <div className="dashboard-panel">
                            <h2>{activePage}</h2>
                            <p>This page is coming soon.</p>
                        </div>
                    )}
                </main>
            </div>
        </div>
    )
}

export default App
