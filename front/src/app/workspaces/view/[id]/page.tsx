'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

interface WorkspaceDetails {
  id: number
  tenant_id: number
  tenant_name: string
  name: string
  code: string
  status: string
  created_at: string
  updated_at: string
}

export default function ViewWorkspacePage() {
  const router = useRouter()
  const params = useParams()
  const workspaceId = params.id
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [workspace, setWorkspace] = useState<WorkspaceDetails | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      loadWorkspaceData()
    }
  }, [isAuthenticated])

  const loadWorkspaceData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      
      const response = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        
        // Fetch tenant name
        const tenantResponse = await fetch(`${API_URL}/tenants/${data.tenant_id}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        let tenantName = 'Unknown Tenant'
        if (tenantResponse.ok) {
          const tenantData = await tenantResponse.json()
          tenantName = tenantData.name
        }
        
        setWorkspace({
          ...data,
          tenant_name: tenantName,
        })
      }
    } catch (error) {
      console.error('Failed to load workspace:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleEdit = () => {
    router.push(`/workspaces/edit/${workspaceId}`)
  }

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this workspace?')) {
      try {
        const token = localStorage.getItem('access_token')
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
        
        const response = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (response.ok) {
          router.push('/workspaces')
        } else {
          alert('Failed to delete workspace')
        }
      } catch (error) {
        console.error('Failed to delete workspace:', error)
        alert('Failed to delete workspace')
      }
    }
  }

  const handleBack = () => {
    router.push('/workspaces')
  }

  const handleManageUsers = () => {
    router.push(`/workspaces/${workspaceId}/users`)
  }

  const handleViewTenant = () => {
    if (workspace) {
      router.push(`/tenants/view/${workspace.tenant_id}`)
    }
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
                  <a href="/workspaces" className="text-decoration-none">Workspaces</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">View Workspace</li>
              </ol>
            </nav>
            <div className="d-flex justify-content-between align-items-center">
              <h1 className="h2 mb-0">Workspace Details</h1>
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
                  <p className="mt-3 mb-0">Loading workspace data...</p>
                </div>
              </div>
            ) : workspace ? (
              <>
                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Basic Information</h5>
                  </div>
                  <div className="card-body">
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="text-muted small">Workspace ID</label>
                        <p className="mb-0 fw-semibold">{workspace.id}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Status</label>
                        <p className="mb-0">
                          <span className={`badge ${getStatusBadgeClass(workspace.status)}`}>
                            {workspace.status}
                          </span>
                        </p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Workspace Name</label>
                        <p className="mb-0 fw-semibold">{workspace.name}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Code</label>
                        <p className="mb-0">
                          <code className="text-muted">{workspace.code}</code>
                        </p>
                      </div>
                      <div className="col-md-12">
                        <label className="text-muted small">Tenant</label>
                        <p className="mb-0">
                          <button 
                            onClick={handleViewTenant}
                            className="btn btn-link p-0 text-decoration-none"
                          >
                            {workspace.tenant_name}
                            <i className="bi bi-box-arrow-up-right ms-2"></i>
                          </button>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-4">
                  <div className="card-header bg-white border-bottom d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">User Management</h5>
                    <button onClick={handleManageUsers} className="btn btn-sm btn-primary">
                      <i className="bi bi-people me-2"></i>
                      Manage Users
                    </button>
                  </div>
                  <div className="card-body">
                    <p className="text-muted mb-0">
                      <i className="bi bi-info-circle me-2"></i>
                      Assign users to this workspace and manage their roles and permissions.
                    </p>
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
                        <p className="mb-0">{workspace.created_at}</p>
                      </div>
                      <div className="col-md-6">
                        <label className="text-muted small">Updated At</label>
                        <p className="mb-0">{workspace.updated_at}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button onClick={handleBack} className="btn btn-outline-secondary">
                    <i className="bi bi-arrow-left me-2"></i>
                    Back to Workspaces
                  </button>
                </div>
              </>
            ) : (
              <div className="alert alert-warning" role="alert">
                <i className="bi bi-exclamation-triangle me-2"></i>
                Workspace not found.
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
