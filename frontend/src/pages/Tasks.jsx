import React, { useState, useEffect, useCallback } from 'react'
import DataTable from '../components/DataTable'
import Button from '../components/Button'
import Modal from '../components/Modal'
import { Plus, Loader2, Calendar, CheckSquare, User, Briefcase, Clock, FileText, Play, CheckCircle } from 'lucide-react'
import api from '../services/api'

const Tasks = () => {
    const [tasks, setTasks] = useState([])
    const [projects, setProjects] = useState([])
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isTimeLogModalOpen, setIsTimeLogModalOpen] = useState(false)
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false)
    const [submitting, setSubmitting] = useState(false)
    const today = new Date().toISOString().split('T')[0]
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        status: 'TODO',
        dueDate: today,
        projectId: '',
        assignedToId: ''
    })
    const [timeLogData, setTimeLogData] = useState({
        taskId: '',
        taskTitle: '',
        minutes: '',
        logDate: today,
        description: ''
    })
    const [statusTask, setStatusTask] = useState(null)
    const [newStatus, setNewStatus] = useState('')
    const currentUser = JSON.parse(localStorage.getItem('user'))

    const [editingId, setEditingId] = useState(null)

    const [page, setPage] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [searchQuery, setSearchQuery] = useState('')
    const [view, setView] = useState('all') // 'all' or 'my-tasks'

    const fetchData = useCallback(async () => {
        setLoading(true)
        if (!currentUser?.id) {
            console.warn('Tasks: No user ID found')
            setLoading(false)
            return
        }

        try {
            const isElevated = currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER'
            // Note: api baseURL is '/api', so we use paths without '/api' prefix
            let tasksEndpoint = isElevated
                ? '/tasks'
                : `/tasks/my-tasks?userId=${currentUser.id}`

            if (view === 'my-tasks' && currentUser.id) {
                tasksEndpoint = `/tasks/my-tasks?userId=${currentUser.id}`
            }

            // Append pagination params
            const separator = tasksEndpoint.includes('?') ? '&' : '?'
            tasksEndpoint += `${separator}page=${page}&size=3&search=${searchQuery}`

            const requests = [api.get(tasksEndpoint)]

            if (isElevated) {
                requests.push(api.get('/projects'))
                requests.push(api.get('/users'))
            }

            const results = await Promise.all(requests)

            if (results[0].data.content) {
                setTasks(results[0].data.content)
                setTotalPages(results[0].data.totalPages)
            } else {
                setTasks(results[0].data || [])
                setTotalPages(1)
            }

            if (isElevated) {
                setProjects(results[1].data.content || results[1].data || [])
                setUsers(results[2].data.content || results[2].data || [])
            }
        } catch (err) {
            console.error('Failed to fetch data', err)
        } finally {
            setLoading(false)
        }
    }, [page, view, currentUser?.id, currentUser?.role, searchQuery])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleEdit = (task) => {
        setEditingId(task.id)
        setFormData({
            title: task.title,
            description: task.description || '',
            status: task.status,
            dueDate: task.dueDate ? task.dueDate.split('T')[0] : today,
            projectId: task.projectId || '',
            assignedToId: task.assignedToId || ''
        })
        setIsModalOpen(true)
    }

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this task?')) return
        try {
            await api.delete(`/tasks/${id}`)
            fetchData()
        } catch (err) {
            console.error('Failed to delete task', err)
            alert('Failed to delete task.')
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const payload = {
                title: formData.title,
                description: formData.description,
                status: formData.status,
                dueDate: formData.dueDate,
                project: { id: parseInt(formData.projectId) },
                assignedTo: formData.assignedToId ? { id: parseInt(formData.assignedToId) } : null
            }

            if (editingId) {
                await api.put(`/tasks/${editingId}`, payload)
            } else {
                await api.post('/tasks', payload)
            }

            setIsModalOpen(false)
            setEditingId(null)
            setFormData({ title: '', description: '', status: 'TODO', dueDate: today, projectId: '', assignedToId: '' })
            fetchData()
        } catch (err) {
            console.error('Failed to save task', err)
            alert('Failed to save task. Please ensure all required fields are filled.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleOpenStatusModal = (task, status) => {
        setStatusTask(task)
        setNewStatus(status)
        setIsStatusModalOpen(true)
    }

    const handleStatusChange = async () => {
        if (!statusTask) return
        setSubmitting(true)
        try {
            await api.patch(`/tasks/${statusTask.id}/status?status=${newStatus}`)
            setIsStatusModalOpen(false)

            // If task is marked as DONE, prompt for time log
            if (newStatus === 'DONE') {
                setTimeLogData({
                    taskId: statusTask.id,
                    taskTitle: statusTask.title,
                    minutes: '',
                    logDate: today,
                    description: `Completed: ${statusTask.title}`
                })
                setIsTimeLogModalOpen(true)
            }

            setStatusTask(null)
            setNewStatus('')
            fetchData()
        } catch (err) {
            console.error('Failed to update status', err)
            alert('Failed to update task status.')
        } finally {
            setSubmitting(false)
        }
    }

    const handleOpenTimeLogModal = (task) => {
        setTimeLogData({
            taskId: task.id,
            taskTitle: task.title,
            minutes: '',
            logDate: today,
            description: ''
        })
        setIsTimeLogModalOpen(true)
    }

    const handleTimeLogSubmit = async (e) => {
        e.preventDefault()
        setSubmitting(true)
        try {
            const payload = {
                minutes: parseInt(timeLogData.minutes),
                logDate: timeLogData.logDate,
                description: timeLogData.description,
                task: { id: parseInt(timeLogData.taskId) },
                user: { id: currentUser.id }
            }

            await api.post('/time-logs', payload)

            setIsTimeLogModalOpen(false)
            setTimeLogData({ taskId: '', taskTitle: '', minutes: '', logDate: today, description: '' })
            alert('Time logged successfully!')
        } catch (err) {
            console.error('Failed to log time', err)
            alert('Failed to log time. Please try again.')
        } finally {
            setSubmitting(false)
        }
    }

    const columns = [
        { key: 'title', label: 'Task Title' },
        { key: 'projectName', label: 'Project', render: (val) => val || 'N/A' },
        { key: 'assignedToName', label: 'Assignee', render: (val) => val || 'Unassigned' },
        {
            key: 'status', label: 'Status', render: (val) => (
                <span className={`badge ${val === 'DONE' ? 'badge-success' :
                    val === 'IN_PROGRESS' ? 'badge-warning' : 'badge-primary'
                    }`}>
                    {val?.replace('_', ' ')}
                </span>
            )
        },
        { key: 'dueDate', label: 'Due Date', render: (val) => val ? new Date(val).toLocaleDateString() : 'No Date' },
        {
            key: 'actions', label: 'Actions', render: (_, row) => {
                const isElevated = currentUser.role === 'ADMIN' || currentUser.role === 'MANAGER'
                const isAssigned = row.assignedTo?.id === currentUser.id

                // Color schemes for different action types
                const colorSchemes = {
                    primary: { bg: 'rgba(99, 102, 241, 0.15)', color: '#818cf8', hoverBg: 'rgba(99, 102, 241, 0.25)' },
                    success: { bg: 'rgba(16, 185, 129, 0.15)', color: '#34d399', hoverBg: 'rgba(16, 185, 129, 0.25)' },
                    warning: { bg: 'rgba(245, 158, 11, 0.15)', color: '#fbbf24', hoverBg: 'rgba(245, 158, 11, 0.25)' },
                    info: { bg: 'rgba(59, 130, 246, 0.15)', color: '#60a5fa', hoverBg: 'rgba(59, 130, 246, 0.25)' },
                    purple: { bg: 'rgba(168, 85, 247, 0.15)', color: '#c084fc', hoverBg: 'rgba(168, 85, 247, 0.25)' },
                    cyan: { bg: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee', hoverBg: 'rgba(6, 182, 212, 0.25)' },
                    danger: { bg: 'rgba(239, 68, 68, 0.15)', color: '#f87171', hoverBg: 'rgba(239, 68, 68, 0.25)' }
                }

                const ActionBtn = ({ icon: Icon, label, onClick, scheme = 'primary' }) => {
                    const colors = colorSchemes[scheme] || colorSchemes.primary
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
                        {/* Status change buttons for assigned users */}
                        {isAssigned && row.status === 'TODO' && (
                            <ActionBtn icon={Play} label="Start" onClick={() => handleOpenStatusModal(row, 'IN_PROGRESS')} scheme="info" />
                        )}
                        {isAssigned && row.status === 'IN_PROGRESS' && (
                            <ActionBtn icon={CheckCircle} label="Complete" onClick={() => handleOpenStatusModal(row, 'DONE')} scheme="success" />
                        )}

                        {/* Log Time button for everyone involved */}
                        {(isAssigned || isElevated) && (
                            <ActionBtn icon={Clock} label="Log Time" onClick={() => handleOpenTimeLogModal(row)} scheme="cyan" />
                        )}

                        {/* Edit/Delete for elevated users */}
                        {isElevated && (
                            <>
                                <ActionBtn icon={FileText} label="Edit" onClick={() => handleEdit(row)} scheme="purple" />
                                <ActionBtn icon={CheckSquare} label="Delete" onClick={() => handleDelete(row.id)} scheme="danger" />
                            </>
                        )}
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
            {currentUser.role !== 'USER' && (
                <Button onClick={() => {
                    setEditingId(null)
                    setFormData({ title: '', description: '', status: 'TODO', dueDate: today, projectId: '', assignedToId: '' })
                    setIsModalOpen(true)
                }}>
                    <Plus size={16} />
                    New Task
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
                    All Tasks
                </Button>
                <Button
                    variant={view === 'my-tasks' ? 'primary' : 'secondary'}
                    onClick={() => {
                        setView('my-tasks')
                        setPage(0)
                    }}
                >
                    My Tasks
                </Button>
            </div>

            <DataTable
                columns={columns}
                data={tasks}
                title={view === 'all' ? 'All Tasks' : 'My Tasks'}
                actions={actions}
                pagination={{
                    currentPage: page + 1,
                    totalPages: totalPages,
                    onPageChange: (p) => setPage(p - 1)
                }}
                loading={loading}
                onSearch={handleSearch}
            />

            {/* Create/Edit Task Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingId ? 'Edit Task' : 'New Task'}
            >
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Task Title</label>
                        <div className="input-with-icon">
                            <CheckSquare size={18} />
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                                required
                                placeholder="e.g. Update Homepage"
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            rows={3}
                            placeholder="Task details..."
                        />
                    </div>

                    <div className="form-group">
                        <label>Project</label>
                        <div className="input-with-icon">
                            <Briefcase size={18} />
                            <select
                                value={formData.projectId}
                                onChange={(e) => setFormData({ ...formData, projectId: e.target.value })}
                                required
                            >
                                <option value="">Select Project</option>
                                {projects.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Assign To</label>
                        <div className="input-with-icon">
                            <User size={18} />
                            <select
                                value={formData.assignedToId}
                                onChange={(e) => setFormData({ ...formData, assignedToId: e.target.value })}
                            >
                                <option value="">Unassigned</option>
                                {users.map(u => (
                                    <option key={u.id} value={u.id}>{u.firstName} {u.lastName}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label>Due Date</label>
                            <div className="input-with-icon">
                                <Calendar size={18} />
                                <input
                                    type="date"
                                    value={formData.dueDate}
                                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                                    min={today}
                                />
                            </div>
                        </div>
                        <div className="form-group">
                            <label>Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="TODO">To Do</option>
                                <option value="IN_PROGRESS">In Progress</option>
                                <option value="DONE">Done</option>
                            </select>
                        </div>
                    </div>

                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="animate-spin" size={16} /> : (editingId ? 'Update' : 'Create')}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Status Change Confirmation Modal */}
            <Modal
                isOpen={isStatusModalOpen}
                onClose={() => setIsStatusModalOpen(false)}
                title="Update Task Status"
            >
                <p>Are you sure you want to change the status to <strong>{newStatus?.replace('_', ' ')}</strong>?</p>
                <div className="modal-actions">
                    <Button variant="secondary" onClick={() => setIsStatusModalOpen(false)}>Cancel</Button>
                    <Button onClick={handleStatusChange} disabled={submitting}>
                        {submitting ? <Loader2 className="animate-spin" size={16} /> : 'Confirm'}
                    </Button>
                </div>
            </Modal>

            {/* Log Time Modal */}
            <Modal
                isOpen={isTimeLogModalOpen}
                onClose={() => setIsTimeLogModalOpen(false)}
                title={`Log Time - ${timeLogData.taskTitle}`}
            >
                <form onSubmit={handleTimeLogSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div className="form-group">
                        <label>Minutes Spent</label>
                        <div className="input-with-icon">
                            <Clock size={18} />
                            <input
                                type="number"
                                value={timeLogData.minutes}
                                onChange={(e) => setTimeLogData({ ...timeLogData, minutes: e.target.value })}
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
                                value={timeLogData.logDate}
                                onChange={(e) => setTimeLogData({ ...timeLogData, logDate: e.target.value })}
                                required
                                max={today}
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            value={timeLogData.description}
                            onChange={(e) => setTimeLogData({ ...timeLogData, description: e.target.value })}
                            rows={3}
                            placeholder="What did you work on?"
                        />
                    </div>

                    <div className="modal-actions">
                        <Button type="button" variant="secondary" onClick={() => setIsTimeLogModalOpen(false)}>Cancel</Button>
                        <Button type="submit" disabled={submitting}>
                            {submitting ? <Loader2 className="animate-spin" size={16} /> : 'Log Time'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

export default Tasks
