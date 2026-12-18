
import { useState } from 'react'
import { registerUser } from '../services/api'

function Register({ onRegister, onLoginClick }) {
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.')
            return
        }

        setLoading(true)

        try {
            const response = await registerUser({ name, email, password })

            if (!response.token) {
                throw new Error('Registration response did not contain a token.')
            }

            onRegister(response)
        } catch (err) {
            setError(err.message || 'Unable to register. Please try again.')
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
                    <span className="visual-tag">START YOUR JOURNEY</span>
                    <h1>Build better habits. Secure your future.</h1>
                    <p>
                        A clearer picture of your money leads to
                        smarter decisions and a stronger financial future.
                    </p>

                    <div className="visual-card">
                        <div className="visual-card-top">
                            <span>Your next chapter</span>
                            <span>✦</span>
                        </div>
                        <div className="visual-balance">Start today.</div>
                        <div className="visual-card-caption">
                            Small steps make a big difference.
                        </div>
                        <div className="visual-bars">
                            <span /><span /><span /><span /><span /><span /><span />
                        </div>
                    </div>
                </div>

                <p className="visual-footer">Your finances, organized.</p>
            </section>

            <section className="auth-form-section">
                <div className="auth-form-wrapper">
                    <div className="mobile-brand">SpendWise<span>.</span></div>

                    <span className="form-eyebrow">GET STARTED</span>
                    <h2>Create your account</h2>
                    <p className="form-description">
                        Join SpendWise and take control of your finances.
                    </p>

                    <form onSubmit={handleSubmit}>
                        <label htmlFor="name">Full name</label>
                        <input
                            id="name"
                            type="text"
                            placeholder="Your name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <label htmlFor="register-email">Email address</label>
                        <input
                            id="register-email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <label htmlFor="register-password">Password</label>
                        <input
                            id="register-password"
                            type="password"
                            placeholder="At least 8 characters"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            minLength={8}
                            required
                        />

                        {error && <p className="auth-error">{error}</p>}

                        <button className="auth-submit" type="submit" disabled={loading}>
                            {loading ? 'Creating account...' : 'Create Account'}
                            <span>→</span>
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?
                        <button onClick={onLoginClick}>Sign in</button>
                    </p>
                </div>
            </section>
        </div>
    )
}

export default Register
