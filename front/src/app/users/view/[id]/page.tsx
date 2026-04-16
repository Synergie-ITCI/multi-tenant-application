'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

interface UserDetails {
  id: number
  email: string
  full_name: string
  status: string
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export default function ViewUserPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [user, setUser] = useState<UserDetails | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      loadUserData()
    }
  }, [isAuthenticated])

  const loadUserData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      
      const response = await fetch(`${API_URL}/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setUser(data)
      }
    } catch (error) {
      console.error('Failed to load user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = () => {
    router.push(`/users/edit/${userId}`)
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = localStorage.getItem('access_token')
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
        
        const response = await fetch(`${API_URL}/users/${userId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (response.ok) {
          router.push('/users')
        } else {
          alert('Failed to delete user')
        }
      } catch (error) {
        console.error('Failed to delete user:', error)
        alert('Failed to delete user')
      }
    }
  }

  const handleBack = () => {
    router.push('/users')
  }

  if (!isAuthenticated) {
    return null
  }

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-success'
      case 'Inactive': return 'bg-secondary'
      case 'Pending': return 'bg-warning'
      default: return 'bg-secondary'
    }
  }

  return (
    <DashboardLayout>
      <div className="container-fluid p-4">
        <div className="row mb-4">
          <div className="col">
            <nav aria-label="breadcrumb">
              <ol className="breadcrumb">
                <li className="breadcrumb-item">
                  <a href="/dashboard" className="text-decoration-none">Dashboard</a>
                </li>
                <li className="breadcrumb-item">
                  <a href="/users" className="text-decoration-none">Users</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">View User</li>
              </ol>
            </nav>
            <div className="d-flex justify-content-between align-items-center">
              <h1 className="h2 mb-0">User Details</h1>
              <div className="btn-group">
                <button onClick={handleEdit} className="btn btn-success">
                  <i className="bi bi-pencil me-2"></i>
                  Edit
                </button>
                <button onClick={handleDelete} className="btn btn-danger">
                  <i className="bi bi-trash me-2"></i>
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8">
            {isLoading ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4 text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 mb-0">Loading user data...</p>
                </div>
              </div>
            ) : user ? (
              <>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Basic Information</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">User ID</label>
                        <p className="mb-0 fw-semibold">{user.id}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Status</label>
                        <p className="mb-0">
                          <span className={`badge ${getStatusBadgeClass(user.status)}`}>
                            {user.status}
                          </span>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Full Name</label>
                        <p className="mb-0 fw-semibold">{user.full_name}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Email</label>
                        <p className="mb-0">
                          <a href={`mailto:${user.email}`} className="text-decoration-none">
                            {user.email}
                          </a>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Activity</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-12">
                        <label className="text-muted small">Last Login</label>
                        <p className="mb-0">
                          {user.last_login_at ? (
                            <>
                              <i className="bi bi-clock-history me-2"></i>
                              {user.last_login_at}
                            </>
                          ) : (
                            <span className="text-muted">Never logged in</span>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Timestamps</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">Created At</label>
                        <p className="mb-0">{user.created_at}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Updated At</label>
                        <p className="mb-0">{user.updated_at}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4 bg-light">
                  <div className="card-body">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-shield-lock fs-4 text-muted me-3"></i>
                      <div>
                        <p className="mb-0 fw-semibold">Password</p>
                        <small className="text-muted">Password is securely hashed and cannot be displayed</small>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button onClick={handleBack} className="btn btn-outline-secondary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Users
                  </button>
                </div>
              </>
            ) : (
              <div className="alert alert-warning" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                User not found.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
