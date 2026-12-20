import { useEffect, useState } from 'react'
import { apiRequest } from '../services/api'

function getStoredUser() {
    try {
        return JSON.parse(sessionStorage.getItem('user') || '{}')
    } catch {
        return {}
    }
}

function Settings({ theme = 'light', onToggleTheme, onLogout, onProfileUpdate }) {
    const [settings, setSettings] = useState({
        name: '',
        email: '',
        currency: 'INR',
        theme: theme,
        emailNotifications: false,
        budgetAlerts: true
    })

    const [passwords, setPasswords] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    const [loading, setLoading] = useState(true)
    const [savingProfile, setSavingProfile] = useState(false)
    const [savingPreferences, setSavingPreferences] = useState(false)
    const [savingPassword, setSavingPassword] = useState(false)
    const [message, setMessage] = useState(null)

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const data = await apiRequest('/settings')

                setSettings({
                    name: data.name || '',
                    email: data.email || '',
                    currency: data.currency || 'INR',
                    theme: data.theme || theme,
                    emailNotifications: data.emailNotifications ?? false,
                    budgetAlerts: data.budgetAlerts ?? true
                })

                // Apply the saved backend theme if it differs from the current theme.
                if (data.theme && data.theme !== theme) {
                    onToggleTheme?.()
                }
            } catch (error) {
                setMessage({
                    type: 'error',
                    text: error.message || 'Could not load settings.'
                })
            } finally {
                setLoading(false)
            }
        }

        loadSettings()
    }, [])

    const showMessage = (type, text) => {
        setMessage({ type, text })
    }

    const handleProfileChange = (e) => {
        const { name, value } = e.target

        setSettings(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSaveProfile = async (e) => {
        e.preventDefault()
        setSavingProfile(true)
        setMessage(null)

        try {
            const data = await apiRequest('/settings/profile', {
                method: 'PUT',
                body: JSON.stringify({
                    name: settings.name
                })
            })

            setSettings(prev => ({
                ...prev,
                name: data.name || prev.name
            }))

            const storedUser = getStoredUser()

            const updatedName = data.name || settings.name

            const updatedUser = {
                ...storedUser,
                name: updatedName,
                email: data.email || settings.email
            }

            sessionStorage.setItem('user', JSON.stringify(updatedUser))

            onProfileUpdate?.(updatedName)

            showMessage('success', 'Profile updated successfully.')
        } catch (error) {
            showMessage('error', error.message)
        } finally {
            setSavingProfile(false)
        }
    }

    const handlePreferenceChange = (e) => {
        const { name, value, type, checked } = e.target

        setSettings(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }))
    }

    const handleSavePreferences = async (e) => {
        e.preventDefault()
        setSavingPreferences(true)
        setMessage(null)

        try {
            const data = await apiRequest('/settings/preferences', {
                method: 'PUT',
                body: JSON.stringify({
                    currency: settings.currency,
                    theme: settings.theme,
                    emailNotifications: settings.emailNotifications,
                    budgetAlerts: settings.budgetAlerts
                })
            })

            setSettings(prev => ({
                ...prev,
                ...data
            }))

            if (data.theme && data.theme !== theme) {
                onToggleTheme?.()
            }

            showMessage('success', 'Preferences saved successfully.')
        } catch (error) {
            showMessage('error', error.message)
        } finally {
            setSavingPreferences(false)
        }
    }

    const handlePasswordInput = (e) => {
        const { name, value } = e.target

        setPasswords(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleChangePassword = async (e) => {
        e.preventDefault()
        setMessage(null)

        if (passwords.newPassword.length < 8) {
            showMessage('error', 'New password must be at least 8 characters.')
            return
        }

        if (passwords.newPassword !== passwords.confirmPassword) {
            showMessage('error', 'New passwords do not match.')
            return
        }

        setSavingPassword(true)

        try {
            const data = await apiRequest('/settings/password', {
                method: 'PUT',
                body: JSON.stringify(passwords)
            })

            setPasswords({
                currentPassword: '',
                newPassword: '',
                confirmPassword: ''
            })

            showMessage('success', data.message || 'Password changed successfully.')
        } catch (error) {
            showMessage('error', error.message)
        } finally {
            setSavingPassword(false)
        }
    }

    if (loading) {
        return (
            <div className="settings-page">
                <div className="settings-section">
                    <p>Loading settings...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="settings-page">
            <div className="settings-header">
                <h2>Settings</h2>
                <p>Manage your profile, preferences and account security.</p>
            </div>

            {message && (
                <div className={`settings-message ${message.type}`}>
                    {message.text}
                </div>
            )}

            {/* Profile */}
            <section className="settings-section">
                <h3>Profile Information</h3>
                <p>Update your personal account information.</p>

                <form onSubmit={handleSaveProfile}>
                    <div className="settings-form-group">
                        <label htmlFor="settings-name">Full Name</label>
                        <input
                            id="settings-name"
                            name="name"
                            type="text"
                            value={settings.name}
                            onChange={handleProfileChange}
                            required
                        />
                    </div>

                    <div className="settings-form-group">
                        <label htmlFor="settings-email">Email Address</label>
                        <input
                            id="settings-email"
                            type="email"
                            value={settings.email}
                            readOnly
                        />
                    </div>

                    <button
                        className="settings-save-btn"
                        type="submit"
                        disabled={savingProfile}
                    >
                        {savingProfile ? 'Saving...' : 'Save Profile'}
                    </button>
                </form>
            </section>

            {/* Preferences */}
            <section className="settings-section">
                <h3>Preferences</h3>
                <p>Customize how SpendWise works for you.</p>

                <form onSubmit={handleSavePreferences}>
                    <div className="settings-form-group">
                        <label htmlFor="settings-currency">Currency</label>
                        <select
                            id="settings-currency"
                            name="currency"
                            value={settings.currency}
                            onChange={handlePreferenceChange}
                        >
                            <option value="INR">Indian Rupee (₹)</option>
                            <option value="USD">US Dollar ($)</option>
                            <option value="EUR">Euro (€)</option>
                            <option value="GBP">British Pound (£)</option>
                        </select>
                    </div>

                    <div className="settings-form-group">
                        <label htmlFor="settings-theme">Appearance</label>
                        <select
                            id="settings-theme"
                            name="theme"
                            value={settings.theme}
                            onChange={handlePreferenceChange}
                        >
                            <option value="light">Light Mode</option>
                            <option value="dark">Dark Mode</option>
                        </select>
                    </div>

                    <div className="settings-form-group">
                        <label>
                            <input
                                type="checkbox"
                                name="emailNotifications"
                                checked={settings.emailNotifications}
                                onChange={handlePreferenceChange}
                            />
                            Email Notifications
                        </label>
                    </div>

                    <div className="settings-form-group">
                        <label>
                            <input
                                type="checkbox"
                                name="budgetAlerts"
                                checked={settings.budgetAlerts}
                                onChange={handlePreferenceChange}
                            />
                            Budget Alerts
                        </label>
                    </div>

                    <button
                        className="settings-save-btn"
                        type="submit"
                        disabled={savingPreferences}
                    >
                        {savingPreferences ? 'Saving...' : 'Save Preferences'}
                    </button>
                </form>
            </section>

            {/* Security */}
            <section className="settings-section">
                <h3>Change Password</h3>
                <p>Keep your account secure with a strong password.</p>

                <form onSubmit={handleChangePassword}>
                    <div className="settings-form-group">
                        <label htmlFor="current-password">Current Password</label>
                        <input
                            id="current-password"
                            name="currentPassword"
                            type="password"
                            value={passwords.currentPassword}
                            onChange={handlePasswordInput}
                            required
                        />
                    </div>

                    <div className="settings-form-group">
                        <label htmlFor="new-password">New Password</label>
                        <input
                            id="new-password"
                            name="newPassword"
                            type="password"
                            minLength="8"
                            value={passwords.newPassword}
                            onChange={handlePasswordInput}
                            required
                        />
                    </div>

                    <div className="settings-form-group">
                        <label htmlFor="confirm-password">Confirm New Password</label>
                        <input
                            id="confirm-password"
                            name="confirmPassword"
                            type="password"
                            minLength="8"
                            value={passwords.confirmPassword}
                            onChange={handlePasswordInput}
                            required
                        />
                    </div>

                    <button
                        className="settings-save-btn"
                        type="submit"
                        disabled={savingPassword}
                    >
                        {savingPassword ? 'Updating...' : 'Change Password'}
                    </button>
                </form>
            </section>

            {/* Account */}
            <section className="settings-section">
                <h3>Account</h3>
                <p>Sign out of your SpendWise account.</p>

                <button
                    className="settings-logout-btn"
                    type="button"
                    onClick={() => {
                        if (window.confirm('Are you sure you want to logout?')) {
                            onLogout?.()
                        }
                    }}
                >
                    Logout
                </button>
            </section>
        </div>
    )
}

export default Settings
