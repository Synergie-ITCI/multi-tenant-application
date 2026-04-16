'use client'

import React from 'react'
import Link from 'next/link'

// Workspace interface for type safety
export interface Workspace {
  id: number
  tenant_id: number
  name: string
  code: string
  status: 'Active' | 'Inactive' | 'Pending'
  created_at: string
  updated_at: string
}

interface Tenant {
  id: number
  name: string
}

function getStatusBadgeClass(status: string) {
  switch (status) {
    case 'Active': return 'bg-success'
    case 'Inactive': return 'bg-secondary'
    case 'Pending': return 'bg-warning'
    default: return 'bg-secondary'
  }
}

function getAvatarColor(index: number) {
  const colors = ['bg-primary', 'bg-success', 'bg-info', 'bg-warning', 'bg-danger']
  return colors[index % colors.length]
}

function getInitials(name: string) {
  const words = name.split(' ')
  if (words.length >= 2) {
    return words[0][0] + words[1][0]
  }
  return name.substring(0, 2).toUpperCase()
}

interface WorkspacesViewProps {
  searchTerm: string
  setSearchTerm: (v: string) => void
  filterStatus: string
  setFilterStatus: (v: string) => void
  filterTenant: string
  setFilterTenant: (v: string) => void
  currentPage: number
  setCurrentPage: (v: number) => void
  indexOfFirstWorkspace: number
  indexOfLastWorkspace: number
  filteredWorkspaces: Workspace[]
  currentWorkspaces: Workspace[]
  totalPages: number
  tenants: Tenant[]
  onDelete: (id: number) => void
  onEdit: (id: number) => void
  onView: (id: number) => void
}

export default function WorkspacesView({
  searchTerm,
  setSearchTerm,
  filterStatus,
  setFilterStatus,
  filterTenant,
  setFilterTenant,
  currentPage,
  setCurrentPage,
  indexOfFirstWorkspace,
  indexOfLastWorkspace,
  filteredWorkspaces,
  currentWorkspaces,
  totalPages,
  tenants,
  onDelete,
  onEdit,
  onView,
}: WorkspacesViewProps) {
  const getTenantName = (tenantId: number) => {
    const tenant = tenants.find(t => t.id === tenantId)
    return tenant ? tenant.name : `Tenant ${tenantId}`
  }

  return (
    <div className="workspaces-page container-fluid p-4">
      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pb-2 mb-3">
        <h1 className="h2">Workspaces Management</h1>
        <div className="btn-toolbar mb-2 mb-md-0">
          <Link href="/workspaces/add" className="btn btn-primary">
            <i className="bi bi-plus-circle me-2"></i>
            Add New Workspace
          </Link>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-4">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search workspaces by name or code..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value)
                setCurrentPage(1)
              }}
            />
          </div>
        </div>
        <div className="col-md-3">
          <select
            className="form-select"
            value={filterTenant}
            onChange={(e) => {
              setFilterTenant(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="All">All Tenants</option>
            {tenants.map(tenant => (
              <option key={tenant.id} value={tenant.id}>{tenant.name}</option>
            ))}
          </select>
        </div>
        <div className="col-md-2">
          <select
            className="form-select"
            value={filterStatus}
            onChange={(e) => {
              setFilterStatus(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="All">All Status</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Pending">Pending</option>
          </select>
        </div>
        <div className="col-md-3">
          <div className="text-muted">
            Showing {indexOfFirstWorkspace + 1} - {Math.min(indexOfLastWorkspace, filteredWorkspaces.length)} of {filteredWorkspaces.length} workspaces
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="border-0 ps-4">Workspace</th>
                  <th className="border-0">Code</th>
                  <th className="border-0">Tenant</th>
                  <th className="border-0">Status</th>
                  <th className="border-0">Created</th>
                  <th className="border-0 pe-4 actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentWorkspaces.map((workspace, index) => (
                  <tr key={workspace.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center">
                        <div className={`avatar ${getAvatarColor(index)} text-white me-3`}>
                          {getInitials(workspace.name)}
                        </div>
                        <div>
                          <div className="fw-semibold">{workspace.name}</div>
                          <small className="text-muted">ID: {workspace.id}</small>
                        </div>
                      </div>
                    </td>
                    <td className="align-middle">
                      <code className="text-muted">{workspace.code}</code>
                    </td>
                    <td className="align-middle">
                      <small className="text-muted">{getTenantName(workspace.tenant_id)}</small>
                    </td>
                    <td className="align-middle">
                      <span className={`badge ${getStatusBadgeClass(workspace.status)}`}>
                        {workspace.status}
                      </span>
                    </td>
                    <td className="align-middle">{workspace.created_at}</td>
                    <td className="align-middle pe-4 actions-column">
                      <div className="btn-group btn-group-sm" role="group">
                        <button 
                          type="button" 
                          className="btn btn-outline-primary" 
                          title="View"
                          onClick={() => onView(workspace.id)}
                        >
                          <i className="bi bi-eye"></i>
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-outline-success" 
                          title="Edit"
                          onClick={() => onEdit(workspace.id)}
                        >
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button 
                          type="button" 
                          className="btn btn-outline-danger" 
                          title="Delete"
                          onClick={() => onDelete(workspace.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="card-footer bg-white border-top">
              <nav>
                <ul className="pagination pagination-sm mb-0 justify-content-center">
                  <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                  </li>
                  {[...Array(totalPages)].map((_, i) => (
                    <li key={i + 1} className={`page-item ${currentPage === i + 1 ? 'active' : ''}`}>
                      <button
                        className="page-link"
                        onClick={() => setCurrentPage(i + 1)}
                      >
                        {i + 1}
                      </button>
                    </li>
                  ))}
                  <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </button>
                  </li>
                </ul>
              </nav>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
