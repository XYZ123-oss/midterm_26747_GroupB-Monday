import React, { useState, useEffect, useCallback } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { Search, Briefcase, CheckSquare, Users, FileText, Loader2, ArrowRight } from 'lucide-react'
import api from '../services/api'
import DataTable from '../components/DataTable'

const SearchResults = () => {
    const [searchParams] = useSearchParams()
    const query = searchParams.get('q') || ''
    const [results, setResults] = useState(null)
    const [loading, setLoading] = useState(false)
    const [filter, setFilter] = useState('all')
    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const navigate = useNavigate()

    const fetchResults = useCallback(async () => {
        setLoading(true)
        try {
            const endpoint = `/search?query=${query}&type=${filter}&page=${page}&size=3`
            const { data } = await api.get(endpoint)

            if (filter === 'all') {
                setResults(data)
                setTotalPages(0)
            } else {
                setResults(data.content || [])
                setTotalPages(data.totalPages || 0)
            }
        } catch (err) {
            console.error('Search failed', err)
            setResults(filter === 'all' ? {} : [])
        } finally {
            setLoading(false)
        }
    }, [query, filter, page])

    useEffect(() => {
        if (query) {
            fetchResults()
        }
    }, [fetchResults, query])

    const handleFilterChange = (newFilter) => {
        setFilter(newFilter)
        setPage(0)
    }

    const getIcon = (type) => {
        switch (type) {
            case 'Project': return <Briefcase size={20} />
            case 'Task': return <CheckSquare size={20} />
            case 'User': return <Users size={20} />
            default: return <FileText size={20} />
        }
    }

    const handleNavigate = (type, id) => {
        const path = type === 'Project' ? '/projects' :
            type === 'Task' ? '/tasks' :
                type === 'User' ? '/users' : '/'
        navigate(path) // Ideally navigate to specific detail page if available
    }

    // Columns for DataTables
    const projectColumns = [
        { key: 'name', label: 'Name', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
        { key: 'description', label: 'Description', render: (val) => val ? (val.length > 50 ? val.substring(0, 50) + '...' : val) : 'N/A' },
        { key: 'projectStatus', label: 'Status', render: (val) => <span className="badge badge-default">{val || 'N/A'}</span> }
    ]

    const taskColumns = [
        { key: 'title', label: 'Title', render: (val) => <span style={{ fontWeight: 600 }}>{val}</span> },
        { key: 'description', label: 'Description', render: (val) => val ? (val.length > 50 ? val.substring(0, 50) + '...' : val) : 'N/A' },
        { key: 'status', label: 'Status', render: (val) => <span className="badge badge-default">{val || 'N/A'}</span> }
    ]

    const userColumns = [
        { key: 'firstName', label: 'Name', render: (_, row) => <span style={{ fontWeight: 600 }}>{row.firstName} {row.lastName}</span> },
        { key: 'email', label: 'Email' },
        { key: 'role', label: 'Role', render: (val) => <span className="badge badge-info">{val}</span> }
    ]

    const renderSummarySection = (title, items, type) => {
        if (!items || items.length === 0) return null
        return (
            <div style={{ marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {getIcon(type)} {title}
                    </h3>
                    <button
                        onClick={() => handleFilterChange(type.toLowerCase())}
                        style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600 }}
                    >
                        View All
                    </button>
                </div>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {items.map(item => (
                        <div
                            key={item.id || item.companyId}
                            className="stat-card"
                            onClick={() => handleNavigate(type, item.id || item.companyId)}
                            style={{
                                padding: '1rem',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                transition: 'all 0.2s'
                            }}
                        >
                            <div>
                                <p style={{ fontWeight: 600 }}>{item.name || item.title || item.firstName + ' ' + item.lastName}</p>
                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                    {item.description || item.email || item.industry || 'No description'}
                                </p>
                            </div>
                            <ArrowRight size={16} className="text-muted" />
                        </div>
                    ))}
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in page-container">
            <div style={{ marginBottom: '2rem' }}>
                <h1 style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                    Search Results
                </h1>
                <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem' }}>
                    Showing results for "{query}"
                </p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
                {['all', 'project', 'task', 'user'].map(f => (
                    <button
                        key={f}
                        onClick={() => handleFilterChange(f)}
                        className={`tab-btn ${filter === f ? 'active' : ''}`}
                        style={{
                            textTransform: 'capitalize',
                            padding: '0.5rem 1rem',
                            borderRadius: '6px',
                            border: 'none',
                            background: filter === f ? 'var(--primary)' : 'transparent',
                            color: filter === f ? 'white' : 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontWeight: 600
                        }}
                    >
                        {f === 'all' ? 'All' : `${f}s`}
                    </button>
                ))}
            </div>

            {/* Loading state is now handled by DataTable for specific views, but we keep it here for 'all' view or initial load if needed, 
                however, since 'all' view doesn't use DataTable, we might want to keep the loader for 'all' view.
                But for specific filters, we should use DataTable's loading.
            */}
            {loading && filter === 'all' ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '40vh' }}>
                    <Loader2 className="animate-spin text-primary" size={48} />
                </div>
            ) : (
                <>
                    {filter === 'all' && results && (
                        <>
                            {(!results.projects?.length && !results.tasks?.length && !results.users?.length) ? (
                                <div className="stat-card" style={{ padding: '3rem', textAlign: 'center' }}>
                                    <Search size={48} className="text-muted" style={{ margin: '0 auto 1.5rem', opacity: 0.5 }} />
                                    <h3>No results found</h3>
                                </div>
                            ) : (
                                <>
                                    {renderSummarySection('Projects', results.projects, 'Project')}
                                    {renderSummarySection('Tasks', results.tasks, 'Task')}
                                    {renderSummarySection('Users', results.users, 'User')}
                                </>
                            )}
                        </>
                    )}

                    {filter !== 'all' && results && (
                        <DataTable
                            columns={filter === 'project' ? projectColumns : filter === 'task' ? taskColumns : userColumns}
                            data={results}
                            pagination={{
                                currentPage: page + 1,
                                totalPages: totalPages,
                                onPageChange: (p) => setPage(p - 1)
                            }}
                            loading={loading}
                        />
                    )}
                </>
            )}
        </div>
    )
}

export default SearchResults
