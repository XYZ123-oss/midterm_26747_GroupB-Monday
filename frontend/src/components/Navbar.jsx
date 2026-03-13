import React from 'react'
import { Search, Settings as SettingsIcon } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import Button from './Button'

const Navbar = ({ onSearchClick }) => {
    const user = JSON.parse(localStorage.getItem('user'))
    const navigate = useNavigate()

    return (
        <nav className="navbar">
            <div className="flex items-center gap-4">
                <Button
                    variant="secondary"
                    onClick={onSearchClick}
                    className="navbar-search-btn"
                >
                    <Search size={18} />
                    <span>Search anything...</span>
                    <kbd className="navbar-kbd">Ctrl K</kbd>
                </Button>
            </div>

            <div className="flex items-center gap-6">
                <Button
                    variant="ghost"
                    onClick={() => navigate('/settings')}
                    className="navbar-icon-btn"
                >
                    <SettingsIcon size={20} />
                </Button>

                <div
                    onClick={() => navigate('/settings')}
                    className="navbar-user-section"
                >
                    <div style={{ textAlign: 'right' }}>
                        <p className="text-sm font-bold">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs text-muted font-semibold">{user?.role}</p>
                    </div>
                    <div className="navbar-avatar">
                        {user?.firstName?.[0]}{user?.lastName?.[0]}
                    </div>
                </div>
            </div>
        </nav>
    )
}

export default Navbar
