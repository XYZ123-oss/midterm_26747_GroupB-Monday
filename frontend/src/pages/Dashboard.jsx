import React, { useState, useEffect } from 'react'
import {
    Briefcase,
    CheckSquare,
    Users,
    TrendingUp,
    Clock,
    AlertCircle,
    Loader2,
    Shield,
    Activity,
    Database,
    User,
    ClipboardList,
    CheckCircle2
} from 'lucide-react'
import { motion } from 'framer-motion'
import api from '../services/api'

const StatCard = ({ icon, label, value, trend, color, subtitle }) => (
    <motion.div
        whileHover={{ y: -5 }}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="stat-card"
        style={{ position: 'relative', overflow: 'hidden' }}
    >
        <div style={{
            position: 'absolute',
            top: '-10%',
            right: '-10%',
            width: '120px',
            height: '120px',
            background: `var(--${color})`,
            opacity: 0.03,
            borderRadius: '50%',
            pointerEvents: 'none'
        }} />

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
            <div style={{
                padding: '0.75rem',
                borderRadius: '14px',
                background: `rgba(var(--${color}-rgb), 0.1)`,
                color: `var(--${color})`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 8px 16px -4px rgba(var(--${color}-rgb), 0.2)`
            }}>
                {icon}
            </div>
            {trend && (
                <span className="badge badge-success" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <TrendingUp size={12} />
                    {trend}
                </span>
            )}
        </div>
        <div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: 600 }}>{label}</p>
            <h3 style={{ fontSize: '2.25rem', fontWeight: 800, marginTop: '0.5rem', letterSpacing: '-0.02em' }}>{value}</h3>
            {subtitle && <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{subtitle}</p>}
        </div>
    </motion.div>
)

const Dashboard = () => {
    const user = JSON.parse(localStorage.getItem('user'))
    const isAdmin = user?.role === 'ADMIN'
    const isManager = user?.role === 'MANAGER'
    const isElevated = isAdmin || isManager

    const [stats, setStats] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
        // Refresh every 30 seconds for "real-time" feel
        const interval = setInterval(fetchDashboardData, 30000)
        return () => clearInterval(interval)
    }, [])

    const fetchDashboardData = async () => {
        try {
            if (isElevated) {
                // Admins and Managers see global stats
                const statsRes = await api.get('/dashboard/stats')
                const s = statsRes.data

                setStats([
                    {
                        icon: <Briefcase size={24} />,
                        label: 'Active Projects',
                        value: s.activeProjects.toString(),
                        subtitle: `Out of ${s.totalProjects} total`,
                        color: 'primary'
                    },
                    {
                        icon: <CheckSquare size={24} />,
                        label: 'Tasks Completed',
                        value: s.completedTasks.toString(),
                        subtitle: `${Math.round((s.completedTasks / (s.totalTasks || 1)) * 100)}% completion rate`,
                        color: 'success'
                    },
                    {
                        icon: <Users size={24} />,
                        label: 'Team Members',
                        value: s.totalUsers.toString(),
                        subtitle: 'Active workforce',
                        color: 'secondary'
                    },
                    {
                        icon: <Clock size={24} />,
                        label: 'Logged Hours',
                        value: Math.floor(s.totalMinutesLogged / 60).toLocaleString(),
                        subtitle: 'Total billable time',
                        color: 'warning'
                    },
                ])
            } else {
                // Regular users see their own stats
                const [tasksRes, logsRes, projectsRes] = await Promise.all([
                    api.get(`/tasks/my-tasks?userId=${user.id}&size=1000`),
                    api.get(`/time-logs?userId=${user.id}&size=1000`),
                    api.get(`/projects/my-projects?userId=${user.id}&size=1000`)
                ])

                const tasks = tasksRes.data.content || tasksRes.data || []
                const logs = logsRes.data.content || logsRes.data || []
                // Handle paginated response for projects
                const projects = projectsRes.data.content || projectsRes.data || []
                const projectCount = projectsRes.data.totalElements || projects.length

                const completedTasks = tasks.filter(t => t.status === 'DONE').length
                const totalMinutes = logs.reduce((sum, log) => sum + (log.minutes || 0), 0)

                setStats([
                    { icon: <Briefcase size={24} />, label: 'My Projects', value: projectCount.toString(), subtitle: 'Projects assigned to you', color: 'primary' },
                    { icon: <CheckSquare size={24} />, label: 'Tasks Completed', value: completedTasks.toString(), subtitle: `${tasks.length} total tasks`, color: 'success' },
                    { icon: <Activity size={24} />, label: 'Pending Tasks', value: (tasks.length - completedTasks).toString(), subtitle: 'Tasks to complete', color: 'warning' },
                    { icon: <Clock size={24} />, label: 'Hours Logged', value: Math.floor(totalMinutes / 60).toString(), subtitle: `${totalMinutes % 60} minutes`, color: 'secondary' },
                ])
            }
        } catch (err) {
            console.error('Failed to fetch dashboard data', err)
            // Set fallback stats
            setStats([
                { icon: <Briefcase size={24} />, label: 'My Projects', value: '-', color: 'primary' },
                { icon: <CheckSquare size={24} />, label: 'My Tasks', value: '-', color: 'warning' },
                { icon: <Activity size={24} />, label: 'Status', value: 'Active', color: 'success' },
                { icon: <Clock size={24} />, label: 'My Hours', value: '-', color: 'secondary' },
            ])
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
                <Loader2 className="animate-spin" size={48} color="var(--primary)" />
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '2.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                <div>
                    <h1 style={{ fontSize: '2.5rem', fontWeight: 800, letterSpacing: '-0.03em' }}>
                        {isAdmin ? 'Admin Dashboard' : isManager ? 'Management Console' : 'My Workspace'}
                    </h1>
                    <p style={{ color: 'var(--text-muted)', marginTop: '0.5rem', fontSize: '1.1rem' }}>
                        {isAdmin ? "System-wide overview and resource management." :
                            isManager ? "Project oversight and team performance tracking." :
                                `Welcome back, ${user?.firstName}! Here's your focus for today.`}
                    </p>
                </div>
                <div className="badge" style={{
                    padding: '0.75rem 1.25rem',
                    background: isAdmin ? 'rgba(99, 102, 241, 0.1)' : isManager ? 'rgba(245, 158, 11, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                    color: isAdmin ? 'var(--primary)' : isManager ? 'var(--warning)' : 'var(--secondary)',
                    border: '1px solid currentColor',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    borderRadius: '12px'
                }}>
                    {isAdmin ? <Shield size={14} /> : isManager ? <Briefcase size={14} /> : <User size={14} />}
                    {user?.role} Access
                </div>
            </div>

            <div className="stats-grid">
                {stats.map((stat, i) => (
                    <StatCard key={i} {...stat} />
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: isElevated ? '2fr 1fr' : '1fr 1fr', gap: '1.5rem', marginTop: '1.5rem' }}>
                <div className="stat-card" style={{ padding: '2rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Activity size={20} className="text-primary" />
                            {isElevated ? 'Operational Activity' : 'My Recent Tasks'}
                        </h3>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>Live Updates</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        {[1, 2, 3, 4].map((_, i) => (
                            <div key={i} style={{ display: 'flex', gap: '1.25rem', position: 'relative' }}>
                                {i < 3 && <div style={{ position: 'absolute', left: '4px', top: '20px', bottom: '-20px', width: '2px', background: 'var(--border)' }} />}
                                <div style={{
                                    width: '10px',
                                    height: '10px',
                                    borderRadius: '50%',
                                    background: isElevated ? 'var(--primary)' : 'var(--secondary)',
                                    marginTop: '6px',
                                    zIndex: 1,
                                    boxShadow: `0 0 10px ${isElevated ? 'var(--primary-glow)' : 'rgba(168, 85, 247, 0.4)'}`
                                }} />
                                <div>
                                    <p style={{ fontSize: '0.9375rem', fontWeight: 600 }}>
                                        {isElevated ? 'New project milestone reached: Website Redesign' : 'Updated status on Website Redesign'}
                                    </p>
                                    <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>{i + 1} hour{i > 0 ? 's' : ''} ago</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {isAdmin ? (
                    <div className="stat-card" style={{ padding: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Database size={20} className="text-warning" />
                            System Health
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', fontWeight: 700 }}>
                                    <span>API Latency</span>
                                    <span style={{ color: 'var(--success)' }}>24ms</span>
                                </div>
                                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '15%' }}
                                        style={{ height: '100%', background: 'var(--success)' }}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', fontWeight: 700 }}>
                                    <span>Database Load</span>
                                    <span style={{ color: 'var(--warning)' }}>42%</span>
                                </div>
                                <div style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '99px', overflow: 'hidden' }}>
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '42%' }}
                                        style={{ height: '100%', background: 'var(--warning)' }}
                                    />
                                </div>
                            </div>

                            <div style={{
                                padding: '1.25rem',
                                background: 'rgba(16, 185, 129, 0.08)',
                                border: '1px solid rgba(16, 185, 129, 0.15)',
                                borderRadius: '20px',
                                display: 'flex',
                                gap: '1rem',
                                color: 'var(--success)'
                            }}>
                                <Shield size={20} />
                                <div>
                                    <p style={{ fontSize: '0.8125rem', fontWeight: 800 }}>Security: Active</p>
                                    <p style={{ fontSize: '0.75rem', marginTop: '0.25rem', opacity: 0.8 }}>All systems operational.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="stat-card" style={{ padding: '2rem' }}>
                        <h3 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <TrendingUp size={20} className="text-success" />
                            {isManager ? 'Team Productivity' : 'My Productivity'}
                        </h3>
                        <div style={{ height: '180px', display: 'flex', alignItems: 'end', gap: '0.75rem' }}>
                            {[30, 60, 45, 80, 55, 90, 70].map((h, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ height: 0 }}
                                    animate={{ height: `${h}%` }}
                                    transition={{ delay: i * 0.1 }}
                                    style={{
                                        flex: 1,
                                        background: 'rgba(16, 185, 129, 0.1)',
                                        borderRadius: '6px',
                                        position: 'relative'
                                    }}
                                >
                                    <div style={{
                                        position: 'absolute', bottom: 0, left: 0, width: '100%',
                                        height: '100%', background: 'var(--success)', borderRadius: '6px',
                                        opacity: 0.3
                                    }} />
                                </motion.div>
                            ))}
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', fontSize: '0.65rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                            <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

export default Dashboard
