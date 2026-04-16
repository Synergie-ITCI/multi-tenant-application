'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { LoginService } from '@/app/lib/login.class'

export default function Navbar() {
  const router = useRouter()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('click', handleClickOutside)
    }
    return () => document.removeEventListener('click', handleClickOutside)
  }, [dropdownOpen])

  const handleLogout = () => {
    setDropdownOpen(false)
    LoginService.logout()
    router.push('/')
  }

  return (
    <nav className="navbar navbar-light bg-white border-bottom shadow-sm top-nav">
      <div className="container-fluid d-flex justify-content-between align-items-center w-100 flex-nowrap">
        <div className="d-flex align-items-center flex-grow-1 me-3">
          <button className="btn btn-link d-md-none me-2 p-0" type="button" aria-label="Menu">
            <i className="bi bi-list fs-4"></i>
          </button>
          <form className="d-flex flex-grow-1 m-0" style={{ maxWidth: '500px' }}>
            <div className="input-group">
              <span className="input-group-text bg-white border-end-0">
                <i className="bi bi-search"></i>
              </span>
              <input
                className="form-control border-start-0"
                type="search"
                placeholder="Search..."
                aria-label="Search"
              />
            </div>
          </form>
        </div>

        <div className="d-flex align-items-center gap-2 flex-shrink-0">
          

          <div className="dropdown" ref={dropdownRef}>
            <button
              className={`btn btn-light dropdown-toggle d-flex align-items-center ${dropdownOpen ? 'show' : ''}`}
              type="button"
              id="userDropdown"
              aria-expanded={dropdownOpen}
              onClick={() => setDropdownOpen(!dropdownOpen)}
            >
              <div className="nav-user-avatar bg-primary text-white me-2">
                A
              </div>
              <span className="d-none d-md-inline">Admin User</span>
            </button>
            <ul
              className={`dropdown-menu dropdown-menu-end ${dropdownOpen ? 'show' : ''}`}
              aria-labelledby="userDropdown"
            >
              <li>
                <Link href="/profile" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <i className="bi bi-person me-2"></i>
                  Profile
                </Link>
              </li>
              <li>
                <Link href="/settings" className="dropdown-item" onClick={() => setDropdownOpen(false)}>
                  <i className="bi bi-gear me-2"></i>
                  Settings
                </Link>
              </li>
              <li><hr className="dropdown-divider" /></li>
              <li>
                <button type="button" className="dropdown-item text-danger" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right me-2"></i>
                  Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </nav>
  )
}
