
import { useEffect, useState } from 'react'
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
import { apiRequest } from './services/api'
import { CurrencyProvider } from './context/CurrencyContext'

function App() {
    const [token, setToken] = useState(sessionStorage.getItem('token'))
    const [showRegister, setShowRegister] = useState(false)
    const [activePage, setActivePage] = useState('Dashboard')
    const [collapsed, setCollapsed] = useState(false)

    const [userName, setUserName] = useState(() => {
        try {
            const user = JSON.parse(sessionStorage.getItem('user') || '{}')
            return user.name || user.fullName || ''
        } catch {
            return ''
        }
    })

    const [theme, setTheme] = useState(
        sessionStorage.getItem('spendwiseTheme') || 'light'
    )

    const [currency, setCurrency] = useState(
        JSON.parse(sessionStorage.getItem('spendwisePreferences') || '{}').currency || 'INR'
    )

    useEffect(() => {
        if (!token) return

        async function loadPreferences() {
            try {
                const data = await apiRequest('/settings')

                if (data.name) {
                    setUserName(data.name)
                }

                if (data.currency) {
                    setCurrency(data.currency)
                }

                if (data.theme) {
                    setTheme(data.theme)
                    sessionStorage.setItem('spendWiseTheme', data.theme)
                }

                sessionStorage.setItem(
                    'spendwisePreferences',
                    JSON.stringify(data)
                )
            } catch (error) {
                console.error('Unable to load user preferences:', error)
            }
        }

        loadPreferences()
    }, [token])

    const handleLogin = (response) => {
        sessionStorage.setItem('token', response.token)

        if (response.user) {
            sessionStorage.setItem('user', JSON.stringify(response.user))
            setUserName(response.user.name || response.user.fullName || '')
        }

        setToken(response.token)
    }

    const handleRegister = (response) => {
        sessionStorage.setItem('token', response.token)

        if (response.user) {
            sessionStorage.setItem('user', JSON.stringify(response.user))
            setUserName(response.user.name || response.user.fullName || '')
        }

        setToken(response.token)
    }

    const handleLogout = () => {
        sessionStorage.removeItem('token')
        sessionStorage.removeItem('user')
        localStorage.removeItem('token')
        localStorage.removeItem('user')

        setUserName('')
        setToken(null)
        setActivePage('Dashboard')
    }

    const toggleTheme = (requestedTheme) => {
        const newTheme = requestedTheme ||
            (theme === 'light' ? 'dark' : 'light')

        setTheme(newTheme)
        sessionStorage.setItem('spendWiseTheme', newTheme)
    }

    const updateCurrency = (newCurrency) => {
        setCurrency(newCurrency)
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
        <CurrencyProvider currency={currency}>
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
                        onToggleSidebar={() => setCollapsed(!collapsed)}
                        userName={userName}
                        onOpenProfile={() => setActivePage('Settings')}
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
                                onCurrencyChange={updateCurrency}
                                onLogout={handleLogout}
                                onProfileUpdate={setUserName}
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
        </CurrencyProvider>
    )
}

export default App
