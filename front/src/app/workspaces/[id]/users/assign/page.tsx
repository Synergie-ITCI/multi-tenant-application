'use client'

import React, { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface User {
  id: number
  email: string
  full_name: string
  status: string
}

interface WorkspaceData {
  id: number
  tenant_id: number
  name: string
  code: string
}

export default function AssignUserPage() {
  const router = useRouter()
  const params = useParams()
  const workspaceId = params.id as string
  const isAuthenticated = useAuthValidation()
  const [isLoading, setIsLoading] = useState(true)
  const [workspace, setWorkspace] = useState<WorkspaceData | null>(null)
  const [availableUsers, setAvailableUsers] = useState<User[]>([])
  const [existingUserIds, setExistingUserIds] = useState<Set<number>>(new Set())
  const [selectedUsers, setSelectedUsers] = useState<number[]>([])
  const [role, setRole] = useState('member')
  const [searchTerm, setSearchTerm] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [apiError, setApiError] = useState<string | null>(null)

  useEffect(() => {
    if (isAuthenticated) {
      loadData()
    }
  }, [isAuthenticated, workspaceId])

  const loadData = async () => {
    try {
      setIsLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      // Fetch workspace data
      const workspaceResponse = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })
      
      if (workspaceResponse.ok) {
        const workspaceData = await workspaceResponse.json()
        setWorkspace(workspaceData)
        
        // Fetch existing workspace users
        const workspaceUsersResponse = await fetch(
          `${API_URL}/workspace-users/workspace/${workspaceId}/users`,
          {
            headers: {
              'Authorization': `Bearer ${token}`,
            },
          }
        )
        
        if (workspaceUsersResponse.ok) {
          const workspaceUsers = await workspaceUsersResponse.json()
          const existingIds = new Set<number>(workspaceUsers.map((wu: any) => wu.user_id))
          setExistingUserIds(existingIds)
        }
        
        // Fetch all users
        const usersResponse = await fetch(`${API_URL}/users`, {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (usersResponse.ok) {
          const usersData = await usersResponse.json()
          setAvailableUsers(usersData.filter((user: User) => user.status === 'Active'))
        }
      } else {
        setApiError(`Failed to load workspace data (Status: ${workspaceResponse.status})`)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleUserToggle = (userId: number) => {
    setSelectedUsers(prev => {
      if (prev.includes(userId)) {
        return prev.filter(id => id !== userId)
      } else {
        return [...prev, userId]
      }
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (selectedUsers.length === 0) {
      alert('Please select at least one user')
      return
    }

    if (!workspace) {
      alert('Workspace data not loaded')
      return
    }

    setIsSubmitting(true)

    try {
      const token = localStorage.getItem('access_token')
      
      // Add each selected user to the workspace
      const results = await Promise.allSettled(
        selectedUsers.map(userId =>
          fetch(`${API_URL}/workspace-users`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              tenant_id: workspace.tenant_id,
              workspace_id: parseInt(workspaceId),
              user_id: userId,
              role: role,
            }),
          })
        )
      )

      // Check results
      const failed = results.filter(r => r.status === 'rejected' || 
        (r.status === 'fulfilled' && !r.value.ok))
      
      if (failed.length > 0) {
        alert(`Successfully added ${results.length - failed.length} users. ${failed.length} failed.`)
      }
      
      // Navigate back to workspace users page
      router.push(`/workspaces/${workspaceId}/users`)
    } catch (error) {
      console.error('Failed to assign users:', error)
      alert('Failed to assign users')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleCancel = () => {
    router.push(`/workspaces/${workspaceId}/users`)
  }

  if (!isAuthenticated) {
    return null
  }

  // Filter out users already in the workspace
  const usersNotInWorkspace = availableUsers.filter(
    user => !existingUserIds.has(user.id)
  )

  const filteredUsers = usersNotInWorkspace.filter(user =>
    user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  )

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
                <li className="breadcrumb-item">
                  <a href={`/workspaces/view/${workspaceId}`} className="text-decoration-none">
                    {workspace?.name || 'Workspace'}
                  </a>
                </li>
                <li className="breadcrumb-item">
                  <a href={`/workspaces/${workspaceId}/users`} className="text-decoration-none">Users</a>
                </li>
                <li className="breadcrumb-item active" aria-current="page">Assign User</li>
              </ol>
            </nav>
            <h1 className="h2 mb-0">Assign Users to Workspace</h1>
            <p className="text-muted">
              Add users to "{workspace?.name || 'workspace'}"
            </p>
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
            ) : apiError ? (
              <ApiError 
                error={apiError}
                apiUrl={API_URL}
                onRetry={loadData}
              />
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="card border-0 shadow-sm mb-3">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Select Users</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-3">
                      <input
                        type="text"
                        className="form-control"
                        placeholder="Search users..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                      />
                    </div>

                    {filteredUsers.length === 0 ? (
                      <div className="alert alert-info mb-0">
                        <i className="bi bi-info-circle me-2"></i>
                        {usersNotInWorkspace.length === 0 
                          ? 'All users are already assigned to this workspace.'
                          : 'No users found matching your search.'}
                      </div>
                    ) : (
                      <>
                        <div className="list-group">
                          {filteredUsers.map(user => (
                            <label
                              key={user.id}
                              className="list-group-item list-group-item-action d-flex align-items-center"
                              style={{ cursor: 'pointer' }}
                            >
                              <input
                                type="checkbox"
                                className="form-check-input me-3"
                                checked={selectedUsers.includes(user.id)}
                                onChange={() => handleUserToggle(user.id)}
                              />
                              <div className="flex-grow-1">
                                <div className="fw-semibold">{user.full_name}</div>
                                <small className="text-muted">{user.email}</small>
                              </div>
                              <span className="badge bg-success">{user.status}</span>
                            </label>
                          ))}
                        </div>

                        {selectedUsers.length > 0 && (
                          <div className="alert alert-info mt-3 mb-0">
                            <i className="bi bi-info-circle me-2"></i>
                            <strong>{selectedUsers.length}</strong> user(s) selected
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                <div className="card border-0 shadow-sm mb-3">
                  <div className="card-header bg-white border-bottom">
                    <h5 className="mb-0">Assign Role</h5>
                  </div>
                  <div className="card-body">
                    <div className="mb-0">
                      <label htmlFor="role" className="form-label fw-semibold">
                        Role <span className="text-danger">*</span>
                      </label>
                      <select
                        className="form-select"
                        id="role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                      >
                        <option value="owner">Owner - Full control</option>
                        <option value="admin">Admin - Can manage users and settings</option>
                        <option value="member">Member - Can edit content</option>
                        <option value="viewer">Viewer - Read-only access</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={isSubmitting || selectedUsers.length === 0}
                  >
                    {isSubmitting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Assigning...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-person-plus me-2"></i>
                        Assign Users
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
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
