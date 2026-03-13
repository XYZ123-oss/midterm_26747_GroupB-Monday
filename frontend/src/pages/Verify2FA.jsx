import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import api from '../services/api'
import { ShieldCheck, ArrowRight, Zap } from 'lucide-react'
import Button from '../components/Button'

const Verify2FA = ({ onVerified }) => {
    const [code, setCode] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()
    const { state } = useLocation()
    const email = state?.email

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const { data } = await api.post('/auth/verify-2fa', { email, code })
            localStorage.setItem('token', data.token)
            const user = {
                id: data.id,
                firstName: data.firstName,
                lastName: data.lastName,
                role: data.role,
                email: data.email,
                twoFactorEnabled: data.twoFactorEnabled
            }
            localStorage.setItem('user', JSON.stringify(user))
            onVerified(user)
            navigate('/')
        } catch (err) {
            setError('Invalid or expired verification code')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="text-center mb-8">
                    <div className="mb-2">
                        <Zap className="logo-accent" size={40} fill="currentColor" />
                    </div>
                    <h1 className="logo-text mb-2">Project<span className="logo-accent">X</span></h1>
                    <p className="text-muted">Enter the 6-digit code sent to <strong>{email}</strong></p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="badge badge-error mb-8 w-full text-center py-3">{error}</div>}

                    <div className="form-group">
                        <input
                            required
                            type="text"
                            maxLength="6"
                            style={{
                                textAlign: 'center',
                                fontSize: '2rem',
                                letterSpacing: '0.5em',
                                fontWeight: 800,
                                padding: '1.5rem',
                                paddingLeft: '1.5rem' // Override the 3rem padding from global input style
                            }}
                            placeholder="000000"
                            value={code}
                            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                        />
                    </div>

                    <Button
                        loading={loading}
                        disabled={code.length < 6}
                        type="submit"
                        className="btn-primary mt-4"
                    >
                        Verify Code <ArrowRight size={20} />
                    </Button>
                </form>

                <p className="text-center mt-8 text-muted" style={{ fontSize: '0.875rem' }}>
                    Didn't receive the code? <button className="link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>Resend</button>
                </p>
            </div>
        </div>
    )
}

export default Verify2FA
