import React, { useState, useEffect, useCallback } from 'react'
import DataTable from '../components/DataTable'
import Button from '../components/Button'
import Modal from '../components/Modal'
import LocationSelector from '../components/LocationSelector'
import { UserPlus, Loader2, MapPin } from 'lucide-react'
import api from '../services/api'

const Users = () => {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [editingId, setEditingId] = useState(null)

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        role: 'USER',
        locationId: '',
        password: ''
    })

    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [searchQuery, setSearchQuery] = useState('')

    // Location state for the cascading selector
    const [locationData, setLocationData] = useState({
        province: null,
        district: null,
        sector: null,
        cell: null,
        village: null
    })

    const user = JSON.parse(localStorage.getItem('user'))
    const isElevated = user?.role === 'ADMIN' || user?.role === 'MANAGER'

    const fetchData = useCallback(async () => {
        setLoading(true)
        try {
            const res = await api.get(`/users?page=${page}&size=3&search=${searchQuery}`)
            if (res.data.content) {
                setUsers(res.data.content)
                setTotalPages(res.data.totalPages)
            } else {
                setUsers(res.data || [])
                setTotalPages(1)
            }
        } catch (err) {
            console.error('Failed to fetch data', err)
        } finally {
            setLoading(false)
        }
    }, [page, searchQuery])

    useEffect(() => {
        if (!isElevated) {
            setLoading(false)
            return
        }
        fetchData()
    }, [fetchData, isElevated])

    const handleEdit = async (u) => {
        setEditingId(u.id)
        setFormData({
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            role: u.role,
            locationId: u.location?.id || '',
            password: '' // Don't show password
        })

        // Load location hierarchy if user has a location
        if (u.location?.id) {
            try {
                const res = await api.get(`/locations/${u.location.id}/hierarchy`)
                const loc = res.data
                const hierarchy = buildLocationHierarchy(loc)
                setLocationData(hierarchy)
            } catch (err) {
                console.error('Failed to load location hierarchy', err)
                setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            }
        } else {
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
        }

        setIsModalOpen(true)
    }

    // Helper to build location hierarchy
    const buildLocationHierarchy = (location) => {
        const levels = { province: null, district: null, sector: null, cell: null, village: null }
        let current = location
        while (current) {
            const level = current.level?.toLowerCase()
            if (level && levels.hasOwnProperty(level)) {
                levels[level] = { id: current.id, name: current.name, level: current.level }
            }
            current = current.parent
        }
        return levels
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this user?')) return
        try {
            await api.delete(`/users/${id}`)
            fetchData()
        } catch (err) {
            console.error('Failed to delete user', err)
            alert('Failed to delete user.')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            // Get the deepest selected location
            const selectedLocation = locationData.village || locationData.cell || locationData.sector || locationData.district || locationData.province

            const payload = {
                firstName: formData.firstName,
                lastName: formData.lastName,
                email: formData.email,
                role: formData.role,
                locationId: selectedLocation ? selectedLocation.id : null
            }
            if (formData.password) payload.password = formData.password

            if (editingId) {
                await api.put(`/users/${editingId}`, payload)
            } else {
                await api.post('/users', payload)
            }

            setIsModalOpen(false)
            setEditingId(null)
            setFormData({ firstName: '', lastName: '', email: '', role: 'USER', locationId: '', password: '' })
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            fetchData()
        } catch (err) {
            console.error('Failed to save user', err)
            alert('Failed to save user.')
        } finally {
            setSubmitting(false)
        }
    }

    const columns = [
        { key: 'fullName', label: 'Full Name', render: (_, row) => `${row.firstName} ${row.lastName}` },
        { key: 'email', label: 'Email Address' },
        {
            key: 'role', label: 'Role', render: (val) => (
                <span className={`badge ${val === 'ADMIN' ? 'badge-primary' : 'badge-secondary'}`}>
                    {val}
                </span>
            )
        },
        {
            key: 'location', label: 'Location', render: (val) => {
                if (!val) return <span className="location-badge-empty">N/A</span>
                const parts = []
                let current = val
                while (current) {
                    parts.unshift(current.name)
                    current = current.parent
                }
                return (
                    <div className="location-badge" title={parts.join(' › ')}>
                        <MapPin size={12} />
                        <span>{parts.join(' › ')}</span>
                    </div>
                )
            }
        },
        {
            key: 'twoFactorEnabled', label: '2FA', render: (val) => (
                <span className={`text-xs font-bold ${val ? 'text-success' : 'text-text-muted'}`}>
                    {val ? 'ENABLED' : 'DISABLED'}
                </span>
            )
        },
        {
            key: 'actions', label: 'Actions', render: (_, row) => {
                // Color schemes
                const colorSchemes = {
                    info: { bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', hoverBg: 'rgba(59, 130, 246, 0.25)' },
                    danger: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', hoverBg: 'rgba(239, 68, 68, 0.25)' }
                }

                const ActionBtn = ({ label, onClick, scheme = 'info' }) => {
                    const colors = colorSchemes[scheme] || colorSchemes.info
                    return (
                        <button
                            onClick={onClick}
                            title={label}
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.35rem',
                                padding: '0.4rem 0.75rem',
                                fontSize: '0.75rem',
                                fontWeight: 600,
                                border: 'none',
                                borderRadius: '6px',
                                cursor: 'pointer',
                                background: colors.bg,
                                color: colors.color,
                                transition: 'all 0.2s ease',
                                whiteSpace: 'nowrap'
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.background = colors.hoverBg
                                e.target.style.transform = 'translateY(-1px)'
                                e.target.style.boxShadow = `0 4px 12px ${colors.bg}`
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.background = colors.bg
                                e.target.style.transform = 'translateY(0)'
                                e.target.style.boxShadow = 'none'
                            }}
                        >
                            {label}
                        </button>
                    )
                }

                return (
                    <div style={{ display: 'flex', gap: '0.4rem' }}>
                        <ActionBtn label="Edit" onClick={() => handleEdit(row)} scheme="info" />
                        <ActionBtn label="Delete" onClick={() => handleDelete(row.id)} scheme="danger" />
                    </div>
                )
            }
        }
    ]

    // Loading state is now handled by DataTable
    // if (loading) {
    //     return (
    //         <div className="flex items-center justify-center h-64">
    //             <Loader2 className="animate-spin text-primary" size={48} />
    //         </div>
    //     )
    // }

    if (!isElevated) {
        return (
            <div style={{ textAlign: 'center', marginTop: '5rem' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Access Denied</h2>
                <p style={{ color: 'var(--text-muted)' }}>You do not have permission to view this page.</p>
            </div>
        )
    }

    const actions = (
        <Button onClick={() => {
            setEditingId(null)
            setFormData({ firstName: '', lastName: '', email: '', role: 'USER', locationId: '', password: '' })
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            setIsModalOpen(true)
        }}>
            <UserPlus size={16} />
            Add User
        </Button>
    )

    const handleSearch = useCallback((query) => {
        setSearchQuery(query)
        setPage(0)
    }, [])

    return (
        <div className="page-container">
            <DataTable
                title="User Management"
                columns={columns}
                data={users}
                actions={actions}
                pagination={{
                    currentPage: page + 1,
                    totalPages: totalPages,
                    onPageChange: (p) => setPage(p - 1)
                }}
                loading={loading}
                onSearch={handleSearch}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? 'Edit User' : 'Add New User'}
            >
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="form-group">
                            <label>First Name</label>
                            <input
                                type="text"
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Last Name</label>
                            <input
                                type="text"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Role</label>
                        <select
                            value={formData.role}
                            onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                        >
                            <option value="USER">User</option>
                            <option value="MANAGER">Manager</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Location</label>
                        <LocationSelector
                            value={locationData}
                            onChange={(newData, selected) => {
                                setLocationData(newData)
                                if (selected) {
                                    setFormData(prev => ({ ...prev, locationId: selected.id }))
                                }
                            }}
                        />
                    </div>

                    <div className="form-group">
                        <label>{editingId ? 'New Password (leave blank to keep)' : 'Password'}</label>
                        <input
                            type="password"
                            value={formData.password}
                            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            required={!editingId}
                            minLength={6}
                        />
                    </div>

                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="animate-spin" size={16} /> : (editingId ? 'Update' : 'Create')}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default Users
