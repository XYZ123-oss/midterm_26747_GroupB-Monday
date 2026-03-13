import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { Mail, ArrowRight, CheckCircle2, Loader2, Zap } from 'lucide-react'
import Button from '../components/Button'

const ForgotPassword = () => {
    const [email, setEmail] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await api.post('/auth/forgot-password', { email })
            setSuccess(true)
        } catch (err) {
            setError('User with this email not found')
        } finally {
            setLoading(false)
        }
    }

    if (success) {
        return (
            <div className="auth-page">
                <div className="auth-card text-center">
                    <div style={{
                        width: '80px',
                        height: '80px',
                        background: 'rgba(16, 185, 129, 0.1)',
                        color: 'var(--success)',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 2rem'
                    }}>
                        <CheckCircle2 size={40} />
                    </div>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Check your email</h2>
                    <p className="text-muted mb-8">We've sent a password reset link to <strong>{email}</strong></p>
                    <Link to="/login" style={{ textDecoration: 'none' }}>
                        <Button className="btn-primary">Back to Login</Button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="text-center mb-8">
                    <div className="mb-2">
                        <Zap className="logo-accent" size={40} fill="currentColor" />
                    </div>
                    <h1 className="logo-text mb-2">Project<span className="logo-accent">X</span></h1>
                    <p className="text-muted">No worries, we'll send you reset instructions.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="badge badge-error mb-8 w-full text-center py-3">{error}</div>}

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={18} />
                            <input
                                required
                                type="email"
                                placeholder="name@company.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <Button
                        loading={loading}
                        type="submit"
                        className="btn-primary mt-4"
                    >
                        Reset Password <ArrowRight size={20} />
                    </Button>
                </form>

                <p className="text-center mt-8 text-muted" style={{ fontSize: '0.875rem' }}>
                    Remember your password? <Link to="/login" className="link">Sign in</Link>
                </p>
            </div>
        </div>
    )
}

export default ForgotPassword
