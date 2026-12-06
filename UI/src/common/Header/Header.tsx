import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import NavItem from '../NavItem/NavItem'
import { useAuth } from '../../context/AuthContext'
import './Header.css'

export interface HeaderLink {
    label: string
    to: string
}

export interface ProductItem {
    id?: number
    code: string
    name: string
    description?: string
    baseUrl: string
    icon?: string
}

const CCM_API_BASE = import.meta.env.VITE_CCM_API_BASE || '/api/ccm'

const FALLBACK_PRODUCTS: ProductItem[] = [
    { code: 'CCM', name: 'CCM Portal', description: 'Core identity & shared UI', baseUrl: '/', icon: '🏠' },
    { code: 'HEALTHCHECK', name: 'HealthChecker', description: 'Container & image health', baseUrl: '/healthchecker/', icon: '🩺' },
    { code: 'SUBSCRIPTION', name: 'Subscriptions', description: 'Event rules & templates', baseUrl: '/subscription/', icon: '🔔' },
]

interface HeaderProps {
    title?: string
    links?: HeaderLink[]
}

const defaultLinks: HeaderLink[] = [
    { label: 'Login', to: '/login' },
    { label: 'Register', to: '/register' },
]

const Header = ({ title = 'CCM', links = defaultLinks }: HeaderProps) => {
    const { user, isAuthenticated, logout } = useAuth()
    const navigate = useNavigate()
    const [timeZone, setTimeZone] = useState('')
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const [isSwitcherOpen, setIsSwitcherOpen] = useState(false)
    const [products, setProducts] = useState<ProductItem[]>(FALLBACK_PRODUCTS)
    const profileRef = useRef<HTMLDivElement>(null)
    const switcherRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        try {
            const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
            setTimeZone(tz)
        } catch {
            setTimeZone('UTC')
        }
    }, [])

    useEffect(() => {
        let cancelled = false
        fetch(`${CCM_API_BASE}/products`)
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error(`HTTP ${res.status}`))))
            .then((data) => {
                if (!cancelled && Array.isArray(data) && data.length > 0) {
                    setProducts(data)
                }
            })
            .catch(() => {
                // Keep fallback products if CCM backend is unreachable
            })
        return () => {
            cancelled = true
        }
    }, [])

    // Close popups on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false)
            }
            if (switcherRef.current && !switcherRef.current.contains(event.target as Node)) {
                setIsSwitcherOpen(false)
            }
        }
        if (isMenuOpen || isSwitcherOpen) {
            document.addEventListener('mousedown', handleClickOutside)
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside)
        }
    }, [isMenuOpen, isSwitcherOpen])

    const isProductActive = (baseUrl: string) => {
        const path = typeof window !== 'undefined' ? window.location.pathname : '/'
        if (baseUrl === '/') {
            return !path.startsWith('/healthchecker') && !path.startsWith('/subscription')
        }
        return path.startsWith(baseUrl.replace(/\/$/, ''))
    }

    const handleProductSelect = (product: ProductItem) => {
        setIsSwitcherOpen(false)
        window.location.assign(product.baseUrl)
    }

    const handleLogout = () => {
        setIsMenuOpen(false)
        logout()
        navigate('/login')
    }

    const toggleMenu = () => {
        setIsMenuOpen((prev) => !prev)
    }

    // Name and initial calculation
    const initial = (user?.username?.[0] || 'U').toUpperCase()
    const fullName = [user?.firstName, user?.lastName].filter(Boolean).join(' ') || user?.username || 'User'

    return (
        <header className="app-header">
            <div className="app-header-left">
                <Link to="/" className="app-header-title">{title}</Link>
            </div>

            <nav className="app-header-nav">
                <div className="app-switcher-wrapper" ref={switcherRef}>
                    <button
                        type="button"
                        className="app-switcher-btn"
                        onClick={() => setIsSwitcherOpen((prev) => !prev)}
                        aria-expanded={isSwitcherOpen}
                        aria-haspopup="true"
                        title="Switch application"
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                            <rect x="1" y="1" width="3.5" height="3.5" rx="0.5" />
                            <rect x="6.25" y="1" width="3.5" height="3.5" rx="0.5" />
                            <rect x="11.5" y="1" width="3.5" height="3.5" rx="0.5" />
                            <rect x="1" y="6.25" width="3.5" height="3.5" rx="0.5" />
                            <rect x="6.25" y="6.25" width="3.5" height="3.5" rx="0.5" />
                            <rect x="11.5" y="6.25" width="3.5" height="3.5" rx="0.5" />
                            <rect x="1" y="11.5" width="3.5" height="3.5" rx="0.5" />
                            <rect x="6.25" y="11.5" width="3.5" height="3.5" rx="0.5" />
                            <rect x="11.5" y="11.5" width="3.5" height="3.5" rx="0.5" />
                        </svg>
                    </button>

                    {isSwitcherOpen && (
                        <div className="app-switcher-popup" role="menu">
                            <div className="app-switcher-header">Products</div>
                            <div className="app-switcher-grid">
                                {products.map((product) => {
                                    const active = isProductActive(product.baseUrl)
                                    return (
                                        <button
                                            key={product.code}
                                            type="button"
                                            role="menuitem"
                                            className={`app-switcher-item ${active ? 'active' : ''}`}
                                            onClick={() => handleProductSelect(product)}
                                            title={product.description || product.name}
                                        >
                                            <span className="app-switcher-icon">{product.icon || '📦'}</span>
                                            <span className="app-switcher-name">{product.name}</span>
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {isAuthenticated && user ? (
                    <div className="profile-section-wrapper" ref={profileRef}>
                        <button
                            type="button"
                            className="profile-trigger-btn"
                            onClick={toggleMenu}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="true"
                        >
                            <span className="profile-avatar-circle">{initial}</span>
                            <span className="profile-full-name">{fullName}</span>
                            <span className="profile-dropdown-arrow">{isMenuOpen ? '▲' : '▼'}</span>
                        </button>

                        {isMenuOpen && (
                            <div className="profile-popup-menu">
                                <div className="profile-popup-header">
                                    <div className="profile-popup-avatar">{initial}</div>
                                    <div className="profile-popup-userinfo">
                                        <div className="profile-popup-name">{fullName}</div>
                                        <div className="profile-popup-username">@{user.username}</div>
                                    </div>
                                </div>

                                <div className="profile-popup-divider" />

                                <div className="profile-popup-details">
                                    <div className="profile-popup-row">
                                        <span className="profile-row-label">Username</span>
                                        <span className="profile-row-value">{user.username}</span>
                                    </div>
                                    {(user.firstName || user.lastName) && (
                                        <div className="profile-popup-row">
                                            <span className="profile-row-label">Full Name</span>
                                            <span className="profile-row-value">{fullName}</span>
                                        </div>
                                    )}
                                    {user.email && (
                                        <div className="profile-popup-row">
                                            <span className="profile-row-label">Email</span>
                                            <span className="profile-row-value">{user.email}</span>
                                        </div>
                                    )}
                                    <div className="profile-popup-row">
                                        <span className="profile-row-label">Timezone</span>
                                        <span className="profile-row-value">🌐 {timeZone || 'UTC'}</span>
                                    </div>
                                </div>

                                <div className="profile-popup-divider" />

                                <div className="profile-popup-actions">
                                    <button
                                        type="button"
                                        className="btn-popup-logout"
                                        onClick={handleLogout}
                                    >
                                        Log Out
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                ) : (
                    links.map((link) => (
                        <NavItem key={link.to} label={link.label} to={link.to} />
                    ))
                )}
            </nav>
        </header>
    )
}

export default Header
