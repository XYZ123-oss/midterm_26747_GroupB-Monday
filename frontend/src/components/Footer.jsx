import React from 'react'

const Footer = () => {
    return (
        <footer className="p-6 border-t border-border text-center text-text-muted text-sm">
            <p>&copy; {new Date().getFullYear()} Project X.</p>
        </footer>
    )
}

export default Footer
