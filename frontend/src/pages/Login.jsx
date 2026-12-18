
import { useState } from 'react'
import { loginUser } from '../services/api'

function Login({ onLogin, onRegisterClick }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setLoading(true)

        try {
            const response = await loginUser({ email, password })

            if (!response.token) {
                throw new Error('Login response did not contain a token.')
            }

            onLogin(response)
        } catch (err) {
            setError(err.message || 'Unable to login. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <section className="auth-visual">
                <div className="auth-brand">
                    <span className="brand-symbol">S</span>
                    <span>SpendWise</span>
                </div>

                <div className="visual-content">
                    <span className="visual-tag">YOUR MONEY, YOUR CONTROL</span>
                    <h1>Make your money work smarter.</h1>
                    <p>
                        Track spending, manage budgets and build better
                        financial habits — all in one place.
                    </p>

                    <div className="visual-card">
                        <div className="visual-card-top">
                            <span>Financial overview</span>
                            <span>✦</span>
                        </div>
                        <div className="visual-balance">₹84,250</div>
                        <div className="visual-card-caption">Your financial journey starts here</div>
                        <div className="visual-bars">
                            <span /><span /><span /><span /><span /><span /><span />
                        </div>
                    </div>
                </div>

                <p className="visual-footer">Take control of your finances.</p>
            </section>

            <section className="auth-form-section">
                <div className="auth-form-wrapper">
                    <div className="mobile-brand">SpendWise<span>.</span></div>

                    <span className="form-eyebrow">WELCOME BACK</span>
                    <h2>Sign in to your account</h2>
                    <p className="form-description">
                        Enter your details to continue managing your money.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <label htmlFor="email">Email address</label>
                        <input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <div className="password-label">
                            <label htmlFor="password">Password</label>
                        </div>

                        <div className="password-input">
                            <input
                                id="password"
                                type={showPassword ? 'text' : 'password'}
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? 'Hide' : 'Show'}
                            </button>
                        </div>

                        {error && <p className="auth-error">{error}</p>}

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? 'Signing in...' : 'Sign In'}
                            <span>→</span>
                        </button>
                    </form>

                    <p className="auth-switch">
                        Don't have an account?
                        <button onClick={onRegisterClick}>Create account</button>
                    </p>
                </div>
            </section>
        </div>
    )
}

export default Login
