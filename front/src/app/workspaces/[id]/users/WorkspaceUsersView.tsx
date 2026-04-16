'use client'

import React from 'react'
import Link from 'next/link'

export interface WorkspaceUser {
  id: number
  tenant_id: number
  workspace_id: number
  user_id: number
  user_name: string
  user_email: string
  role: 'owner' | 'admin' | 'member' | 'viewer'
  joined_at: string
}

function getRoleBadgeClass(role: string) {
  switch (role) {
    case 'owner': return 'bg-danger'
    case 'admin': return 'bg-primary'
    case 'member': return 'bg-success'
    case 'viewer': return 'bg-secondary'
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

interface WorkspaceUsersViewProps {
  searchTerm: string
  setSearchTerm: (v: string) => void
  filterRole: string
  setFilterRole: (v: string) => void
  currentPage: number
  setCurrentPage: (v: number) => void
  indexOfFirstUser: number
  indexOfLastUser: number
  filteredUsers: WorkspaceUser[]
  currentUsers: WorkspaceUser[]
  totalPages: number
  workspaceId: string
  workspaceName: string
  onRemove: (id: number) => void
  onChangeRole: (id: number, newRole: string) => void
}

export default function WorkspaceUsersView({
  searchTerm,
  setSearchTerm,
  filterRole,
  setFilterRole,
  currentPage,
  setCurrentPage,
  indexOfFirstUser,
  indexOfLastUser,
  filteredUsers,
  currentUsers,
  totalPages,
  workspaceId,
  workspaceName,
  onRemove,
  onChangeRole,
}: WorkspaceUsersViewProps) {
  return (
    <div className="workspace-users-page container-fluid p-4">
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
              <li className="breadcrumb-item">
                <a href={`/workspaces/view/${workspaceId}`} className="text-decoration-none">{workspaceName}</a>
              </li>
              <li className="breadcrumb-item active" aria-current="page">Manage Users</li>
            </ol>
          </nav>
        </div>
      </div>

      <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pb-2 mb-3">
        <div>
          <h1 className="h2 mb-1">Workspace Users</h1>
          <p className="text-muted mb-0">Manage user access for "{workspaceName}"</p>
        </div>
        <div className="btn-toolbar mb-2 mb-md-0">
          <Link href={`/workspaces/${workspaceId}/users/assign`} className="btn btn-primary">
            <i className="bi bi-person-plus me-2"></i>
            Assign User
          </Link>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-6">
          <div className="input-group">
            <span className="input-group-text bg-white">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search users by name or email..."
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
            value={filterRole}
            onChange={(e) => {
              setFilterRole(e.target.value)
              setCurrentPage(1)
            }}
          >
            <option value="All">All Roles</option>
            <option value="owner">Owner</option>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </select>
        </div>
        <div className="col-md-3">
          <div className="text-muted">
            Showing {indexOfFirstUser + 1} - {Math.min(indexOfLastUser, filteredUsers.length)} of {filteredUsers.length} users
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="bg-light">
                <tr>
                  <th className="border-0 ps-4">User</th>
                  <th className="border-0">Email</th>
                  <th className="border-0">Role</th>
                  <th className="border-0">Joined At</th>
                  <th className="border-0 pe-4 actions-column">Actions</th>
                </tr>
              </thead>
              <tbody>
                {currentUsers.map((workspaceUser, index) => (
                  <tr key={workspaceUser.id}>
                    <td className="ps-4">
                      <div className="d-flex align-items-center">
                        <div className={`avatar ${getAvatarColor(index)} text-white me-3`}>
                          {getInitials(workspaceUser.user_name)}
                        </div>
                        <div>
                          <div className="fw-semibold">{workspaceUser.user_name}</div>
                          <small className="text-muted">ID: {workspaceUser.user_id}</small>
                        </div>
                      </div>
                    </td>
                    <td className="align-middle">{workspaceUser.user_email}</td>
                    <td className="align-middle">
                      <select
                        className={`form-select form-select-sm badge ${getRoleBadgeClass(workspaceUser.role)} text-white border-0`}
                        style={{ width: '120px', fontWeight: '600' }}
                        value={workspaceUser.role}
                        onChange={(e) => onChangeRole(workspaceUser.id, e.target.value)}
                      >
                        <option value="owner">Owner</option>
                        <option value="admin">Admin</option>
                        <option value="member">Member</option>
                        <option value="viewer">Viewer</option>
                      </select>
                    </td>
                    <td className="align-middle">
                      <small className="text-muted">{workspaceUser.joined_at}</small>
                    </td>
                    <td className="align-middle pe-4 actions-column">
                      <button 
                        type="button" 
                        className="btn btn-outline-danger btn-sm" 
                        title="Remove from workspace"
                        onClick={() => onRemove(workspaceUser.id)}
                      >
                        <i className="bi bi-person-x me-1"></i>
                        Remove
                      </button>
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
