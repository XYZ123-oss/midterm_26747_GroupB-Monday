import React from 'react'
import { Loader2 } from 'lucide-react'

const Button = ({
    children,
    onClick,
    type = 'button',
    variant = 'primary',
    size = 'md',
    className = '',
    disabled = false,
    loading = false,
    icon: Icon,
    style = {}
}) => {
    const baseStyles = 'btn flex items-center justify-center gap-2 transition-all duration-200'
    const variants = {
        primary: 'btn-primary',
        secondary: 'btn-secondary',
        success: 'bg-success text-white hover:bg-success/90 shadow-lg shadow-success/20',
        danger: 'bg-error text-white hover:bg-error/90 shadow-lg shadow-error/20',
        delete: 'btn-delete',
        logout: 'btn-logout',
        ghost: 'hover:bg-surface text-text-muted hover:text-text'
    }

    const sizes = {
        sm: { padding: '0.5rem 1rem', fontSize: '0.875rem', width: 'auto' },
        md: { padding: '1rem', fontSize: '1rem' },
        lg: { padding: '1.25rem 2rem', fontSize: '1.125rem' }
    }

    return (
        <button
            type={type}
            onClick={(e) => {
                console.log('Button clicked:', { variant, size, children });
                if (onClick) onClick(e);
            }}
            disabled={disabled || loading}
            className={`${baseStyles} ${variants[variant]} ${className} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
            style={{ ...sizes[size], ...style }}
        >
            {loading ? (
                <Loader2 className="animate-spin" size={18} />
            ) : (
                <>
                    {Icon && <Icon size={18} />}
                    {children}
                </>
            )}
        </button>
    )
}

export default Button
