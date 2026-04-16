'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

export default function EditTenantPage() {
  const router = useRouter()
  const params = useParams()
  const tenantId = params.id
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    status: 'Active',
    plan_code: 'BASIC',
    timezone: 'America/New_York'
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isAuthenticated) {
      loadTenantData()
    }
  }, [isAuthenticated])

  const loadTenantData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      
      const response = await fetch(`${API_URL}/tenants/${tenantId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setFormData({
          name: data.name,
          slug: data.slug,
          status: data.status,
          plan_code: data.plan_code,
          timezone: data.timezone,
        })
      }
    } catch (error) {
      console.error('Failed to load tenant:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, '')
      .replace(/[\s_-]+/g, '-')
      .replace(/^-+|-+$/g, '')
  }

  const validateForm = () => {
    const newErrors: Record<string, string> = {}

    if (!formData.name.trim()) {
      newErrors.name = 'Tenant name is required'
    }

    if (!formData.slug.trim()) {
      newErrors.slug = 'Slug is required'
    } else if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(formData.slug)) {
      newErrors.slug = 'Slug must be lowercase with hyphens only (e.g., my-tenant)'
    }

    if (!formData.timezone) {
      newErrors.timezone = 'Timezone is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    
    // Auto-generate slug when name changes
    if (name === 'name') {
      setFormData(prev => ({ 
        ...prev, 
        [name]: value,
        slug: generateSlug(value)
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
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      
      const response = await fetch(`${API_URL}/tenants/${tenantId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        router.push('/tenants')
      } else {
        const error = await response.json()
        alert(error.detail || 'Failed to update tenant')
        setIsSubmitting(false)
      }
    } catch (error) {
      console.error('Failed to update tenant:', error)
      alert('Failed to update tenant')
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push('/tenants')
  }

  if (!isAuthenticated) {
    return null
  }

  const timezones = [
    'America/New_York',
    'America/Chicago',
    'America/Denver',
    'America/Los_Angeles',
    'Europe/London',
    'Europe/Paris',
    'Europe/Berlin',
    'Asia/Tokyo',
    'Asia/Shanghai',
    'Asia/Singapore',
    'Asia/Dubai',
    'Australia/Sydney',
    'Pacific/Auckland'
  ]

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
                  <a href="/tenants" className="text-decoration-none">Tenants</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Edit Tenant</li>
              </ol>
            </nav>
            <h1 className="h2 mb-0">Edit Tenant</h1>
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
                  <p className="mt-3 mb-0">Loading tenant data...</p>
                </div>
              </div>
            ) : (
              <>
                <div className="card border-0 shadow-sm">
                  <div className="card-body p-4">
                    <form onSubmit={handleSubmit}>
                      <div className="mb-3">
                        <label htmlFor="name" className="form-label fw-semibold">
                          Tenant Name <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder="Enter tenant name"
                        />
                        {errors.name && (
                          <div className="invalid-feedback">{errors.name}</div>
                        )}
                      </div>

                      <div className="mb-3">
                        <label htmlFor="slug" className="form-label fw-semibold">
                          Slug <span className="text-danger">*</span>
                        </label>
                        <input
                          type="text"
                          className={`form-control ${errors.slug ? 'is-invalid' : ''}`}
                          id="slug"
                          name="slug"
                          value={formData.slug}
                          onChange={handleChange}
                          placeholder="tenant-slug"
                        />
                        <small className="form-text text-muted">
                          URL-friendly identifier (auto-generated from name)
                        </small>
                        {errors.slug && (
                          <div className="invalid-feedback">{errors.slug}</div>
                        )}
                      </div>

                      <div className="mb-3">
                        <label htmlFor="plan_code" className="form-label fw-semibold">
                          Plan
                        </label>
                        <select
                          className="form-select"
                          id="plan_code"
                          name="plan_code"
                          value={formData.plan_code}
                          onChange={handleChange}
                        >
                          <option value="BASIC">Basic</option>
                          <option value="PRO">Pro</option>
                          <option value="ENTERPRISE">Enterprise</option>
                        </select>
                      </div>

                      <div className="mb-3">
                        <label htmlFor="timezone" className="form-label fw-semibold">
                          Timezone <span className="text-danger">*</span>
                        </label>
                        <select
                          className={`form-select ${errors.timezone ? 'is-invalid' : ''}`}
                          id="timezone"
                          name="timezone"
                          value={formData.timezone}
                          onChange={handleChange}
                        >
                          {timezones.map(tz => (
                            <option key={tz} value={tz}>{tz}</option>
                          ))}
                        </select>
                        {errors.timezone && (
                          <div className="invalid-feedback">{errors.timezone}</div>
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
                              Updating...
                            </>
                          ) : (
                            <>
                              <i className="bi bi-check-circle me-2"></i>
                              Update Tenant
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
              </>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
