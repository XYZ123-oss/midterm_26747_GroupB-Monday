import React, { useState, useEffect } from 'react'
import { User, Mail, Lock, Shield, MapPin, Save, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import Button from '../components/Button'
import api from '../services/api'

const Settings = () => {
    const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('user')))
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState({ type: '', text: '' })

    const [profileData, setProfileData] = useState({
        firstName: user?.firstName || '',
        lastName: user?.lastName || '',
        email: user?.email || ''
    })

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    })

    useEffect(() => {
        const fetchUserData = async () => {
            if (!user?.id) return
            try {
                const res = await api.get(`/users/${user.id}`)
                const updatedUser = { ...user, ...res.data }
                localStorage.setItem('user', JSON.stringify(updatedUser))
                setUser(updatedUser)
                setProfileData({
                    firstName: updatedUser.firstName,
                    lastName: updatedUser.lastName,
                    email: updatedUser.email
                })
            } catch (err) {
                console.error('Failed to fetch user data', err)
            }
        }
        if (user?.id) fetchUserData()
    }, [])

    const handleProfileUpdate = async (e) => {
        e.preventDefault()
        setLoading(true)
        setMessage({ type: '', text: '' })
        try {
            const res = await api.put(`/users/${user.id}`, profileData)
            const updatedUser = { ...user, ...res.data }
            localStorage.setItem('user', JSON.stringify(updatedUser))
            setUser(updatedUser)
            setMessage({ type: 'success', text: 'Profile updated successfully!' })
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to update profile.' })
        } finally {
            setLoading(false)
        }
    }

    const handlePasswordUpdate = async (e) => {
        e.preventDefault()
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'Passwords do not match.' })
            return
        }
        setLoading(true)
        setMessage({ type: '', text: '' })
        try {
            await api.put(`/users/${user.id}`, {
                password: passwordData.newPassword
            })
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' })
            setMessage({ type: 'success', text: 'Password changed successfully!' })
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to change password.' })
        } finally {
            setLoading(false)
        }
    }

    const toggle2FA = async () => {
        try {
            const res = await api.put(`/users/${user.id}`, { twoFactorEnabled: !user.twoFactorEnabled })
            const updatedUser = { ...user, twoFactorEnabled: res.data.twoFactorEnabled }
            localStorage.setItem('user', JSON.stringify(updatedUser))
            setUser(updatedUser)
            setMessage({ type: 'success', text: `2FA ${updatedUser.twoFactorEnabled ? 'enabled' : 'disabled'} successfully!` })
        } catch (err) {
            setMessage({ type: 'error', text: 'Failed to toggle 2FA.' })
        }
    }

    const buildLocationPath = (location) => {
        if (!location) return 'N/A'
        const parts = []
        let current = location
        while (current) {
            parts.unshift(current.name)
            current = current.parent
        }
        return parts.join(' › ')
    }

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2.5rem' }}>
                <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.03em' }}>Settings</h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                    Manage your account preferences and security settings.
                </p>
            </div>

            {message.text && (
                <div className={`badge ${message.type === 'success' ? 'badge-success' : 'badge-error'}`}
                    style={{ width: '100%', padding: '1rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.9rem' }}>
                    {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
                    {message.text}
                </div>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
                {/* Profile Settings */}
                <div className="stat-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <User size={20} className="text-primary" />
                        Profile Information
                    </h3>
                    <form onSubmit={handleProfileUpdate} className="form-grid">
                        <div className="form-group">
                            <label className="form-label">First Name</label>
                            <div className="input-wrapper">
                                <User className="input-icon" size={18} />
                                <input
                                    required
                                    type="text"
                                    value={profileData.firstName}
                                    onChange={e => setProfileData({ ...profileData, firstName: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Last Name</label>
                            <div className="input-wrapper">
                                <User className="input-icon" size={18} />
                                <input
                                    required
                                    type="text"
                                    value={profileData.lastName}
                                    onChange={e => setProfileData({ ...profileData, lastName: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group form-full">
                            <label className="form-label">Email Address</label>
                            <div className="input-wrapper">
                                <Mail className="input-icon" size={18} />
                                <input
                                    required
                                    type="email"
                                    value={profileData.email}
                                    onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-full mt-4">
                            <Button type="submit" loading={loading} icon={Save}>
                                Save Changes
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Security Settings */}
                <div className="stat-card" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Lock size={20} className="text-warning" />
                        Security & Password
                    </h3>

                    <div style={{
                        padding: '1.5rem',
                        background: 'rgba(255,255,255,0.02)',
                        borderRadius: '20px',
                        border: '1px solid var(--border)',
                        marginBottom: '2rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                            <Shield size={24} className={user?.twoFactorEnabled ? 'text-success' : 'text-muted'} />
                            <div>
                                <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Two-Factor Authentication</p>
                                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Secure your account with 2FA</p>
                            </div>
                        </div>
                        <button
                            onClick={toggle2FA}
                            style={{
                                padding: '0.5rem 1rem',
                                borderRadius: '10px',
                                border: 'none',
                                background: user?.twoFactorEnabled ? 'var(--success)' : 'var(--surface-light)',
                                color: 'white',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                cursor: 'pointer'
                            }}
                        >
                            {user?.twoFactorEnabled ? 'Enabled' : 'Disabled'}
                        </button>
                    </div>

                    <form onSubmit={handlePasswordUpdate} className="form-grid">
                        <div className="form-group form-full">
                            <label className="form-label">New Password</label>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={18} />
                                <input
                                    required
                                    type="password"
                                    placeholder="••••••••"
                                    value={passwordData.newPassword}
                                    onChange={e => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-group form-full">
                            <label className="form-label">Confirm New Password</label>
                            <div className="input-wrapper">
                                <Lock className="input-icon" size={18} />
                                <input
                                    required
                                    type="password"
                                    placeholder="••••••••"
                                    value={passwordData.confirmPassword}
                                    onChange={e => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                />
                            </div>
                        </div>
                        <div className="form-full mt-4">
                            <Button type="submit" loading={loading} variant="secondary" icon={Shield}>
                                Update Password
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Account Details */}
                <div className="stat-card form-full" style={{ padding: '2rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                        <Shield size={20} className="text-secondary" />
                        Account Details
                    </h3>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid var(--border)' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <Shield size={14} /> Role
                            </p>
                            <p style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--primary)' }}>{user?.role}</p>
                        </div>
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid var(--border)', gridColumn: 'span 2' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <MapPin size={14} /> Location
                            </p>
                            <p style={{ fontSize: '1.1rem', fontWeight: 700, lineHeight: '1.6', wordBreak: 'break-word' }}>
                                {buildLocationPath(user?.location)}
                            </p>
                        </div>
                        <div style={{ padding: '1.5rem', background: 'rgba(255,255,255,0.02)', borderRadius: '20px', border: '1px solid var(--border)' }}>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                <User size={14} /> Member Since
                            </p>
                            <p style={{ fontSize: '1.1rem', fontWeight: 700 }}>{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings
