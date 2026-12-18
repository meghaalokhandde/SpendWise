
import { useEffect, useState } from 'react'

const PREFERENCES_KEY = 'spendwisePreferences'

function getStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('user')) || {}
    } catch {
        return {}
    }
}

function getStoredPreferences() {
    try {
        return JSON.parse(localStorage.getItem(PREFERENCES_KEY)) || {}
    } catch {
        return {}
    }
}

function Settings({ theme = 'light', onToggleTheme, onLogout }) {
    const [user, setUser] = useState(getStoredUser)

    const [preferences, setPreferences] = useState(() => ({
        currency: 'INR',
        emailNotifications: true,
        budgetAlerts: true,
        ...getStoredPreferences()
    }))

    const [name, setName] = useState(user.name || '')
    const [profileMessage, setProfileMessage] = useState('')
    const [activeSection, setActiveSection] = useState('profile')

    useEffect(() => {
        localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences))
    }, [preferences])

    const saveProfile = (e) => {
        e.preventDefault()

        const updatedUser = {
            ...user,
            name: name.trim()
        }

        localStorage.setItem('user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        setProfileMessage('Display name saved on this browser.')
    }

    const updatePreference = (key, value) => {
        setPreferences((previous) => ({
            ...previous,
            [key]: value
        }))
    }

    const handleLogout = () => {
        const confirmed = window.confirm(
            'Are you sure you want to log out of SpendWise?'
        )

        if (confirmed && onLogout) {
            onLogout()
        }
    }

    const sections = [
        { id: 'profile', label: 'Profile', icon: '◉' },
        { id: 'appearance', label: 'Appearance', icon: '◐' },
        { id: 'preferences', label: 'Preferences', icon: '⚙' },
        { id: 'security', label: 'Security', icon: '⌑' }
    ]

    return (
        <div className="settings-page">
            <div className="dashboard-heading">
                <div>
                    <span className="form-eyebrow">PERSONALIZE YOUR EXPERIENCE</span>
                    <h1>Settings</h1>
                    <p>Manage your account and customize SpendWise.</p>
                </div>
            </div>

            <div className="settings-layout">
                <aside className="settings-navigation">
                    <div className="settings-user-card">
                        <div className="settings-avatar">
                            {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <strong>{user.name || 'SpendWise User'}</strong>
                            <span>{user.email || 'Account email unavailable'}</span>
                        </div>
                    </div>

                    <div className="settings-nav-items">
                        {sections.map((section) => (
                            <button
                                key={section.id}
                                className={`settings-nav-button ${
                                    activeSection === section.id ? 'active' : ''
                                }`}
                                onClick={() => setActiveSection(section.id)}
                            >
                                <span>{section.icon}</span>
                                {section.label}
                                <span className="settings-nav-arrow">›</span>
                            </button>
                        ))}
                    </div>
                </aside>

                <div className="settings-content">

                    {activeSection === 'profile' && (
                        <section className="settings-panel">
                            <div className="settings-panel-heading">
                                <div>
                                    <h2>Profile Information</h2>
                                    <p>View and manage your personal account details.</p>
                                </div>
                                <span className="settings-section-icon">◉</span>
                            </div>

                            <form onSubmit={saveProfile} className="settings-form">
                                <div className="settings-profile-preview">
                                    <div className="settings-avatar large">
                                        {(name || user.email || 'U').charAt(0).toUpperCase()}
                                    </div>
                                    <div>
                                        <strong>{name || 'Your Name'}</strong>
                                        <span>SpendWise Account</span>
                                    </div>
                                </div>

                                <div className="settings-field">
                                    <label htmlFor="settings-name">Full Name</label>
                                    <input
                                        id="settings-name"
                                        value={name}
                                        onChange={(e) => {
                                            setName(e.target.value)
                                            setProfileMessage('')
                                        }}
                                        placeholder="Enter your name"
                                        required
                                    />
                                </div>

                                <div className="settings-field">
                                    <label htmlFor="settings-email">Email Address</label>
                                    <input
                                        id="settings-email"
                                        value={user.email || ''}
                                        type="email"
                                        readOnly
                                        placeholder="Email not available"
                                    />
                                    <small>Email is linked to your registered account.</small>
                                </div>

                                {profileMessage && (
                                    <p className="settings-success-message">
                                        {profileMessage}
                                    </p>
                                )}

                                <button type="submit" className="primary-button">
                                    Save Display Name
                                </button>

                                <p className="settings-note">
                                    Your display name is currently saved only in this browser.
                                    It does not update your backend account profile.
                                </p>
                            </form>
                        </section>
                    )}

                    {activeSection === 'appearance' && (
                        <section className="settings-panel">
                            <div className="settings-panel-heading">
                                <div>
                                    <h2>Appearance</h2>
                                    <p>Choose how SpendWise looks on your device.</p>
                                </div>
                                <span className="settings-section-icon">◐</span>
                            </div>

                            <div className="settings-option-row">
                                <div>
                                    <strong>Dark Mode</strong>
                                    <p>Use a darker appearance for the application.</p>
                                </div>

                                <button
                                    type="button"
                                    className={`settings-switch ${
                                        theme === 'dark' ? 'enabled' : ''
                                    }`}
                                    onClick={onToggleTheme}
                                    aria-label="Toggle dark mode"
                                    aria-pressed={theme === 'dark'}
                                >
                                    <span />
                                </button>
                            </div>

                            <div className="settings-theme-preview">
                                <div className={`theme-preview-card ${theme === 'dark' ? 'dark' : ''}`}>
                                    <div className="theme-preview-sidebar" />
                                    <div className="theme-preview-main">
                                        <div className="theme-preview-line" />
                                        <div className="theme-preview-boxes">
                                            <span />
                                            <span />
                                        </div>
                                        <div className="theme-preview-line short" />
                                    </div>
                                </div>

                                <div>
                                    <strong>{theme === 'dark' ? 'Dark theme active' : 'Light theme active'}</strong>
                                    <p>Your selection applies across the application.</p>
                                </div>
                            </div>
                        </section>
                    )}

                    {activeSection === 'preferences' && (
                        <section className="settings-panel">
                            <div className="settings-panel-heading">
                                <div>
                                    <h2>Preferences</h2>
                                    <p>Customize your financial tracking experience.</p>
                                </div>
                                <span className="settings-section-icon">⚙</span>
                            </div>

                            <div className="settings-field">
                                <label htmlFor="settings-currency">Display Currency</label>
                                <select
                                    id="settings-currency"
                                    value={preferences.currency}
                                    onChange={(e) =>
                                        updatePreference('currency', e.target.value)
                                    }
                                >
                                    <option value="INR">Indian Rupee (₹ INR)</option>
                                    <option value="USD">US Dollar ($ USD)</option>
                                    <option value="EUR">Euro (€ EUR)</option>
                                    <option value="GBP">British Pound (£ GBP)</option>
                                </select>
                                <small>
                                    This preference is saved locally. Existing pages currently
                                    display amounts in INR.
                                </small>
                            </div>

                            <div className="settings-divider" />

                            <h3 className="settings-subheading">Notifications</h3>

                            <div className="settings-option-row">
                                <div>
                                    <strong>Email Notifications</strong>
                                    <p>Preference for receiving account-related updates.</p>
                                </div>
                                <button
                                    type="button"
                                    className={`settings-switch ${
                                        preferences.emailNotifications ? 'enabled' : ''
                                    }`}
                                    onClick={() =>
                                        updatePreference(
                                            'emailNotifications',
                                            !preferences.emailNotifications
                                        )
                                    }
                                    aria-label="Toggle email notifications"
                                    aria-pressed={preferences.emailNotifications}
                                >
                                    <span />
                                </button>
                            </div>

                            <div className="settings-option-row">
                                <div>
                                    <strong>Budget Alerts</strong>
                                    <p>Preference for reminders about your budget limits.</p>
                                </div>
                                <button
                                    type="button"
                                    className={`settings-switch ${
                                        preferences.budgetAlerts ? 'enabled' : ''
                                    }`}
                                    onClick={() =>
                                        updatePreference(
                                            'budgetAlerts',
                                            !preferences.budgetAlerts
                                        )
                                    }
                                    aria-label="Toggle budget alerts"
                                    aria-pressed={preferences.budgetAlerts}
                                >
                                    <span />
                                </button>
                            </div>

                            <p className="settings-note">
                                These notification switches save your preferences locally.
                                Actual email and push notifications are not connected yet.
                            </p>
                        </section>
                    )}

                    {activeSection === 'security' && (
                        <section className="settings-panel">
                            <div className="settings-panel-heading">
                                <div>
                                    <h2>Security & Account</h2>
                                    <p>Manage your current SpendWise session.</p>
                                </div>
                                <span className="settings-section-icon">⌑</span>
                            </div>

                            <div className="settings-security-card">
                                <div className="security-status-dot" />
                                <div>
                                    <strong>Account session active</strong>
                                    <p>You are currently logged in to SpendWise.</p>
                                </div>
                            </div>

                            <div className="settings-security-detail">
                                <span>Account Email</span>
                                <strong>{user.email || 'Not available'}</strong>
                            </div>

                            <div className="settings-security-detail">
                                <span>Authentication</span>
                                <strong>JWT Token</strong>
                            </div>

                            <div className="settings-divider" />

                            <div className="settings-logout-row">
                                <div>
                                    <strong>Log out of SpendWise</strong>
                                    <p>End your current account session on this device.</p>
                                </div>
                                <button
                                    type="button"
                                    className="settings-logout-button"
                                    onClick={handleLogout}
                                >
                                    Log Out
                                </button>
                            </div>

                            <p className="settings-note">
                                Password changes are not available here because the backend
                                does not currently provide a password-update API.
                            </p>
                        </section>
                    )}

                </div>
            </div>
        </div>
    )
}

export default Settings
