import React from 'react'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import Footer from './Footer'

const Layout = ({ children, onSearchClick }) => {
    return (
        <div className="main-layout">
            <Sidebar />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                <Navbar onSearchClick={onSearchClick} />
                <main className="content-area">
                    {children}
                </main>
                <Footer />
            </div>
        </div>
    )
}

export default Layout
