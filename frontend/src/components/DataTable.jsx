import React, { useState, useMemo, useRef, useEffect } from 'react'
import { Search, ChevronLeft, ChevronRight, X, Loader2 } from 'lucide-react'
import Button from './Button'

const DataTable = ({ columns, data, title, actions, pagination, onSearch, loading }) => {
    const [searchQuery, setSearchQuery] = useState('')
    const [internalCurrentPage, setInternalCurrentPage] = useState(1)
    const itemsPerPage = 10
    const isFirstRun = useRef(true)

    const isServerSide = !!pagination
    const { currentPage, totalPages, onPageChange } = pagination || {}

    // Deep search function that searches nested objects
    const deepSearch = (obj, query) => {
        if (!obj || !query) return false

        const searchTerm = query.toLowerCase()

        // Check all values including nested objects
        const checkValue = (value) => {
            if (value === null || value === undefined) return false

            if (typeof value === 'string') {
                return value.toLowerCase().includes(searchTerm)
            }

            if (typeof value === 'number') {
                return value.toString().includes(searchTerm)
            }

            if (typeof value === 'object') {
                // Handle arrays
                if (Array.isArray(value)) {
                    return value.some(item => checkValue(item))
                }
                // Handle nested objects
                return Object.values(value).some(v => checkValue(v))
            }

            return false
        }

        return Object.values(obj).some(value => checkValue(value))
    }

    const filteredData = useMemo(() => {
        if (isServerSide) return data
        if (!searchQuery.trim()) return data
        return data.filter(item => deepSearch(item, searchQuery))
    }, [data, searchQuery, isServerSide])

    const effectiveTotalPages = isServerSide ? totalPages : Math.ceil(filteredData.length / itemsPerPage)
    const effectiveCurrentPage = isServerSide ? currentPage : internalCurrentPage

    const displayData = isServerSide ? data : filteredData.slice(
        (effectiveCurrentPage - 1) * itemsPerPage,
        effectiveCurrentPage * itemsPerPage
    )

    const handleSearchChange = (e) => {
        const query = e.target.value
        setSearchQuery(query)
    }

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (isServerSide) {
                // Skip the first run to prevent resetting parent state on mount
                // and to avoid double-fetching initial data
                if (isFirstRun.current) {
                    isFirstRun.current = false
                    return
                }
                if (onSearch) onSearch(searchQuery)
            } else {
                setInternalCurrentPage(1)
            }
        }, 500)
        return () => clearTimeout(timeoutId)
    }, [searchQuery, isServerSide, onSearch])

    const clearSearch = () => {
        setSearchQuery('')
        if (isServerSide) {
            if (onSearch) onSearch('')
        } else {
            setInternalCurrentPage(1)
        }
    }

    const handlePageChange = (page) => {
        if (isServerSide) {
            if (onPageChange) onPageChange(page)
        } else {
            setInternalCurrentPage(page)
        }
    }

    // Generate page numbers with ellipsis for large page counts
    const getPageNumbers = () => {
        if (effectiveTotalPages <= 7) {
            return [...Array(effectiveTotalPages)].map((_, i) => i + 1)
        }

        const pages = []
        if (effectiveCurrentPage <= 3) {
            pages.push(1, 2, 3, 4, '...', effectiveTotalPages)
        } else if (effectiveCurrentPage >= effectiveTotalPages - 2) {
            pages.push(1, '...', effectiveTotalPages - 3, effectiveTotalPages - 2, effectiveTotalPages - 1, effectiveTotalPages)
        } else {
            pages.push(1, '...', effectiveCurrentPage - 1, effectiveCurrentPage, effectiveCurrentPage + 1, '...', effectiveTotalPages)
        }
        return pages
    }

    return (
        <div className="animate-fade-in" style={{ width: '100%' }}>
            {/* Header with title, search, and actions */}
            <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1.5rem',
                flexWrap: 'wrap',
                gap: '1rem'
            }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{title}</h2>
                    {searchQuery && !isServerSide && (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            Found {filteredData.length} result{filteredData.length !== 1 ? 's' : ''} for "{searchQuery}"
                        </p>
                    )}
                </div>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <div className="input-wrapper" style={{ width: '300px', position: 'relative' }}>
                        <Search className="input-icon" size={18} />
                        <input
                            type="text"
                            placeholder="Search..."
                            value={searchQuery}
                            onChange={handleSearchChange}
                            style={{ paddingRight: searchQuery ? '40px' : '12px' }}
                        />
                        {searchQuery && (
                            <button
                                onClick={clearSearch}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'rgba(255,255,255,0.1)',
                                    border: 'none',
                                    borderRadius: '50%',
                                    width: '24px',
                                    height: '24px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: 'var(--text-muted)'
                                }}
                            >
                                <X size={14} />
                            </button>
                        )}
                    </div>
                    {actions}
                </div>
            </div>

            {/* Table */}
            <div className="table-wrapper" style={{ position: 'relative', minHeight: '200px' }}>
                {loading && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(0,0,0,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 10,
                        backdropFilter: 'blur(1px)',
                        borderRadius: '12px'
                    }}>
                        <Loader2 className="animate-spin" style={{ color: 'var(--primary)' }} size={40} />
                    </div>
                )}
                <table>
                    <thead>
                        <tr>
                            {columns.map((col, i) => (
                                <th key={col.key || i}>{col.label}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody style={{ opacity: loading ? 0.5 : 1, transition: 'opacity 0.2s' }}>
                        {displayData.length > 0 ? (
                            displayData.map((row, idx) => (
                                <tr key={row.id || idx}>
                                    {columns.map((col, i) => (
                                        <td key={col.key || i}>
                                            {col.render ? col.render(row[col.key], row) : row[col.key]}
                                        </td>
                                    ))}
                                </tr>
                            ))
                        ) : (
                            !loading && (
                                <tr>
                                    <td colSpan={columns.length} style={{ padding: '4rem', textAlign: 'center' }}>
                                        <div style={{ color: 'var(--text-muted)' }}>
                                            {searchQuery ? (
                                                <>
                                                    <Search size={48} style={{ opacity: 0.3, marginBottom: '1rem' }} />
                                                    <p style={{ fontWeight: 600 }}>No results found for "{searchQuery}"</p>
                                                    <p style={{ fontSize: '0.875rem', marginTop: '0.5rem' }}>Try a different search term</p>
                                                    <Button
                                                        variant="secondary"
                                                        onClick={clearSearch}
                                                        style={{ marginTop: '1rem', width: 'auto' }}
                                                    >
                                                        Clear Search
                                                    </Button>
                                                </>
                                            ) : (
                                                <p>No records found</p>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {effectiveTotalPages > 0 && (
                <div className="pagination" style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginTop: '1.5rem',
                    flexWrap: 'wrap',
                    gap: '1rem'
                }}>
                    <span style={{
                        fontSize: '0.9rem',
                        color: 'var(--text-primary)',
                        fontWeight: 600,
                        padding: '0.5rem 1rem',
                        background: 'rgba(99, 102, 241, 0.08)',
                        borderRadius: '8px',
                        border: '1px solid rgba(99, 102, 241, 0.2)'
                    }}>
                        Page {effectiveCurrentPage}/{effectiveTotalPages}
                    </span>

                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                        <Button
                            variant="secondary"
                            disabled={effectiveCurrentPage === 1}
                            onClick={() => handlePageChange(effectiveCurrentPage - 1)}
                            style={{ width: '36px', height: '36px', padding: 0 }}
                        >
                            <ChevronLeft size={16} />
                        </Button>

                        {getPageNumbers().map((page, i) => (
                            page === '...' ? (
                                <span key={`ellipsis-${i}`} style={{ padding: '0 0.5rem', color: 'var(--text-muted)' }}>...</span>
                            ) : (
                                <Button
                                    key={page}
                                    variant={effectiveCurrentPage === page ? 'primary' : 'secondary'}
                                    onClick={() => handlePageChange(page)}
                                    style={{
                                        width: '36px',
                                        height: '36px',
                                        padding: 0,
                                        fontSize: '0.875rem'
                                    }}
                                >
                                    {page}
                                </Button>
                            )
                        ))}

                        <Button
                            variant="secondary"
                            disabled={effectiveCurrentPage === effectiveTotalPages}
                            onClick={() => handlePageChange(effectiveCurrentPage + 1)}
                            style={{ width: '36px', height: '36px', padding: 0 }}
                        >
                            <ChevronRight size={16} />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    )
}

export default DataTable
