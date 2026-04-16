'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface ProfileData {
  id: number
  full_name: string
  email: string
  phone_number: string
  status: string
  last_login_at: string | null
  created_at: string
  updated_at: string | null
}

export default function ProfilePage() {
  const router = useRouter()
  const isAuthenticated = useAuthValidation()
  const [isEditing, setIsEditing] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [profileData, setProfileData] = useState<ProfileData | null>(null)
  const [apiError, setApiError] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    phone_number: '',
    current_password: '',
    new_password: '',
    confirm_password: ''
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    if (isAuthenticated) {
      loadProfileData()
    }
  }, [isAuthenticated])

  const loadProfileData = async () => {
    try {
      setIsLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      const response = await fetch(`${API_URL}/users/me`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setProfileData(data)
        setFormData({
          full_name: data.full_name,
          email: data.email,
          phone_number: data.phone_number,
          current_password: '',
          new_password: '',
          confirm_password: ''
        })
      } else if (response.status === 401) {
        setApiError('Authentication failed. Please login again.')
        // Redirect to login after a short delay
        setTimeout(() => {
          localStorage.removeItem('access_token')
          router.push('/')
        }, 2000)
      } else {
        setApiError(`Failed to load profile data (Status: ${response.status})`)
      }
    } catch (error) {
      console.error('Failed to load profile:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Full name is required'
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address'
    }

    if (!formData.phone_number.trim()) {
      newErrors.phone_number = 'Phone number is required'
    }

    // Only validate password fields if any password field is filled
    if (formData.current_password || formData.new_password || formData.confirm_password) {
      if (!formData.current_password) {
        newErrors.current_password = 'Current password is required to change password'
      }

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    if (!profileData) {
      return
    }

    setIsSubmitting(true)
    setSuccessMessage('')

    try {
      const token = localStorage.getItem('access_token')
      
      // Prepare update data
      const updateData: any = {
        full_name: formData.full_name,
        email: formData.email,
        phone_number: formData.phone_number,
      }

      // Add password if provided
      if (formData.new_password) {
        updateData.password = formData.new_password
      }

      const response = await fetch(`${API_URL}/users/${profileData.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      })

      if (response.ok) {
        const updatedData = await response.json()
        setProfileData(updatedData)
        setSuccessMessage('Profile updated successfully!')
        setIsEditing(false)
        
        // Clear password fields after successful update
        setFormData(prev => ({
          ...prev,
          current_password: '',
          new_password: '',
          confirm_password: ''
        }))

        // Hide success message after 3 seconds
        setTimeout(() => setSuccessMessage(''), 3000)
      } else {
        const errorData = await response.json()
        alert(`Failed to update profile: ${errorData.detail || 'Unknown error'}`)
      }
    } catch (error) {
      console.error('Failed to update profile:', error)
      alert('Cannot connect to the server. Please check if the backend API is running.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    setIsEditing(false)
    if (profileData) {
      setFormData({
        full_name: profileData.full_name,
        email: profileData.email,
        phone_number: profileData.phone_number,
        current_password: '',
        new_password: '',
        confirm_password: ''
      })
    }
    setErrors({})
    setSuccessMessage('')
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

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Never'
    return new Date(dateString).toLocaleString()
  }

  return (
    <DashboardLayout>
      <div className="profile-page container-fluid p-4">
        <div className="d-flex justify-content-between align-items-center pb-2 mb-4">
          <div>
            <h1 className="h2 mb-1">My Profile</h1>
            <p className="text-muted mb-0">Manage your account settings and preferences</p>
          </div>
          {!isEditing && !isLoading && (
            <button onClick={() => setIsEditing(true)} className="btn btn-primary">
              <i className="bi bi-pencil me-2"></i>
              Edit Profile
            </button>
          )}
        </div>

        {successMessage && (
          <div className="alert alert-success alert-dismissible fade show" role="alert">
            <i className="bi bi-check-circle me-2"></i>
            {successMessage}
            <button type="button" className="btn-close" onClick={() => setSuccessMessage('')}></button>
          </div>
        )}

        <div className="row">
          <div className="col-lg-8">
            {isLoading ? (
              <div className="card border-0 shadow-sm">
                <div className="card-body p-4 text-center">
                  <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                  </div>
                  <p className="mt-3 mb-0">Loading profile data...</p>
                </div>
              </div>
            ) : apiError ? (
              <ApiError 
                error={apiError}
                apiUrl={API_URL}
                onRetry={loadProfileData}
              />
            ) : !profileData ? (
              <div className="alert alert-warning" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Failed to load profile data.
              </div>
            ) : isEditing ? (
              <form onSubmit={handleSubmit}>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Basic Information</h5>
                  </div>
                  <div className="card-body">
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

                    <div className="mb-0">
                      <label htmlFor="phone_number" className="form-label fw-semibold">
                        Phone Number <span className="text-danger">*</span>
                      </label>
                      <input
                        type="text"
                        className={`form-control ${errors.phone_number ? 'is-invalid' : ''}`}
                        id="phone_number"
                        name="phone_number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        placeholder="+1234567890"
                      />
                      {errors.phone_number && (
                        <div className="invalid-feedback">{errors.phone_number}</div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Change Password</h5>
                  </div>
                  <div className="card-body">
                    <div className="alert alert-info">
                      <i className="bi bi-info-circle me-2"></i>
                      Leave blank if you don't want to change your password
                    </div>

                    <div className="mb-3">
                      <label htmlFor="current_password" className="form-label fw-semibold">
                        Current Password
                      </label>
                      <input
                        type="password"
                        className={`form-control ${errors.current_password ? 'is-invalid' : ''}`}
                        id="current_password"
                        name="current_password"
                        value={formData.current_password}
                        onChange={handleChange}
                        placeholder="Enter current password"
                      />
                      {errors.current_password && (
                        <div className="invalid-feedback">{errors.current_password}</div>
                      )}
                    </div>

                    <div className="mb-3">
                      <label htmlFor="new_password" className="form-label fw-semibold">
                        New Password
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

                    <div className="mb-0">
                      <label htmlFor="confirm_password" className="form-label fw-semibold">
                        Confirm New Password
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
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-check-circle me-2"></i>
                        Save Changes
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
            ) : (
              <>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Basic Information</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">User ID</label>
                        <p className="mb-0 fw-semibold">{profileData.id}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Status</label>
                        <p className="mb-0">
                          <span className={`badge ${getStatusBadgeClass(profileData.status)}`}>
                            {profileData.status}
                          </span>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Full Name</label>
                        <p className="mb-0 fw-semibold">{profileData.full_name}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Email</label>
                        <p className="mb-0">{profileData.email}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Phone Number</label>
                        <p className="mb-0">{profileData.phone_number}</p>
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
                          <i className="bi bi-clock-history me-2"></i>
                          {formatDate(profileData.last_login_at)}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Account Details</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">Account Created</label>
                        <p className="mb-0">{formatDate(profileData.created_at)}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Last Updated</label>
                        <p className="mb-0">{formatDate(profileData.updated_at)}</p>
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
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
