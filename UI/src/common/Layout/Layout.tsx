import { useState } from 'react'
import Header, { type HeaderLink } from '../Header/Header'
import Footer, { type FooterLink } from '../Footer/Footer'
import Sidebar, { type SidebarItem } from '../Sidebar/Sidebar'
import CCMStoreProvider from '../../store/CCMStoreProvider'
import { AuthProvider, useAuth } from '../../context/AuthContext'
import './Layout.css'

export interface LayoutProps {
    children: React.ReactNode
    title?: string
    headerLinks?: HeaderLink[]
    footerLinks?: FooterLink[]
    sidebarItems?: SidebarItem[]
    sidebarTitle?: string
    copyright?: string
}

const LayoutContent = ({
    children,
    title,
    headerLinks,
    footerLinks,
    sidebarItems,
    sidebarTitle,
    copyright,
}: LayoutProps) => {
    const { isAuthenticated } = useAuth()
    const [collapsed, setCollapsed] = useState(false)

    const showSidebar = Boolean(isAuthenticated && sidebarItems && sidebarItems.length > 0)

    return (
        <div className="app-layout">
            <Header title={title} links={headerLinks} />
            <div className="app-layout-body">
                {showSidebar && (
                    <Sidebar
                        items={sidebarItems}
                        collapsed={collapsed}
                        onToggle={() => setCollapsed((prev) => !prev)}
                        title={sidebarTitle}
                    />
                )}
                <main className="app-layout-main">{children}</main>
            </div>
            <Footer copyright={copyright} links={footerLinks} />
        </div>
    )
}

const Layout = (props: LayoutProps) => {
    return (
        <CCMStoreProvider>
            <AuthProvider>
                <LayoutContent {...props} />
            </AuthProvider>
        </CCMStoreProvider>
    )
}

export default Layout
export type { SidebarItem }
