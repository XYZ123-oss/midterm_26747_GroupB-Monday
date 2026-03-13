import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import DataTable from '../components/DataTable'
import Button from '../components/Button'
import Modal from '../components/Modal'
import LocationSelector from '../components/LocationSelector'
import { Plus, Loader2, Calendar, Briefcase, UserPlus, Check, X, ClipboardList, Users, Trash2, CheckSquare, Clock, Edit2, MapPin } from 'lucide-react'
import api from '../services/api'

const Projects = () => {
    const [projects, setProjects] = useState([])
    const [companies, setCompanies] = useState([])
    const [users, setUsers] = useState([])
    const [joinRequests, setJoinRequests] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isRequestsModalOpen, setIsRequestsModalOpen] = useState(false)
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [view, setView] = useState('all') // 'all' or 'my'
    const today = new Date().toISOString().split('T')[0]
    const user = JSON.parse(localStorage.getItem('user'))
    const navigate = useNavigate()

    const [editingId, setEditingId] = useState(null)
    const [selectedProject, setSelectedProject] = useState(null)
    const [projectMembers, setProjectMembers] = useState([])
    const [selectedUserId, setSelectedUserId] = useState('')

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        startDate: today,
        endDate: '',
        companyId: '',
        projectStatus: 'ACTIVE',
        locationId: null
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

    const fetchData = useCallback(async () => {
        if (!user?.id) {
            console.warn('User ID missing, skipping personalized fetch')
            setLoading(false)
            return
        }
        setLoading(true)
        try {
            const isElevated = user.role === 'ADMIN' || user.role === 'MANAGER'
            let projectsEndpoint = '/projects'
            if (view === 'my') {
                projectsEndpoint = `/projects/my-created?managerId=${user.id}`
            } else if (user.role === 'USER') {
                projectsEndpoint = `/projects/my-projects?userId=${user.id}`
            }

            // Append pagination params
            const separator = projectsEndpoint.includes('?') ? '&' : '?'
            projectsEndpoint += `${separator}page=${page}&size=3&search=${searchQuery}`

            const requests = [api.get(projectsEndpoint)]
            if (isElevated) {
                requests.push(api.get('/companies'))
                requests.push(api.get('/users'))
            }

            const results = await Promise.all(requests)

            if (results[0].data.content) {
                setProjects(results[0].data.content)
                setTotalPages(results[0].data.totalPages)
            } else {
                setProjects(results[0].data || [])
                setTotalPages(1)
            }

            if (isElevated) {
                setCompanies(results[1].data.content || results[1].data || [])
                setUsers(results[2].data.content || results[2].data || [])

                if (user?.role === 'MANAGER') {
                    const requestsRes = await api.get(`/projects/requests?managerId=${user.id}`)
                    setJoinRequests(requestsRes.data || [])
                }
            }
        } catch (err) {
            console.error('Failed to fetch data', err)
        } finally {
            setLoading(false)
        }
    }, [page, view, user?.id, user?.role, searchQuery])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleEdit = async (project) => {
        setEditingId(project.id)
        setFormData({
            name: project.name,
            description: project.description,
            startDate: project.startDate,
            endDate: project.endDate || '',
            companyId: project.company?.companyId || project.company?.id || '',
            projectStatus: project.projectStatus,
            locationId: project.location?.id || null
        })

        // Load location hierarchy if project has a location
        if (project.location?.id) {
            try {
                const res = await api.get(`/locations/${project.location.id}/hierarchy`)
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
        if (!window.confirm('Are you sure you want to delete this project?')) return
        try {
            await api.delete(`/projects/${id}`)
            fetchData()
        } catch (err) {
            console.error('Failed to delete project', err)
            alert('Failed to delete project.')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            // Get the deepest selected location (village > cell > sector > district > province)
            const selectedLocation = locationData.village || locationData.cell || locationData.sector || locationData.district || locationData.province

            const payload = {
                ...formData,
                company: { companyId: parseInt(formData.companyId) },
                manager: { id: user.id },
                location: selectedLocation ? { id: selectedLocation.id } : null
            }

            if (editingId) {
                await api.put(`/projects/${editingId}`, payload)
            } else {
                await api.post('/projects', payload)
            }

            setIsModalOpen(false)
            setEditingId(null)
            setFormData({ name: '', description: '', startDate: today, endDate: '', companyId: '', projectStatus: 'ACTIVE', locationId: null })
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            fetchData()
        } catch (err) {
            console.error('Failed to save project', err)
            alert('Failed to save project. Please check if all fields are correct.')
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

    const handleCompanyChange = async (e) => {
        const companyId = e.target.value
        setFormData({ ...formData, companyId })

        if (companyId) {
            try {
                // Fetch company with location
                const res = await api.get(`/companies/${companyId}/location`)
                const company = res.data

                if (company.location) {
                    // Fetch full hierarchy for the location
                    const locRes = await api.get(`/locations/${company.location.id}/hierarchy`)
                    const hierarchy = buildLocationHierarchy(locRes.data)
                    setLocationData(hierarchy)
                    setFormData(prev => ({ ...prev, locationId: company.location.id }))
                } else {
                    // Reset location if company has no location
                    setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
                    setFormData(prev => ({ ...prev, locationId: null }))
                }
            } catch (err) {
                console.error('Failed to fetch company location', err)
            }
        } else {
            // Reset location if no company selected
            setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
            setFormData(prev => ({ ...prev, locationId: null }))
        }
    }

    const handleJoinRequest = async (projectId) => {
        try {
            await api.post(`/projects/${projectId}/join`)
            alert('Join request sent successfully!')
        } catch (err) {
            console.error('Failed to send join request', err)
            alert('Failed to send join request.')
        }
    }

    const handleApproveRequest = async (requestId) => {
        try {
            await api.put(`/projects/requests/${requestId}/approve`)
            fetchData()
        } catch (err) {
            console.error('Failed to approve request', err)
        }
    }

    const handleRejectRequest = async (requestId) => {
        try {
            await api.put(`/projects/requests/${requestId}/reject`)
            fetchData()
        } catch (err) {
            console.error('Failed to reject request', err)
        }
    }

    const handleOpenAssignModal = async (project) => {
        setSelectedProject(project)
        setSelectedUserId('')
        try {
            const res = await api.get(`/projects/${project.id}/members`)
            setProjectMembers(res.data || [])
        } catch (err) {
            console.error('Failed to fetch project members', err)
            setProjectMembers([])
        }
        setIsAssignModalOpen(true)
    }

    const handleAssignUser = async () => {
        if (!selectedUserId || !selectedProject) return
        try {
            await api.post(`/projects/${selectedProject.id}/assign/${selectedUserId}`)
            const res = await api.get(`/projects/${selectedProject.id}/members`)
            setProjectMembers(res.data || [])
            setSelectedUserId('')
        } catch (err) {
            console.error('Failed to assign user', err)
            alert('Failed to assign user to project.')
        }
    }

    const handleRemoveMember = async (userId) => {
        if (!selectedProject) return
        if (!window.confirm('Are you sure you want to remove this member from the project?')) return
        try {
            await api.delete(`/projects/${selectedProject.id}/members/${userId}`)
            const res = await api.get(`/projects/${selectedProject.id}/members`)
            setProjectMembers(res.data || [])
        } catch (err) {
            console.error('Failed to remove member', err)
            alert('Failed to remove member from project.')
        }
    }

    const columns = [
        {
            key: 'name', label: 'Project Name', render: (val) => (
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
                        <Briefcase size={16} />
                    </div>
                    <span style={{ fontWeight: 600 }}>{val}</span>
                </div>
            )
        },
        { key: 'company', label: 'Company', render: (val) => val?.name || 'N/A' },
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
        { key: 'startDate', label: 'Start Date', render: (val) => new Date(val).toLocaleDateString() },
        {
            key: 'projectStatus', label: 'Status', render: (val) => {
                const statusColors = {
                    ACTIVE: 'success',
                    COMPLETED: 'info',
                    ON_HOLD: 'warning',
                    CANCELLED: 'error'
                }
                return (
                    <span className={`badge badge-${statusColors[val] || 'default'}`}>
                        {val}
                    </span>
                )
            }
        },
        {
            key: 'actions', label: 'Actions', render: (_, row) => {
                // Color schemes
                const colorSchemes = {
                    purple: { bg: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', hoverBg: 'rgba(168, 85, 247, 0.25)' },
                    blue: { bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', hoverBg: 'rgba(59, 130, 246, 0.25)' },
                    green: { bg: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', hoverBg: 'rgba(34, 197, 94, 0.25)' },
                    danger: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', hoverBg: 'rgba(239, 68, 68, 0.25)' }
                }

                const ActionBtn = ({ label, onClick, scheme = 'purple', icon: Icon }) => {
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
                            {Icon && <Icon size={14} />}
                            {label}
                        </button>
                    )
                }

                if (user.role === 'USER') {
                    // Check if user is already a member
                    const isMember = row.members?.some(m => m.id === user.id)
                    // Check if user has a pending request
                    const hasPendingRequest = joinRequests.some(req => req.project.id === row.id && req.user.id === user.id && req.status === 'PENDING')

                    if (isMember) {
                        return <span className="badge badge-success">Member</span>
                    }
                    if (hasPendingRequest) {
                        return <span className="badge badge-warning">Request Pending</span>
                    }
                    return <ActionBtn label="Join" onClick={() => handleJoinRequest(row.id)} scheme="blue" icon={UserPlus} />
                }

                return (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        <ActionBtn label="Edit" onClick={() => handleEdit(row)} scheme="purple" icon={Edit2} />
                        <ActionBtn label="Members" onClick={() => handleOpenAssignModal(row)} scheme="blue" icon={Users} />
                        <ActionBtn label="Delete" onClick={() => handleDelete(row.id)} scheme="danger" icon={Trash2} />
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

    const actions = (
        <div style={{ display: 'flex', gap: '1rem' }}>
            {user.role === 'MANAGER' && (
                <Button variant="secondary" onClick={() => setIsRequestsModalOpen(true)}>
                    <ClipboardList size={16} />
                    Join Requests
                    {joinRequests.length > 0 && (
                        <span style={{
                            marginLeft: '0.5rem',
                            background: 'var(--primary)',
                            color: 'white',
                            padding: '0.1rem 0.4rem',
                            borderRadius: '10px',
                            fontSize: '0.7rem'
                        }}>
                            {joinRequests.length}
                        </span>
                    )}
                </Button>
            )}
            {(user.role === 'ADMIN' || user.role === 'MANAGER') && (
                <Button onClick={() => {
                    setEditingId(null)
                    setFormData({ name: '', description: '', startDate: today, endDate: '', companyId: '', projectStatus: 'ACTIVE', locationId: null })
                    setLocationData({ province: null, district: null, sector: null, cell: null, village: null })
                    setIsModalOpen(true)
                }}>
                    <Plus size={16} />
                    New Project
                </Button>
            )}
        </div>
    )

    const handleSearch = useCallback((query) => {
        setSearchQuery(query)
        setPage(0)
    }, [])

    return (
        <div className="page-container">
            <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
                <Button
                    variant={view === 'all' ? 'primary' : 'secondary'}
                    onClick={() => {
                        setView('all')
                        setPage(0)
                    }}
                >
                    All Projects
                </Button>
                {user.role === 'MANAGER' && (
                    <Button
                        variant={view === 'my' ? 'primary' : 'secondary'}
                        onClick={() => {
                            setView('my')
                            setPage(0)
                        }}
                    >
                        My Managed Projects
                    </Button>
                )}
                {user.role === 'USER' && (
                    <Button
                        variant={view === 'my' ? 'primary' : 'secondary'}
                        onClick={() => {
                            setView('my')
                            setPage(0)
                        }}
                    >
                        My Projects
                    </Button>
                )}
            </div>

            <DataTable
                columns={columns}
                data={projects}
                title={view === 'all' ? 'All Projects' : view === 'my' ? 'My Projects' : 'Projects'}
                actions={actions}
                pagination={{
                    currentPage: page + 1,
                    totalPages: totalPages,
                    onPageChange: (p) => setPage(p - 1)
                }}
                loading={loading}
                onSearch={handleSearch}
            />

            {/* Create/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? 'Edit Project' : 'New Project'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Project Name</label>
                        <div className="input-with-icon">
                            <Briefcase size={18} />
                            <input
                                type="text"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                required
                                placeholder="e.g. Website Redesign"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            placeholder="Project details..."
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Start Date</label>
                            <div className="input-with-icon">
                                <Calendar size={18} />
                                <input
                                    type="date"
                                    value={formData.startDate}
                                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                                    required
                                    max={formData.endDate || undefined}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>End Date</label>
                            <div className="input-with-icon">
                                <Calendar size={18} />
                                <input
                                    type="date"
                                    value={formData.endDate}
                                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                                    min={formData.startDate}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Company</label>
                        <div className="input-with-icon">
                            <Briefcase size={18} />
                            <select
                                value={formData.companyId}
                                onChange={handleCompanyChange}
                                required
                            >
                                <option value="">Select Company</option>
                                {companies.map(c => (
                                    <option key={c.companyId || c.id} value={c.companyId || c.id}>
                                        {c.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Location</label>
                        <LocationSelector
                            value={locationData}
                            onChange={handleLocationChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Status</label>
                        <select
                            value={formData.projectStatus}
                            onChange={(e) => setFormData({ ...formData, projectStatus: e.target.value })}
                        >
                            <option value="ACTIVE">Active</option>
                            <option value="COMPLETED">Completed</option>
                            <option value="ON_HOLD">On Hold</option>
                            <option value="CANCELLED">Cancelled</option>
                        </select>
                    </div>

                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="animate-spin" size={16} /> : (editingId ? 'Update' : 'Create')}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Join Requests Modal */}
            <Modal
                isOpen={isRequestsModalOpen}
                onClose={() => setIsRequestsModalOpen(false)}
                title="Join Requests"
            >
                {joinRequests.length === 0 ? (
                    <p style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>No pending requests.</p>
                ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {joinRequests.map(req => (
                            <div key={req.id} style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '1rem',
                                background: 'var(--bg-secondary)',
                                borderRadius: '8px',
                                border: '1px solid var(--border-color)'
                            }}>
                                <div>
                                    <div style={{ fontWeight: 600 }}>{req.user.firstName} {req.user.lastName}</div>
                                    <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                                        wants to join <strong>{req.project.name}</strong>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                    <Button size="sm" onClick={() => handleApproveRequest(req.id)}>
                                        <Check size={14} /> Approve
                                    </Button>
                                    <Button size="sm" variant="danger" onClick={() => handleRejectRequest(req.id)}>
                                        <X size={14} /> Reject
                                    </Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </Modal>

            {/* Assign Member Modal */}
            <Modal
                isOpen={isAssignModalOpen}
                onClose={() => setIsAssignModalOpen(false)}
                title={`Manage Members - ${selectedProject?.name}`}
            >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <select
                            style={{ flex: 1 }}
                            value={selectedUserId}
                            onChange={(e) => setSelectedUserId(e.target.value)}
                        >
                            <option value="">Select User to Add</option>
                            {users.map(u => (
                                <option key={u.id} value={u.id}>
                                    {u.firstName} {u.lastName} ({u.email})
                                </option>
                            ))}
                        </select>
                        <Button onClick={handleAssignUser} disabled={!selectedUserId}>
                            <UserPlus size={16} /> Add
                        </Button>
                    </div>

                    <div>
                        <h4 style={{ marginBottom: '0.5rem' }}>Current Members</h4>
                        {projectMembers.length === 0 ? (
                            <p style={{ color: 'var(--text-secondary)' }}>No members assigned yet.</p>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                {projectMembers.map(member => (
                                    <div key={member.id} style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '0.75rem',
                                        background: 'var(--bg-secondary)',
                                        borderRadius: '6px'
                                    }}>
                                        <span>{member.firstName} {member.lastName}</span>
                                        <button
                                            onClick={() => handleRemoveMember(member.id)}
                                            style={{
                                                background: 'none',
                                                border: 'none',
                                                color: 'var(--danger)',
                                                cursor: 'pointer',
                                                padding: '0.25rem'
                                            }}
                                            title="Remove Member"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </Modal>
        </div>
    )
}

export default Projects
