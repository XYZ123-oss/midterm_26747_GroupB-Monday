import React, { useState, useEffect, useCallback } from 'react'
import DataTable from '../components/DataTable'
import Button from '../components/Button'
import Modal from '../components/Modal'
import LocationSelector from '../components/LocationSelector'
import { Plus, Building2, Loader2, Globe, MapPin, Briefcase } from 'lucide-react'
import api from '../services/api'

const Companies = () => {
    const [companies, setCompanies] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        name: '',
        industry: '',
        locationId: '',
        active: true
    })

    // Pagination state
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

    const [editingId, setEditingId] = useState(null)

    const user = JSON.parse(localStorage.getItem('user'))
    const isElevated = user?.role === 'ADMIN' || user?.role === 'MANAGER'

    const fetchData = useCallback(async () => {
        setLoading(true)
        if (!user?.id) {
            setLoading(false)
            return
        }

        try {
            const res = await api.get(`/companies?page=${page}&size=3&search=${searchQuery}`)
            if (res.data.content) {
                setCompanies(res.data.content)
                setTotalPages(res.data.totalPages)
            } else {
                setCompanies(res.data || [])
                setTotalPages(1)
            }
        } catch (err) {
            console.error('Failed to fetch data', err)
        } finally {
            setLoading(false)
        }
    }, [page, searchQuery, user?.id])

    useEffect(() => {
        if (!isElevated) {
            setLoading(false)
            return
        }
        fetchData()
    }, [fetchData, isElevated])

    const handleEdit = async (company) => {
        setEditingId(company.companyId || company.id)
        setFormData({
            name: company.name,
            industry: company.industry,
            locationId: company.location?.id || '',
            active: company.status === 'ACTIVE' || company.active === true
        })

        // Load location hierarchy if company has a location
        if (company.location?.id) {
            try {
                const res = await api.get(`/locations/${company.location.id}/hierarchy`)
                const loc = res.data
                // Build hierarchy from the location chain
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

    // Helper to build location hierarchy from a location with parent chain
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
        if (!window.confirm('Are you sure you want to delete this company?')) return
        try {
            await api.delete(`/companies/${id}`)
            fetchData()
        } catch (err) {
            console.error('Failed to delete company', err)
            alert('Failed to delete company.')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            // Get the deepest selected location
            const selectedLocation = locationData.village || locationData.cell || locationData.sector || locationData.district || locationData.province

            const payload = {
                name: formData.name,
                industry: formData.industry,
                location: selectedLocation ? { id: selectedLocation.id } : null,
                status: formData.active ? 'ACTIVE' : 'INACTIVE'
            }

            if (editingId) {
                await api.put(`/companies/${editingId}`, payload)
            } else {
                await api.post('/companies', payload)
            }

            setIsModalOpen(false)
            setEditingId(null)
            setFormData({ name: '', industry: '', locationId: '', active: true })
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            fetchData()
        } catch (err) {
            console.error('Failed to save company', err)
            alert('Failed to save company. Please check if the location is selected.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleLocationChange = (newLocationData, selectedLocation) => {
        setLocationData(newLocationData)
        if (selectedLocation) {
            setFormData(prev => ({ ...prev, locationId: selectedLocation.id }))
        }
    }

    const columns = [
        {
            key: 'name', label: 'Company Name', render: (val) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '8px',
                        background: 'rgba(99, 102, 241, 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--primary)'
                    }}>
                        <Building2 size={16} />
                    </div>
                    <span style={{ fontWeight: 600 }}>{val}</span>
                </div>
            )
        },
        { key: 'industry', label: 'Industry' },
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
            key: 'active', label: 'Status', render: (val, row) => {
                const isActive = val === true || row.status === 'ACTIVE'
                return (
                    <span className={`badge ${isActive ? 'badge-success' : 'badge-error'}`}>
                        {isActive ? 'Active' : 'Inactive'}
                    </span>
                )
            }
        },
        {
            key: 'actions', label: 'Actions', render: (_, row) => {
                // Color schemes
                const colorSchemes = {
                    purple: { bg: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', hoverBg: 'rgba(168, 85, 247, 0.25)' },
                    danger: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', hoverBg: 'rgba(239, 68, 68, 0.25)' }
                }

                const ActionBtn = ({ label, onClick, scheme = 'purple' }) => {
                    const colors = colorSchemes[scheme] || colorSchemes.purple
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
                        <ActionBtn label="Edit" onClick={() => handleEdit(row)} scheme="purple" />
                        <ActionBtn label="Delete" onClick={() => handleDelete(row.companyId || row.id)} scheme="danger" />
                    </div>
                )
            }
        }
    ]

    // Loading state is now handled by DataTable
    // if (loading) {
    //     return (
    //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
    //             <Loader2 className="animate-spin text-primary" size={48} />
    //         </div>
    //     )
    // }

    if (!isElevated) {
        return <div style={{ padding: '2rem', textAlign: 'center' }}>Access Denied</div>
    }

    const actions = (
        <Button onClick={() => {
            setEditingId(null)
            setFormData({ name: '', industry: '', locationId: '', active: true })
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            setIsModalOpen(true)
        }}>
            <Plus size={16} />
            Add Company
        </Button>
    )

    const handleSearch = useCallback((query) => {
        setSearchQuery(query)
        setPage(0)
    }, [])

    return (
        <div className="page-container">
            <DataTable
                columns={columns}
                data={companies}
                title="Companies"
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
                title={editingId ? 'Edit Company' : 'Add Company'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Company Name</label>
                        <div className="input-with-icon">
                            <Building2 size={18} />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="e.g. Acme Corp"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Industry</label>
                        <div className="input-with-icon">
                            <Briefcase size={18} />
                            <input
                                type="text"
                                value={formData.industry}
                                onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                                required
                                placeholder="e.g. Technology"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Location</label>
                        <LocationSelector
                            value={locationData}
                            onChange={handleLocationChange}
                        />
                    </div>

                    <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem' }}>
                        <input
                            type="checkbox"
                            checked={formData.active}
                            onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                            id="activeCheck"
                        />
                        <label htmlFor="activeCheck" style={{ marginBottom: 0, cursor: 'pointer' }}>Active Status</label>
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

export default Companies
