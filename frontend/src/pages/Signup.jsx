import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import api from '../services/api'
import { Zap, Mail, Lock, ArrowRight, User, Shield } from 'lucide-react'
import { GoogleLogin } from '@react-oauth/google'
import Button from '../components/Button'
import LocationSelector from '../components/LocationSelector'

const Signup = () => {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        role: 'USER',
        locationId: ''
    })
    const [locationData, setLocationData] = useState({
        province: null,
        district: null,
        sector: null,
        cell: null,
        village: null
    })
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        try {
            await api.post('/auth/register', formData)
            navigate('/login')
        } catch (err) {
            setError('Registration failed. Please try again.')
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
                    <p className="text-muted">Join the future of project management</p>
                </div>

                <form onSubmit={handleSubmit}>
                    {error && <div className="badge badge-error mb-8 w-full text-center py-3">{error}</div>}

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                        <div className="form-group">
                            <label className="form-label">First Name</label>
                            <input
                                required
                                style={{ paddingLeft: '1rem' }}
                                placeholder="John"
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                            />
                        </div>
                        <div className="form-group">
                            <label className="form-label">Last Name</label>
                            <input
                                required
                                style={{ paddingLeft: '1rem' }}
                                placeholder="Doe"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email Address</label>
                        <div className="input-wrapper">
                            <Mail className="input-icon" size={18} />
                            <input
                                required
                                type="email"
                                placeholder="name@company.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password</label>
                        <div className="input-wrapper">
                            <Lock className="input-icon" size={18} />
                            <input
                                required
                                type="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label className="form-label">Account Role</label>
                        <div className="input-wrapper">
                            <Shield className="input-icon" size={18} />
                            <select
                                required
                                value={formData.role}
                                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                            >
                                <option value="USER">Standard User</option>
                                <option value="MANAGER">Project Manager</option>
                                <option value="ADMIN">Administrator</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <LocationSelector
                            value={locationData}
                            onChange={(newData, selected) => {
                                setLocationData(newData)
                                if (selected) setFormData(prev => ({ ...prev, locationId: selected.id }))
                            }}
                            requiredLevel="PROVINCE"
                        />
                    </div>

                    <Button
                        loading={loading}
                        type="submit"
                        className="btn-primary mt-4"
                    >
                        Sign Up <ArrowRight size={20} />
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
                                window.location.href = '/' // Use window.location to force a full reload and trigger App's onLogin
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
                    Already have an account? <Link to="/login" className="link">Sign in</Link>
                </p>
            </div>
        </div>
    )
}

export default Signup
