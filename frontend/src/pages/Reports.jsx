import React, { useState, useEffect } from 'react'
import { BarChart3, PieChart, Download, Loader2, TrendingUp, Clock, Briefcase, CheckSquare, Calendar, User, FileText } from 'lucide-react'
import { motion } from 'framer-motion'
import Button from '../components/Button'
import api from '../services/api'

const Reports = () => {
    const [loading, setLoading] = useState(true)
    const [data, setData] = useState({
        projectCompletion: [],
        taskDistribution: [],
        summaryStats: {
            totalHours: 0,
            activeProjects: 0,
            completedTasks: 0,
            efficiency: 0
        }
    })

    const user = JSON.parse(localStorage.getItem('user'))
    const isElevated = user?.role === 'ADMIN' || user?.role === 'MANAGER'
    const reportDate = new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    })

    useEffect(() => {
        fetchReportData()
    }, [])

    const fetchReportData = async () => {
        setLoading(true)
        try {
            // Fetch data based on user role
            const tasksEndpoint = isElevated ? '/tasks?size=1000' : `/tasks/my-tasks?userId=${user.id}&size=1000`
            const logsEndpoint = isElevated ? '/time-logs?size=1000' : `/time-logs?userId=${user.id}&size=1000`

            const requests = [api.get(tasksEndpoint), api.get(logsEndpoint)]

            // Only fetch dashboard stats for elevated users
            if (isElevated) {
                requests.unshift(api.get('/dashboard/stats'))
            }

            const results = await Promise.all(requests)

            let stats = {}
            let tasks = []
            let logs = []

            if (isElevated) {
                stats = results[0].data
                tasks = results[1].data.content || results[1].data || []
                logs = results[2].data.content || results[2].data || []
            } else {
                tasks = results[0].content || results[0].data || []
                logs = results[1].data.content || results[1].data || []
                // Calculate stats from user's own data
                stats = {
                    totalTasks: tasks.length,
                    completedTasks: tasks.filter(t => t.status === 'DONE').length,
                    totalMinutesLogged: logs.reduce((sum, log) => sum + (log.minutes || 0), 0),
                    activeProjects: [...new Set(tasks.map(t => t.project?.id))].filter(Boolean).length
                }
            }

            // Calculate task distribution using actual counts
            const totalTasks = stats.totalTasks || tasks.length || 1
            const done = stats.completedTasks || tasks.filter(t => t.status === 'DONE').length
            const inProgress = tasks.filter(t => t.status === 'IN_PROGRESS').length
            const todo = tasks.filter(t => t.status === 'TODO').length
            const other = totalTasks - done - inProgress - todo

            // Calculate hours logged per day of the week from actual time logs
            const weeklyHours = [0, 0, 0, 0, 0, 0, 0] // Mon-Sun
            logs.forEach(log => {
                if (log.loggedAt) {
                    const date = new Date(log.loggedAt)
                    const dayIndex = (date.getDay() + 6) % 7 // Convert Sunday=0 to Monday=0
                    weeklyHours[dayIndex] += (log.minutes || 0) / 60
                }
            })

            // Calculate max for percentage (for chart visualization)
            const maxHours = Math.max(...weeklyHours, 1)
            const weeklyPercentages = weeklyHours.map(h => Math.round((h / maxHours) * 100))

            // Use real stats from the dashboard endpoint
            const totalMinutes = stats.totalMinutesLogged || logs.reduce((acc, log) => acc + (log.minutes || 0), 0)
            const activeProjects = stats.activeProjects || 0
            const efficiency = totalTasks > 0 ? Math.round((done / totalTasks) * 100) : 0

            setData({
                projectCompletion: weeklyPercentages,
                weeklyHours: weeklyHours.map(h => Math.round(h * 10) / 10), // Round to 1 decimal
                taskDistribution: [
                    { label: 'Completed', value: totalTasks > 0 ? Math.round((done / totalTasks) * 100) : 0, color: '#10b981', count: done },
                    { label: 'In Progress', value: totalTasks > 0 ? Math.round((inProgress / totalTasks) * 100) : 0, color: '#f59e0b', count: inProgress },
                    { label: 'To Do', value: totalTasks > 0 ? Math.round((todo / totalTasks) * 100) : 0, color: '#6366f1', count: todo },
                    { label: 'Other', value: totalTasks > 0 ? Math.round((other / totalTasks) * 100) : 0, color: '#a855f7', count: other },
                ].filter(item => item.count > 0), // Only show non-zero categories
                summaryStats: {
                    totalHours: Math.floor(totalMinutes / 60),
                    activeProjects: activeProjects,
                    completedTasks: done,
                    efficiency: efficiency,
                    totalTasks: totalTasks,
                    totalUsers: stats.totalUsers || 0,
                    pendingTimeLogs: stats.pendingTimeLogs || 0
                }
            })
        } catch (err) {
            console.error('Failed to fetch report data', err)
        } finally {
            setLoading(false)
        }
    }

    const handlePrint = () => {
        window.print()
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <Loader2 className="animate-spin" size={48} color="var(--primary)" />
            </div>
        )
    }

    return (
        <>
            {/* Print-specific styles */}
            <style>{`
                @media print {
                    @page {
                        size: A4;
                        margin: 20mm;
                    }
                    
                    body {
                        background: white !important;
                        color: #1a1a1a !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    
                    body::before {
                        display: none !important;
                    }
                    
                    .sidebar, .navbar, .no-print, footer {
                        display: none !important;
                    }
                    
                    .main-layout {
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    
                    .content-area {
                        padding: 0 !important;
                        margin: 0 !important;
                    }
                    
                    .print-container {
                        background: white !important;
                        padding: 0 !important;
                    }
                    
                    .print-header {
                        display: flex !important;
                        border-bottom: 3px solid #6366f1 !important;
                        padding-bottom: 20px !important;
                        margin-bottom: 30px !important;
                    }
                    
                    .stat-card, .print-card {
                        background: #f8fafc !important;
                        border: 1px solid #e2e8f0 !important;
                        box-shadow: none !important;
                        border-radius: 12px !important;
                        page-break-inside: avoid !important;
                    }
                    
                    .stats-grid {
                        display: grid !important;
                        grid-template-columns: repeat(4, 1fr) !important;
                        gap: 16px !important;
                    }
                    
                    .chart-container {
                        page-break-inside: avoid !important;
                    }
                    
                    h1, h2, h3, p, span {
                        color: #1a1a1a !important;
                    }
                    
                    .text-muted-print {
                        color: #64748b !important;
                    }
                }
            `}</style>

            <div className="animate-fade-in print-container">
                {/* Print Header - Only visible in print */}
                <div className="print-header" style={{ display: 'none', alignItems: 'center', justifyContent: 'space-between' }}>
                    <div>
                        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#6366f1', marginBottom: '0.5rem' }}>
                            ProjectX Reports
                        </h1>
                        <p style={{ color: '#64748b', fontSize: '0.9rem' }}>
                            {isElevated ? 'Team Performance Analytics' : 'Personal Performance Report'}
                        </p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <p style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                            <Calendar size={14} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            {reportDate}
                        </p>
                        <p style={{ color: '#64748b', fontSize: '0.85rem' }}>
                            <User size={14} style={{ display: 'inline', marginRight: '0.5rem' }} />
                            Generated by: {user?.firstName} {user?.lastName}
                        </p>
                    </div>
                </div>

                {/* Screen Header */}
                <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                    <div>
                        <h1 style={{ fontSize: '2.5rem', fontWeight: 800 }}>{isElevated ? 'Analytics & Reports' : 'My Reports'}</h1>
                        <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                            {isElevated ? 'Real-time performance metrics and team productivity insights.' : 'Your personal performance and task completion insights.'}
                        </p>
                    </div>
                    <Button variant="secondary" icon={Download} style={{ width: 'auto' }} onClick={handlePrint}>
                        Export PDF
                    </Button>
                </div>

                {/* Report Title for Print */}
                <div style={{ display: 'none' }} className="print-only">
                    <div style={{
                        background: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
                        padding: '2rem',
                        borderRadius: '16px',
                        marginBottom: '2rem',
                        color: 'white'
                    }}>
                        <h1 style={{ fontSize: '1.75rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                            {isElevated ? 'Team Analytics Report' : 'Personal Performance Report'}
                        </h1>
                        <p style={{ opacity: 0.9 }}>Generated on {reportDate}</p>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="stats-grid" style={{ marginBottom: '2rem' }}>
                    <div className="stat-card print-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{
                                background: 'rgba(99, 102, 241, 0.1)',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                color: '#6366f1'
                            }}>
                                <Clock size={24} />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Total Hours
                                </p>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data.summaryStats.totalHours}h</h3>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Billable time tracked</div>
                    </div>

                    <div className="stat-card print-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{
                                background: 'rgba(16, 185, 129, 0.1)',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                color: '#10b981'
                            }}>
                                <CheckSquare size={24} />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Completed
                                </p>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data.summaryStats.completedTasks}</h3>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tasks finished</div>
                    </div>

                    <div className="stat-card print-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{
                                background: 'rgba(245, 158, 11, 0.1)',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                color: '#f59e0b'
                            }}>
                                <Briefcase size={24} />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Projects
                                </p>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data.summaryStats.activeProjects}</h3>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Active projects</div>
                    </div>

                    <div className="stat-card print-card" style={{ padding: '1.5rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                            <div style={{
                                background: 'rgba(168, 85, 247, 0.1)',
                                padding: '0.75rem',
                                borderRadius: '12px',
                                color: '#a855f7'
                            }}>
                                <TrendingUp size={24} />
                            </div>
                            <div>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                    Efficiency
                                </p>
                                <h3 style={{ fontSize: '1.75rem', fontWeight: 800 }}>{data.summaryStats.efficiency}%</h3>
                            </div>
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Task completion rate</div>
                    </div>
                </div>

                {/* Charts Section */}
                <div className="chart-container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
                    {/* Weekly Hours Chart */}
                    <div className="stat-card print-card" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ background: 'rgba(99, 102, 241, 0.1)', padding: '0.5rem', borderRadius: '10px', color: '#6366f1' }}>
                                    <BarChart3 size={18} />
                                </div>
                                Weekly Hours Logged
                            </h3>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                {data.weeklyHours?.reduce((a, b) => a + b, 0).toFixed(1)}h total
                            </span>
                        </div>
                        <div style={{ height: '200px', display: 'flex', alignItems: 'end', gap: '0.75rem', padding: '0 0.5rem' }}>
                            {data.projectCompletion.map((h, i) => (
                                <div key={i} style={{
                                    flex: 1,
                                    background: 'rgba(99, 102, 241, 0.08)',
                                    borderRadius: '8px 8px 0 0',
                                    position: 'relative',
                                    height: '100%'
                                }} title={`${data.weeklyHours?.[i] || 0}h logged`}>
                                    <motion.div
                                        initial={{ height: 0 }}
                                        animate={{ height: `${h}%` }}
                                        transition={{ duration: 1, delay: i * 0.1 }}
                                        style={{
                                            position: 'absolute',
                                            bottom: 0,
                                            left: 0,
                                            width: '100%',
                                            background: 'linear-gradient(to top, #6366f1, #a855f7)',
                                            borderRadius: '8px 8px 0 0',
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            justifyContent: 'center',
                                            paddingTop: '0.5rem',
                                            minHeight: data.weeklyHours?.[i] > 0 ? '30px' : '0'
                                        }}
                                    >
                                        {data.weeklyHours?.[i] > 0 && (
                                            <span style={{ fontSize: '0.65rem', fontWeight: 700, color: 'white' }}>
                                                {data.weeklyHours[i]}h
                                            </span>
                                        )}
                                    </motion.div>
                                </div>
                            ))}
                        </div>
                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            marginTop: '1rem',
                            padding: '0.75rem',
                            background: 'rgba(255,255,255,0.02)',
                            borderRadius: '8px',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            color: 'var(--text-muted)',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em'
                        }}>
                            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                        </div>
                    </div>

                    {/* Task Distribution Chart */}
                    <div className="stat-card print-card" style={{ padding: '2rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                <div style={{ background: 'rgba(168, 85, 247, 0.1)', padding: '0.5rem', borderRadius: '10px', color: '#a855f7' }}>
                                    <PieChart size={18} />
                                </div>
                                Task Status Distribution
                            </h3>
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                                {data.summaryStats.totalTasks} total tasks
                            </span>
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                            {data.taskDistribution.map((item, i) => (
                                <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.875rem' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                                            <div style={{
                                                width: '12px',
                                                height: '12px',
                                                borderRadius: '4px',
                                                background: item.color
                                            }} />
                                            <span style={{ fontWeight: 600 }}>{item.label}</span>
                                            <span style={{
                                                fontSize: '0.75rem',
                                                color: 'var(--text-muted)',
                                                background: 'rgba(255,255,255,0.05)',
                                                padding: '0.125rem 0.5rem',
                                                borderRadius: '99px'
                                            }}>
                                                {item.count} tasks
                                            </span>
                                        </div>
                                        <span style={{ fontWeight: 800, fontSize: '1rem' }}>{item.value}%</span>
                                    </div>
                                    <div style={{ height: '10px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${item.value}%` }}
                                            transition={{ duration: 1, delay: i * 0.2 }}
                                            style={{
                                                height: '100%',
                                                background: `linear-gradient(90deg, ${item.color}, ${item.color}88)`,
                                                borderRadius: '99px',
                                                boxShadow: `0 0 15px ${item.color}44`
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Report Footer for Print */}
                <div style={{
                    marginTop: '3rem',
                    paddingTop: '1.5rem',
                    borderTop: '1px solid var(--border)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.75rem',
                    color: 'var(--text-muted)'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <FileText size={14} />
                        <span>ProjectX Analytics Report</span>
                    </div>
                    <div>Generated on {reportDate}</div>
                </div>
            </div>
        </>
    )
}

export default Reports
