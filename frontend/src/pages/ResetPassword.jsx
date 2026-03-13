import React, { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import api from '../services/api'
import { Lock, ArrowRight, CheckCircle2, Loader2, Zap, ShieldCheck } from 'lucide-react'
import Button from '../components/Button'

const ResetPassword = () => {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match')
            return
        }
        if (newPassword.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        setLoading(true)
        setError('')
        try {
            await api.post('/auth/reset-password', { token, newPassword })
            setSuccess(true)
            setTimeout(() => navigate('/login'), 3000)
        } catch (err) {
            setError('Invalid or expired reset token')
        } finally {
            setLoading(false)
        }
    }

    if (!token) {
        return (
            <div className="auth-page">
                <div className="auth-card text-center">
                    <h2 className="mb-4">Invalid Link</h2>
                    <p className="text-muted mb-8">This password reset link is invalid or has expired.</p>
                    <Link to="/forgot-password">
                        <Button className="btn-primary">Request New Link</Button>
                    </Link>
                </div>
            </div>
        )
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
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '1rem' }}>Password Reset!</h2>
                    <p className="text-muted mb-8">Your password has been updated successfully. Redirecting to login...</p>
                    <Link to="/login" style={{ textDecoration: 'none' }}>
                        <Button className="btn-primary">Go to Login Now</Button>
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
                    <h1 className="logo-text mb-2">Reset Password</h1>
                    <p className="text-muted">Enter your new password below.</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="badge badge-error mb-8 w-full text-center py-3">{error}</div>}

                    <div className="form-group">
                        <label className="form-label">New Password</label>
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={18} />
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Confirm New Password</label>
                        <div className="input-wrapper">
                            <ShieldCheck className="input-icon" size={18} />
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <Button
                        loading={loading}
                        type="submit"
                        className="btn-primary mt-4"
                    >
                        Update Password <ArrowRight size={20} />
                    </Button>
                </form>
            </div>
        </div>
    )
}

export default ResetPassword
