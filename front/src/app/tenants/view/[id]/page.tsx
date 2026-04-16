'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

interface TenantDetails {
  id: number
  name: string
  slug: string
  status: string
  plan_code: string
  timezone: string
  created_at: string
  updated_at: string
}

export default function ViewTenantPage() {
  const router = useRouter()
  const params = useParams()
  const tenantId = params.id
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [tenant, setTenant] = useState<TenantDetails | null>(null)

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
        setTenant(data)
      }
    } catch (error) {
      console.error('Failed to load tenant:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = () => {
    router.push(`/tenants/edit/${tenantId}`)
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this tenant?')) {
      try {
        const token = localStorage.getItem('access_token')
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
        
        const response = await fetch(`${API_URL}/tenants/${tenantId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (response.ok) {
          router.push('/tenants')
        } else {
          alert('Failed to delete tenant')
        }
      } catch (error) {
        console.error('Failed to delete tenant:', error)
        alert('Failed to delete tenant')
      }
    }
  }

  const handleBack = () => {
    router.push('/tenants')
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

  const getPlanBadgeClass = (plan: string) => {
    switch (plan) {
      case 'ENTERPRISE': return 'bg-primary'
      case 'PRO': return 'bg-info'
      case 'BASIC': return 'bg-light text-dark'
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
                  <a href="/tenants" className="text-decoration-none">Tenants</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">View Tenant</li>
              </ol>
            </nav>
            <div className="d-flex justify-content-between align-items-center">
              <h1 className="h2 mb-0">Tenant Details</h1>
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
                  <p className="mt-3 mb-0">Loading tenant data...</p>
                </div>
              </div>
            ) : tenant ? (
              <>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Basic Information</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">Tenant ID</label>
                        <p className="mb-0 fw-semibold">{tenant.id}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Status</label>
                        <p className="mb-0">
                          <span className={`badge ${getStatusBadgeClass(tenant.status)}`}>
                            {tenant.status}
                          </span>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Tenant Name</label>
                        <p className="mb-0 fw-semibold">{tenant.name}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Slug</label>
                        <p className="mb-0">
                          <code className="text-muted">{tenant.slug}</code>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Plan</label>
                        <p className="mb-0">
                          <span className={`badge ${getPlanBadgeClass(tenant.plan_code)}`}>
                            {tenant.plan_code}
                          </span>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Timezone</label>
                        <p className="mb-0">{tenant.timezone}</p>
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
                        <p className="mb-0">{tenant.created_at}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Updated At</label>
                        <p className="mb-0">{tenant.updated_at}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button onClick={handleBack} className="btn btn-outline-secondary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Tenants
                  </button>
                </div>
              </>
            ) : (
              <div className="alert alert-warning" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Tenant not found.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
