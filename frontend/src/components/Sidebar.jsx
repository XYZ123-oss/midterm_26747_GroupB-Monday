import React from 'react'
import { NavLink } from 'react-router-dom'
import {
    LayoutDashboard,
    Briefcase,
    CheckSquare,
    Users,
    Building2,
    Clock,
    BarChart3,
    LogOut,
    Zap,
    Shield,
    Settings,
    MapPin
} from 'lucide-react'
import Button from './Button'

const Sidebar = () => {
    const user = JSON.parse(localStorage.getItem('user'))
    const isAdmin = user?.role === 'ADMIN'
    const isManager = user?.role === 'MANAGER'
    const isStaff = isAdmin || isManager

    const menuItems = [
        { icon: <LayoutDashboard size={20} />, label: 'Dashboard', path: '/' },
        { icon: <Briefcase size={20} />, label: 'Projects', path: '/projects' },
        { icon: <CheckSquare size={20} />, label: 'Tasks', path: '/tasks' },
        { icon: <Building2 size={20} />, label: 'Companies', path: '/companies', staffOnly: true },
        { icon: <Clock size={20} />, label: 'Time Logs', path: '/time-logs' },
        { icon: <Users size={20} />, label: 'Team Management', path: '/users', adminOnly: true },
        { icon: <BarChart3 size={20} />, label: 'Reports', path: '/reports' },
        { icon: <MapPin size={20} />, label: 'Locations', path: '/locations' },
        { icon: <Settings size={20} />, label: 'Settings', path: '/settings' },
    ]

    const handleLogout = () => {
        localStorage.removeItem('user')
        localStorage.removeItem('token')
        window.location.href = '/login'
    }

    const getRoleBadge = () => {
        if (isAdmin) return { label: 'Admin Mode', icon: <Shield size={16} className="text-primary" /> }
        if (isManager) return { label: 'Manager View', icon: <Briefcase size={16} className="text-warning" /> }
        return { label: 'User Portal', icon: <Users size={16} className="text-secondary" /> }
    }

    const badge = getRoleBadge()

    return (
        <aside style={{
            width: '280px',
            background: 'var(--background)',
            borderRight: '1px solid var(--border)',
            display: 'flex',
            flexDirection: 'column',
            height: '100vh',
            position: 'sticky',
            top: 0,
            zIndex: 60
        }}>
            <div style={{ padding: '2.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Zap className="logo-accent" size={32} fill="currentColor" />
                <h1 className="logo-text" style={{ fontSize: '1.75rem' }}>Project<span className="logo-accent">X</span></h1>
            </div>

            <div style={{ padding: '0 2.5rem 1.5rem' }}>
                <div style={{
                    padding: '0.75rem 1rem',
                    background: 'rgba(255,255,255,0.03)',
                    borderRadius: '12px',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.75rem'
                }}>
                    {badge.icon}
                    <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        {badge.label}
                    </span>
                </div>
            </div>

            <nav style={{
                flex: 1,
                padding: '0 1.25rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.5rem',
                overflowY: 'auto',
                overflowX: 'hidden',
                minHeight: 0
            }}>
                {menuItems.map((item) => {
                    if (item.adminOnly && !isAdmin) return null
                    if (item.staffOnly && !isStaff) return null
                    return (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            style={({ isActive }) => ({
                                display: 'flex',
                                alignItems: 'center',
                                gap: '1rem',
                                padding: '1rem 1.25rem',
                                borderRadius: '16px',
                                textDecoration: 'none',
                                fontSize: '0.9375rem',
                                fontWeight: 600,
                                transition: 'all 0.3s ease',
                                color: isActive ? 'var(--primary)' : 'var(--text-muted)',
                                background: isActive ? 'rgba(99, 102, 241, 0.08)' : 'transparent',
                                boxShadow: isActive ? 'inset 0 0 0 1px rgba(99, 102, 241, 0.1)' : 'none',
                                flexShrink: 0
                            })}
                        >
                            {item.icon}
                            <span>{item.label}</span>
                        </NavLink>
                    )
                })}
            </nav>

            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)' }}>
                <Button
                    variant="logout"
                    onClick={handleLogout}
                    icon={LogOut}
                >
                    Logout
                </Button>
            </div>
        </aside>
    )
}

export default Sidebar
