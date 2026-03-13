import React, { useState, useEffect } from 'react'
import { Search, X, FileText, CheckSquare, Users, Briefcase, Loader2, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import Button from './Button'
import api from '../services/api'

const GlobalSearch = ({ onClose }) => {
    const [query, setQuery] = useState('')
    const [results, setResults] = useState([])
    const [loading, setLoading] = useState(false)
    const navigate = useNavigate()

    useEffect(() => {
        const delayDebounceFn = setTimeout(() => {
            if (query.trim()) {
                performSearch()
            } else {
                setResults([])
            }
        }, 300)

        return () => clearTimeout(delayDebounceFn)
    }, [query])

    const performSearch = async () => {
        setLoading(true)
        try {
            const { data } = await api.get(`/search?query=${query}`)
            // Flatten results for quick search
            const allResults = [
                ...(data.projects || []).map(i => ({ ...i, type: 'Project' })),
                ...(data.tasks || []).map(i => ({ ...i, type: 'Task' })),
                ...(data.users || []).map(i => ({ ...i, type: 'User' }))
            ]
            setResults(allResults.slice(0, 5)) // Show only top 5 in quick search
        } catch (err) {
            console.error('Search failed', err)
        } finally {
            setLoading(false)
        }
    }

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && query.trim()) {
            navigate(`/search?q=${encodeURIComponent(query)}`)
            onClose()
        }
        if (e.key === 'Escape') {
            onClose()
        }
    }

    const handleItemClick = (item) => {
        const path = item.type === 'Project' ? '/projects' :
            item.type === 'Task' ? '/tasks' :
                item.type === 'User' ? '/users' : '/'
        navigate(path)
        onClose()
    }

    const getIcon = (type) => {
        switch (type) {
            case 'Project': return <Briefcase size={16} />
            case 'Task': return <CheckSquare size={16} />
            case 'User': return <Users size={16} />
            default: return <FileText size={16} />
        }
    }

    return (
        <div className="search-overlay" onClick={onClose}>
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                className="search-container"
                onClick={e => e.stopPropagation()}
                style={{ background: 'var(--surface)', border: '1px solid var(--glass-border)' }}
            >
                <div style={{ display: 'flex', alignItems: 'center', padding: '0 1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <Search style={{ color: 'var(--text-muted)' }} size={20} />
                    <input
                        autoFocus
                        type="text"
                        className="search-input"
                        placeholder="Search projects, tasks, users..."
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onKeyDown={handleKeyDown}
                        style={{
                            border: 'none',
                            background: 'transparent',
                            padding: '1.25rem 1rem',
                            flex: 1,
                            color: 'var(--text)',
                            fontSize: '1.1rem',
                            width: '100%',
                            boxShadow: 'none'
                        }}
                    />
                    {loading && <Loader2 className="animate-spin text-primary mr-4" size={20} />}
                    <button
                        onClick={onClose}
                        style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-muted)',
                            cursor: 'pointer',
                            padding: '0.5rem',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            borderRadius: '8px',
                            transition: 'all 0.2s'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                        onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="search-results" style={{ padding: '1rem', maxHeight: '450px', overflowY: 'auto' }}>
                    {results.length > 0 ? (
                        <>
                            <div style={{ padding: '0.5rem 1rem', fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                Quick Results
                            </div>
                            {results.map((item, i) => (
                                <motion.div
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    key={`${item.type}-${item.id}`}
                                    className="search-item"
                                    onClick={() => handleItemClick(item)}
                                    style={{ padding: '0.75rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                                >
                                    <div style={{
                                        width: '40px',
                                        height: '40px',
                                        borderRadius: '12px',
                                        background: 'rgba(99, 102, 241, 0.1)',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        color: 'var(--primary)'
                                    }}>
                                        {getIcon(item.type)}
                                    </div>
                                    <div style={{ marginLeft: '1rem', flex: 1 }}>
                                        <p style={{ fontSize: '0.9375rem', fontWeight: 700 }}>{item.title}</p>
                                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{item.type}</p>
                                    </div>
                                    <ArrowRight size={16} className="text-muted" style={{ opacity: 0.5 }} />
                                </motion.div>
                            ))}
                            <div
                                onClick={() => { navigate(`/search?q=${encodeURIComponent(query)}`); onClose(); }}
                                style={{
                                    padding: '1rem',
                                    textAlign: 'center',
                                    color: 'var(--primary)',
                                    fontSize: '0.875rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                    borderTop: '1px solid var(--border)',
                                    marginTop: '0.5rem'
                                }}
                            >
                                See all results for "{query}"
                            </div>
                        </>
                    ) : query && !loading ? (
                        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            No results found for "{query}"
                        </div>
                    ) : (
                        <div style={{ padding: '4rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                            <div style={{
                                width: '64px',
                                height: '64px',
                                background: 'rgba(255,255,255,0.03)',
                                borderRadius: '20px',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '0 auto 1.5rem',
                                color: 'var(--primary)'
                            }}>
                                <Search size={32} />
                            </div>
                            <p style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text)' }}>Global Search</p>
                            <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Find projects, tasks, and team members instantly.</p>
                        </div>
                    )}
                </div>

                <div style={{
                    padding: '1rem 1.5rem',
                    background: 'rgba(255,255,255,0.02)',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.65rem',
                    color: 'var(--text-muted)',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 800
                }}>
                    <span>ProjectX Global Search</span>
                    <div style={{ display: 'flex', gap: '1.5rem' }}>
                        <span>↵ Search All</span>
                        <span>Esc Close</span>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}

export default GlobalSearch
