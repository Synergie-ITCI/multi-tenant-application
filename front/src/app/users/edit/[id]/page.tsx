'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

export default function EditUserPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params.id
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [formData, setFormData] = useState({
    email: '',
    full_name: '',
    status: 'Active',
    change_password: false,
    new_password: '',
    confirm_password: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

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
        setFormData({
          email: data.email,
          full_name: data.full_name,
          status: data.status,
          change_password: false,
          new_password: '',
          confirm_password: '',
        })
      }
    } catch (error) {
      console.error('Failed to load user:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required'
    }

    if (formData.change_password) {
      if (!formData.new_password) {
        newErrors.new_password = 'New password is required'
      } else if (formData.new_password.length < 8) {
        newErrors.new_password = 'Password must be at least 8 characters'
      }

      if (formData.new_password !== formData.confirm_password) {
        newErrors.confirm_password = 'Passwords do not match'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    const newValue = type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    
    setFormData(prev => ({ ...prev, [name]: newValue }))
    
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('access_token')
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      
      const updateData: any = {
        email: formData.email,
        full_name: formData.full_name,
        status: formData.status,
      }
      
      // Only include password if changing
      if (formData.change_password && formData.new_password) {
        updateData.password = formData.new_password
      }
      
      const response = await fetch(`${API_URL}/users/${userId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        router.push('/users')
      } else {
        const error = await response.json()
        alert(error.detail || 'Failed to update user')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Failed to update user:', error)
      alert('Failed to update user')
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/users')
  }

  if (!isAuthenticated) {
    return null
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
                <li className="breadcrumb-item active" aria-current="page">Edit User</li>
              </ol>
            </nav>
            <h1 className="h2 mb-0">Edit User</h1>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8 col-xl-6">
            {isLoading ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4 text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 mb-0">Loading user data...</p>
                </div>
              </div>
            ) : (
              <>
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                      <div className="mb-3">
                        <label htmlFor="full_name" className="form-label fw-semibold">
                          Full Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.full_name ? 'is-invalid' : ''}`}
                          id="full_name"
                          name="full_name"
                          value={formData.full_name}
                          onChange={handleChange}
                          placeholder="Enter full name"
                        />
                        {errors.full_name && (
                          <div className="invalid-feedback">{errors.full_name}</div>
                        )}
                      </div>

                      <div className="mb-3">
                        <label htmlFor="email" className="form-label fw-semibold">
                          Email <span className="text-danger">*</span>
                        </label>
                        <input
                          type="email"
                          className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                          id="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="user@example.com"
                        />
                        {errors.email && (
                          <div className="invalid-feedback">{errors.email}</div>
                        )}
                      </div>

                      <div className="mb-3">
                        <label htmlFor="status" className="form-label fw-semibold">
                          Status
                        </label>
                        <select
                          className="form-select"
                          id="status"
                          name="status"
                          value={formData.status}
                          onChange={handleChange}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                          <option value="Pending">Pending</option>
                        </select>
                      </div>

                      <hr className="my-4" />

                      <div className="mb-3">
                        <div className="form-check">
                          <input
                            className="form-check-input"
                            type="checkbox"
                            id="change_password"
                            name="change_password"
                            checked={formData.change_password}
                            onChange={handleChange}
                          />
                          <label className="form-check-label fw-semibold" htmlFor="change_password">
                            Change Password
                          </label>
                        </div>
                      </div>

                      {formData.change_password && (
                        <>
                          <div className="mb-3">
                            <label htmlFor="new_password" className="form-label fw-semibold">
                              New Password <span className="text-danger">*</span>
                            </label>
                            <input
                              type="password"
                              className={`form-control ${errors.new_password ? 'is-invalid' : ''}`}
                              id="new_password"
                              name="new_password"
                              value={formData.new_password}
                              onChange={handleChange}
                              placeholder="Enter new password"
                            />
                            <small className="form-text text-muted">
                              Minimum 8 characters
                            </small>
                            {errors.new_password && (
                              <div className="invalid-feedback">{errors.new_password}</div>
                            )}
                          </div>

                          <div className="mb-3">
                            <label htmlFor="confirm_password" className="form-label fw-semibold">
                              Confirm Password <span className="text-danger">*</span>
                            </label>
                            <input
                              type="password"
                              className={`form-control ${errors.confirm_password ? 'is-invalid' : ''}`}
                              id="confirm_password"
                              name="confirm_password"
                              value={formData.confirm_password}
                              onChange={handleChange}
                              placeholder="Confirm new password"
                            />
                            {errors.confirm_password && (
                              <div className="invalid-feedback">{errors.confirm_password}</div>
                            )}
                          </div>
                        </>
                      )}

                      <div className="d-flex gap-2 mt-4">
                        <button
                          type="submit"
                          className="btn btn-primary"
                          disabled={isSubmitting}
                        >
                          {isSubmitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-circle me-2"></i>
                              Update User
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          className="btn btn-outline-secondary"
                          onClick={handleCancel}
                          disabled={isSubmitting}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                </div>

                <div className="alert alert-info mt-3" role="alert">
                  <i className="bi bi-info-circle me-2"></i>
                  <strong>Note:</strong> Leave password fields empty to keep the current password. This is a demo form.
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
