import React, { useState, useCallback } from 'react'
import { Search, MapPin, Users, Briefcase, FolderKanban, CheckSquare, Loader2 } from 'lucide-react'
import api from '../services/api'
import DataTable from '../components/DataTable'
import Button from '../components/Button'

const Locations = () => {
    const [searchQuery, setSearchQuery] = useState('')
    const [searchResults, setSearchResults] = useState([])
    const [selectedLocation, setSelectedLocation] = useState(null)
    const [locationDetails, setLocationDetails] = useState(null)
    const [loading, setLoading] = useState(false)
    const [detailsLoading, setDetailsLoading] = useState(false)
    const [activeTab, setActiveTab] = useState('all')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)

    // Debounced search
    React.useEffect(() => {
        if (!searchQuery.trim()) {
            setSearchResults([])
            return
        }

        const timeoutId = setTimeout(() => {
            handleSearch(searchQuery)
        }, 500)

        return () => clearTimeout(timeoutId)
    }, [searchQuery])

    const handleSearch = async (query) => {
        if (!query.trim()) {
            setSearchResults([])
            return
        }

        setLoading(true)
        try {
            const { data } = await api.get(`/locations/search?query=${encodeURIComponent(query)}`)
            setSearchResults(data)
        } catch (err) {
            console.error('Failed to search locations', err)
        } finally {
            setLoading(false)
        }
    }

    const handleLocationSelect = async (location) => {
        setSelectedLocation(location)
        setActiveTab('all')
        setPage(0)
        await fetchLocationDetails(location.id, 'all', 0)
    }

    const fetchLocationDetails = async (locationId, type, pageNum = 0) => {
        setDetailsLoading(true)
        try {
            const endpoint = type === 'all'
                ? `/locations/${locationId}/details`
                : `/locations/${locationId}/details?type=${type}&page=${pageNum}&size=3`

            const { data } = await api.get(endpoint)
            setLocationDetails(data)

            if (type !== 'all' && data.data) {
                setTotalPages(data.data.totalPages || 0)
            }
        } catch (err) {
            console.error('Failed to fetch location details', err)
        } finally {
            setDetailsLoading(false)
        }
    }

    const handleTabChange = (tab) => {
        setActiveTab(tab)
        setPage(0)
        if (selectedLocation) {
            fetchLocationDetails(selectedLocation.id, tab, 0)
        }
    }

    const handlePageChange = useCallback((newPage) => {
        setPage(newPage - 1)
        if (selectedLocation && activeTab !== 'all') {
            fetchLocationDetails(selectedLocation.id, activeTab, newPage - 1)
        }
    }, [selectedLocation, activeTab])

    const getLocationHierarchy = (location) => {
        const parts = []
        let current = location
        while (current) {
            parts.unshift(current.name)
            current = current.parent
        }
        return parts.join(' › ')
    }

    // Column definitions for different entity types
    const userColumns = [
        { key: 'firstName', label: 'Name', render: (_, row) => `${row.firstName} ${row.lastName}` },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role', render: (val) => <span className="badge badge-info">{val}</span> }
    ]

    const companyColumns = [
        { key: 'name', label: 'Company Name', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
        { key: 'industry', label: 'Industry' },
        { key: 'description', label: 'Description', render: (val) => val ? (val.length > 50 ? val.substring(0, 50) + '...' : val) : 'N/A' }
    ]

    const projectColumns = [
        { key: 'name', label: 'Project Name', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
        { key: 'company', label: 'Company', render: (val) => val?.name || 'N/A' },
        {
            key: 'projectStatus', label: 'Status', render: (val) => {
                const statusColors = {
                    ACTIVE: 'success',
                    COMPLETED: 'info',
                    ON_HOLD: 'warning',
                    CANCELLED: 'error'
                }
                return <span className={`badge badge-${statusColors[val] || 'default'}`}>{val}</span>
            }
        }
    ]

    const taskColumns = [
        { key: 'title', label: 'Task Title', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
        { key: 'projectTitle', label: 'Project', render: (val) => val || 'N/A' },
        {
            key: 'status', label: 'Status', render: (val) => {
                const statusColors = {
                    TODO: 'warning',
                    IN_PROGRESS: 'info',
                    DONE: 'success'
                }
                return <span className={`badge badge-${statusColors[val] || 'default'}`}>{val}</span>
            }
        }
    ]

    const getColumnsForTab = () => {
        switch (activeTab) {
            case 'users': return userColumns
            case 'companies': return companyColumns
            case 'projects': return projectColumns
            case 'tasks': return taskColumns
            default: return []
        }
    }

    const getDataForTab = () => {
        if (!locationDetails || !locationDetails.data) return []
        return locationDetails.data.content || []
    }

    return (
        <div className="page-container">
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em', marginBottom: '0.5rem' }}>
                    <MapPin size={32} style={{ display: 'inline', marginRight: '0.5rem', verticalAlign: 'middle' }} />
                    Location Explorer
                </h1>
                <p style={{ color: 'var(--text-muted)' }}>
                    Search for locations and explore people, companies, projects, and tasks in that area
                </p>
            </div>

            {/* Search Section */}
            <div style={{ marginBottom: '2rem' }}>
                <div className="input-wrapper" style={{ maxWidth: '600px', position: 'relative' }}>
                    <Search className="input-icon" size={18} />
                    <input
                        type="text"
                        placeholder="Search for a location (province, district, sector, cell, village)..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        style={{ paddingLeft: '45px' }}
                    />
                </div>

                {/* Search Results */}
                {loading && (
                    <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                        <Loader2 className="animate-spin text-primary" size={24} />
                    </div>
                )}

                {searchResults.length > 0 && !loading && (
                    <div style={{ marginTop: '1rem', maxWidth: '600px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {searchResults.map(location => (
                                <div
                                    key={location.id}
                                    onClick={() => handleLocationSelect(location)}
                                    className="stat-card"
                                    style={{
                                        padding: '1rem',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s',
                                        border: selectedLocation?.id === location.id ? '2px solid var(--primary)' : '1px solid var(--border-color)'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                        <MapPin size={20} style={{ color: 'var(--primary)' }} />
                                        <div>
                                            <div style={{ fontWeight: 600 }}>{location.name}</div>
                                            <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                {getLocationHierarchy(location)}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Location Details */}
            {selectedLocation && (
                <div>
                    <div style={{ marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem' }}>
                            {selectedLocation.name}
                        </h2>
                        <p style={{ color: 'var(--text-muted)' }}>
                            {getLocationHierarchy(selectedLocation)}
                        </p>
                    </div>

                    {/* Summary Cards */}
                    {activeTab === 'all' && locationDetails?.counts && (
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
                            <div className="stat-card" onClick={() => handleTabChange('users')} style={{ cursor: 'pointer' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.1)' }}>
                                        <Users size={24} style={{ color: 'var(--primary)' }} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>{locationDetails.counts.users}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Users</div>
                                    </div>
                                </div>
                            </div>

                            <div className="stat-card" onClick={() => handleTabChange('companies')} style={{ cursor: 'pointer' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(16, 185, 129, 0.1)' }}>
                                        <Briefcase size={24} style={{ color: '#10b981' }} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>{locationDetails.counts.companies}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Companies</div>
                                    </div>
                                </div>
                            </div>

                            <div className="stat-card" onClick={() => handleTabChange('projects')} style={{ cursor: 'pointer' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(245, 158, 11, 0.1)' }}>
                                        <FolderKanban size={24} style={{ color: '#f59e0b' }} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>{locationDetails.counts.projects}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Projects</div>
                                    </div>
                                </div>
                            </div>

                            <div className="stat-card" onClick={() => handleTabChange('tasks')} style={{ cursor: 'pointer' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                    <div style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(239, 68, 68, 0.1)' }}>
                                        <CheckSquare size={24} style={{ color: '#ef4444' }} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '2rem', fontWeight: 800 }}>{locationDetails.counts.tasks}</div>
                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Tasks</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tabs */}
                    {activeTab !== 'all' && (
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ display: 'flex', gap: '1rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                                {['all', 'users', 'companies', 'projects', 'tasks'].map(tab => (
                                    <Button
                                        key={tab}
                                        variant={activeTab === tab ? 'primary' : 'secondary'}
                                        onClick={() => handleTabChange(tab)}
                                        style={{ textTransform: 'capitalize' }}
                                    >
                                        {tab === 'all' ? 'Overview' : tab}
                                    </Button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Data Table */}
                    {activeTab !== 'all' && (
                        <DataTable
                            columns={getColumnsForTab()}
                            data={getDataForTab()}
                            title={`${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} in ${selectedLocation.name}`}
                            loading={detailsLoading}
                            pagination={{
                                currentPage: page + 1,
                                totalPages: totalPages,
                                onPageChange: handlePageChange
                            }}
                        />
                    )}
                </div>
            )}
        </div>
    )
}

export default Locations
