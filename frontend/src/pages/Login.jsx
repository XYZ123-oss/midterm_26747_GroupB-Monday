import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { Zap, Mail, Lock, ArrowRight, Loader2 } from 'lucide-react'
import { GoogleLogin } from '@react-oauth/google'
import Button from '../components/Button'

const Login = ({ onLogin }) => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            const { data } = await api.post('/auth/login', { email, password })
            if (data.mfaRequired) {
                navigate('/verify-2fa', { state: { email: data.email } })
            } else {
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
                onLogin(user)
                navigate('/')
            }
        } catch (err) {
            setError('Invalid email or password')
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
                    <p className="text-muted">Enter your credentials to access your account</p>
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

                    <div className="form-group">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <label className="form-label">Password</label>
                            <Link to="/forgot-password" title="Forgot Password" style={{ fontSize: '0.75rem' }} className="link">Forgot password?</Link>
                        </div>
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={18} />
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <Button
                        loading={loading}
                        type="submit"
                        className="btn-primary mt-4"
                    >
                        Sign In <ArrowRight size={20} />
                    </Button>
                </form>

                <div className="divider">Or continue with</div>

                <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <GoogleLogin
                        onSuccess={async credentialResponse => {
                            setLoading(true)
                            setError('')
                            try {
                                const { data } = await api.post('/auth/google-login', {
                                    idToken: credentialResponse.credential
                                })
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
                                onLogin(user)
                                navigate('/')
                            } catch (err) {
                                console.error('Google Login Failed', err)
                                setError('Google authentication failed. Please try again.')
                            } finally {
                                setLoading(false)
                            }
                        }}
                        onError={() => {
                            console.log('Login Failed');
                            setError('Google login failed. Please try again.')
                        }}
                        theme="filled_black"
                        shape="pill"
                        width="100%"
                    />
                </div>

                <p className="text-center mt-8 text-muted" style={{ fontSize: '0.875rem' }}>
                    Don't have an account? <Link to="/signup" className="link">Create one</Link>
                </p>
            </div>
        </div>
    )
}

export default Login
