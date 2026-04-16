'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function AddWorkspacePage() {
  const router = useRouter()
  const isAuthenticated = useAuthValidation()
  const [formData, setFormData] = useState({
    tenant_id: '',
    name: '',
    code: '',
    status: 'Active'
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [tenants, setTenants] = useState<Array<{id: number, name: string}>>([])

  useEffect(() => {
    if (isAuthenticated) {
      fetchTenants()
    }
  }, [isAuthenticated])

  const fetchTenants = async () => {
    try {
      const token = localStorage.getItem('access_token')
      
      const response = await fetch(`${API_URL}/tenants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setTenants(data)
      }
    } catch (error) {
      console.error('Failed to fetch tenants:', error)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  const generateCode = (name: string) => {
    return name
      .toUpperCase()
      .trim()
      .replace(/[^\w\s]/g, '')
      .split(' ')
      .map(word => word[0])
      .join('')
      .substring(0, 5) + Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.tenant_id) {
      newErrors.tenant_id = 'Tenant is required'
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Workspace name is required'
    }

    if (!formData.code.trim()) {
      newErrors.code = 'Code is required'
    } else if (!/^[A-Z0-9]+$/.test(formData.code)) {
      newErrors.code = 'Code must be uppercase letters and numbers only (e.g., WS001)'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // Auto-generate code when name changes
    if (name === 'name') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        code: generateCode(value)
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
    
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
      
      const response = await fetch(`${API_URL}/workspaces`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          tenant_id: Number(formData.tenant_id),
          name: formData.name,
          code: formData.code,
          status: formData.status,
        }),
      })

      if (response.ok) {
        router.push('/workspaces')
      } else {
        const error = await response.json()
        alert(error.detail || 'Failed to create workspace')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Failed to create workspace:', error)
      alert('Failed to create workspace')
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/workspaces')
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
                  <a href="/workspaces" className="text-decoration-none">Workspaces</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Add Workspace</li>
              </ol>
            </nav>
            <h1 className="h2 mb-0">Add New Workspace</h1>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-8 col-xl-6">
            <div className="card border-0 shadow-sm">
              <div className="card-body p-4">
                <form onSubmit={handleSubmit}>
                  <div className="mb-3">
                    <label htmlFor="tenant_id" className="form-label fw-semibold">
                      Tenant <span className="text-danger">*</span>
                    </label>
                    <select
                      className={`form-select ${errors.tenant_id ? 'is-invalid' : ''}`}
                      id="tenant_id"
                      name="tenant_id"
                      value={formData.tenant_id}
                      onChange={handleChange}
                    >
                      <option value="">Select a tenant...</option>
                      {tenants.map(tenant => (
                        <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
                      ))}
                    </select>
                    {errors.tenant_id && (
                      <div className="invalid-feedback">{errors.tenant_id}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="name" className="form-label fw-semibold">
                      Workspace Name <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="Enter workspace name"
                    />
                    {errors.name && (
                      <div className="invalid-feedback">{errors.name}</div>
                    )}
                  </div>

                  <div className="mb-3">
                    <label htmlFor="code" className="form-label fw-semibold">
                      Code <span className="text-danger">*</span>
                    </label>
                    <input
                      type="text"
                      className={`form-control ${errors.code ? 'is-invalid' : ''}`}
                      id="code"
                      name="code"
                      value={formData.code}
                      onChange={handleChange}
                      placeholder="WS001"
                    />
                    <small className="form-text text-muted">
                      Unique identifier (auto-generated from name)
                    </small>
                    {errors.code && (
                      <div className="invalid-feedback">{errors.code}</div>
                    )}
                  </div>

                  <div className="mb-4">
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

                  <div className="d-flex gap-2">
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <>
                          <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                          Adding...
                        </>
                      ) : (
                        <>
                          <i className="bi bi-plus-circle me-2"></i>
                          Add Workspace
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
              <strong>Note:</strong> This is a demo form. In production, this would submit to an API endpoint.
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
