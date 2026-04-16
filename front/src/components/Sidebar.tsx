'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function Sidebar() {
  const pathname = usePathname()

  const isActive = (path: string) => {
    return pathname === path ? 'active' : ''
  }

  const menuItems = [
    {
      title: 'Main',
      items: [
        { icon: 'bi-speedometer2', label: 'Dashboard', path: '/dashboard' },
      ]
    },
    {
      title: 'Management',
      items: [
        { icon: 'bi-building', label: 'Tenants', path: '/tenants' },
        { icon: 'bi-grid', label: 'Workspaces', path: '/workspaces' },
        { icon: 'bi-people', label: 'Users', path: '/users' },
      ]
    },
    {
      title: 'Settings',
      items: [
         { icon: 'bi-person-circle', label: 'Profile', path: '/profile' }
      ]
    }
  ]

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <Link href="/dashboard" className="brand">
          <i className="bi bi-speedometer2 me-2"></i>
          <span className="brand-text">Workspace</span>
        </Link>
      </div>

      <div className="sidebar-menu">
        {menuItems.map((section, index) => (
          <div key={index} className="menu-section">
            <div className="menu-title">{section.title}</div>
            <ul className="menu-list">
              {section.items.map((item, itemIndex) => (
                <li key={itemIndex}>
                  <Link 
                    href={item.path} 
                    className={`menu-item ${isActive(item.path)}`}
                  >
                    <i className={`bi ${item.icon} menu-icon`}></i>
                    <span className="menu-label">{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="user-info">
          <div className="sidebar-user-avatar">
            <i className="bi bi-person-circle"></i>
          </div>
          <div className="user-details">
            <div className="user-name">Admin User</div>
            <div className="user-role">Administrator</div>
          </div>
        </div>
      </div>
    </div>
  )
}
