import React from 'react'
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

export interface SidebarItem {
    label: string
    to: string
    icon?: React.ReactNode
    badge?: string | number
}

export interface SidebarProps {
    items?: SidebarItem[]
    collapsed?: boolean
    onToggle?: () => void
    title?: string
}

export const Sidebar: React.FC<SidebarProps> = ({
    items = [],
    collapsed = false,
    onToggle,
    title,
}) => {
    return (
        <aside className={`ccm-sidebar ${collapsed ? 'collapsed' : ''}`} aria-label="Sidebar navigation">
            <div className="ccm-sidebar-header">
                {!collapsed && (
                    <span className="ccm-sidebar-title">{title || 'Menu'}</span>
                )}
                {onToggle && (
                    <button
                        type="button"
                        className="ccm-sidebar-toggle-btn"
                        onClick={onToggle}
                        title={collapsed ? 'Expand menu' : 'Collapse menu'}
                        aria-label={collapsed ? 'Expand menu' : 'Collapse menu'}
                    >
                        {collapsed ? '▶' : '◀'}
                    </button>
                )}
            </div>

            <nav className="ccm-sidebar-nav">
                <ul className="ccm-sidebar-list">
                    {items.map((item) => (
                        <li key={item.to} className="ccm-sidebar-item">
                            <NavLink
                                to={item.to}
                                end={item.to === '/'}
                                className={({ isActive }) =>
                                    `ccm-sidebar-link ${isActive ? 'active' : ''}`
                                }
                                title={collapsed ? item.label : undefined}
                            >
                                <span className="ccm-sidebar-bullet">›</span>
                                {!collapsed && (
                                    <span className="ccm-sidebar-label">{item.label}</span>
                                )}
                                {!collapsed && item.badge !== undefined && (
                                    <span className="ccm-sidebar-badge">{item.badge}</span>
                                )}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    )
}

export default Sidebar
