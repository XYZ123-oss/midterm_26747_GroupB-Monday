import React, { useState, useEffect, useCallback } from 'react'
import DataTable from '../components/DataTable'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Plus, Clock, Loader2, Calendar, FileText, Check, X, AlertCircle } from 'lucide-react'
import api from '../services/api'

const TimeLogs = () => {
    const [logs, setLogs] = useState([])
    const [tasks, setTasks] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isRejectModalOpen, setIsRejectModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const [selectedLogId, setSelectedLogId] = useState(null)
    const [rejectionReason, setRejectionReason] = useState('')
    const today = new Date().toISOString().split('T')[0]
    const user = JSON.parse(localStorage.getItem('user'))

    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [searchQuery, setSearchQuery] = useState('')

    const [formData, setFormData] = useState({
        taskId: '',
        minutes: '',
        logDate: today,
        description: ''
    })

    const fetchData = useCallback(async () => {
        setLoading(true)
        if (!user?.id) {
            setLoading(false)
            return
        }

        try {
            const isElevated = user.role === 'ADMIN' || user.role === 'MANAGER'
            let logsEndpoint = isElevated ? '/time-logs' : `/time-logs?userId=${user.id}`

            // Append pagination params
            const separator = logsEndpoint.includes('?') ? '&' : '?'
            logsEndpoint += `${separator}page=${page}&size=3&search=${searchQuery}`

            let tasksEndpoint = isElevated ? '/tasks?size=100' : `/tasks/my-tasks?userId=${user.id}&size=100`

            const [logsRes, tasksRes] = await Promise.all([
                api.get(logsEndpoint),
                api.get(tasksEndpoint)
            ])

            if (logsRes.data.content) {
                setLogs(logsRes.data.content)
                setTotalPages(logsRes.data.totalPages)
            } else {
                setLogs(logsRes.data || [])
                setTotalPages(1)
            }

            setTasks(tasksRes.data.content || tasksRes.data || [])
        } catch (err) {
            console.error('Failed to fetch data', err)
        } finally {
            setLoading(false)
        }
    }, [page, user?.id, user?.role, searchQuery])

    useEffect(() => {
        if (user?.id) {
            fetchData()
        }
    }, [fetchData, user?.id])

    const handleEdit = (log) => {
        setEditingId(log.id)
        setFormData({
            taskId: log.taskId || '',
            minutes: log.minutes,
            logDate: log.loggedAt ? log.loggedAt.split('T')[0] : today,
            description: log.description
        })
        setIsModalOpen(true)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this time log?')) return
        try {
            await api.delete(`/time-logs/${id}`)
            fetchData()
        } catch (err) {
            console.error('Failed to delete log', err)
            alert('Failed to delete log.')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const payload = {
                minutes: parseInt(formData.minutes),
                logDate: formData.logDate,
                description: formData.description,
                task: { id: parseInt(formData.taskId) },
                user: { id: user.id }
            }

            if (editingId) {
                await api.put(`/time-logs/${editingId}`, payload)
            } else {
                await api.post('/time-logs', payload)
            }

            setIsModalOpen(false)
            setEditingId(null)
            setFormData({ taskId: '', minutes: '', logDate: today, description: '' })
            fetchData()
        } catch (err) {
            console.error('Failed to save time log', err)
            alert('Failed to save time log. Please ensure all fields are correct.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleApprove = async (id) => {
        try {
            await api.put(`/time-logs/${id}/approve`)
            fetchData()
        } catch (err) {
            console.error('Failed to approve log', err)
        }
    }

    const handleReject = async (e) => {
        e.preventDefault()
        if (!rejectionReason.trim()) return
        try {
            await api.put(`/time-logs/${selectedLogId}/reject?reason=${encodeURIComponent(rejectionReason)}`)
            setIsRejectModalOpen(false)
            setRejectionReason('')
            fetchData()
        } catch (err) {
            console.error('Failed to reject log', err)
        }
    }

    const columns = [
        { key: 'userName', label: 'Team Member' },
        { key: 'taskTitle', label: 'Task', render: (_, row) => row.taskTitle || 'N/A' },
        { key: 'logDate', label: 'Date', render: (_, row) => row.loggedAt ? new Date(row.loggedAt).toLocaleDateString() : 'N/A' },
        {
            key: 'minutes', label: 'Duration', render: (val) => (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700 }}>
                    <Clock size={14} />
                    {Math.floor(val / 60)}h {val % 60}m
                </div>
            )
        },
        {
            key: 'status', label: 'Status', render: (val, row) => (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span className={`badge ${val === 'APPROVED' ? 'badge-success' :
                        val === 'REJECTED' ? 'badge-danger' : 'badge-warning'
                        }`}>
                        {val}
                    </span>
                    {val === 'REJECTED' && row.rejectionReason && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--danger)', maxWidth: '150px' }}>
                            Reason: {row.rejectionReason}
                        </span>
                    )}
                </div>
            )
        },
        {
            key: 'actions', label: 'Actions', render: (_, row) => {
                const isOwner = row.userId === user.id
                const isManager = user.role === 'MANAGER'
                const canEdit = (isOwner && row.status === 'PENDING') || isManager

                // Color schemes for different action types
                const colorSchemes = {
                    success: { bg: 'rgba(16, 185, 129, 0.15)', color: '#34d399', hoverBg: 'rgba(16, 185, 129, 0.25)' },
                    warning: { bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', hoverBg: 'rgba(245, 158, 11, 0.25)' },
                    danger: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', hoverBg: 'rgba(239, 68, 68, 0.25)' }
                }

                const ActionBtn = ({ icon: Icon, label, onClick, scheme = 'warning' }) => {
                    const colors = colorSchemes[scheme] || colorSchemes.warning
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

                return (
                    <div style={{
                        display: 'flex',
                        gap: '0.4rem',
                        flexWrap: 'wrap',
                        justifyContent: 'flex-start'
                    }}>
                        {isManager && row.status === 'PENDING' && (
                            <>
                                <ActionBtn icon={Check} label="Approve" onClick={() => handleApprove(row.id)} scheme="success" />
                                <ActionBtn icon={X} label="Reject" onClick={() => {
                                    setSelectedLogId(row.id)
                                    setIsRejectModalOpen(true)
                                }} scheme="danger" />
                            </>
                        )}
                        {canEdit && (
                            <>
                                <ActionBtn label="Edit" onClick={() => handleEdit(row)} scheme="warning" />
                                <ActionBtn label="Delete" onClick={() => handleDelete(row.id)} scheme="danger" />
                            </>
                        )}
                    </div>
                )
            }
        }
    ]

    const [editingId, setEditingId] = useState(null)

    // Loading state is now handled by DataTable
    // if (loading) {
    //     return (
    //         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
    //             <Loader2 className="animate-spin text-primary" size={48} />
    //         </div>
    //     )
    // }

    const actions = (
        <Button icon={Plus} onClick={() => { setEditingId(null); setFormData({ taskId: '', minutes: '', logDate: today, description: '' }); setIsModalOpen(true); }}>
            Log Time
        </Button>
    )

    const handleSearch = useCallback((query) => {
        setSearchQuery(query)
        setPage(0)
    }, [])

    return (
        <div className="page-container">
            <DataTable
                title="Time Logs"
                columns={columns}
                data={logs}
                pagination={{
                    currentPage: page + 1,
                    totalPages: totalPages,
                    onPageChange: (p) => setPage(p - 1)
                }}
                actions={actions}
                loading={loading}
                onSearch={handleSearch}
            />

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? 'Edit Time Log' : 'Log Time'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Task</label>
                        <select
                            value={formData.taskId}
                            onChange={(e) => setFormData({ ...formData, taskId: e.target.value })}
                            required
                        >
                            <option value="">Select Task</option>
                            {tasks.map(t => (
                                <option key={t.id} value={t.id}>{t.title}</option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Minutes Spent</label>
                        <div className="input-with-icon">
                            <Clock size={18} />
                            <input
                                type="number"
                                value={formData.minutes}
                                onChange={(e) => setFormData({ ...formData, minutes: e.target.value })}
                                required
                                min="1"
                                placeholder="e.g. 60"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Date</label>
                        <div className="input-with-icon">
                            <Calendar size={18} />
                            <input
                                type="date"
                                value={formData.logDate}
                                onChange={(e) => setFormData({ ...formData, logDate: e.target.value })}
                                required
                                max={today}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            placeholder="What did you work on?"
                        />
                    </div>

                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="animate-spin" size={16} /> : (editingId ? 'Update' : 'Log Time')}
                        </Button>
                    </div>
                </form>
            </Modal>

            <Modal
                isOpen={isRejectModalOpen}
                onClose={() => setIsRejectModalOpen(false)}
                title="Reject Time Log"
            >
                <form onSubmit={handleReject} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Reason for Rejection</label>
                        <div className="input-with-icon">
                            <AlertCircle size={18} />
                            <textarea
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                required
                                rows={3}
                                placeholder="Please explain why this log is being rejected..."
                            />
                        </div>
                    </div>
                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsRejectModalOpen(false)}>Cancel</Button>
                        <Button type="submit" variant="danger">Reject Log</Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default TimeLogs
