'use client'

import React, { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import WorkspaceUsersView, { type WorkspaceUser } from './WorkspaceUsersView'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function WorkspaceUsersPage() {
  const router = useRouter()
  const params = useParams()
  const workspaceId = params.id as string
  const isAuthenticated = useAuthValidation()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterRole, setFilterRole] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [workspaceName, setWorkspaceName] = useState('Workspace')
  const [allWorkspaceUsers, setAllWorkspaceUsers] = useState<WorkspaceUser[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const usersPerPage = 50

  useEffect(() => {
    if (isAuthenticated) {
      loadWorkspaceData()
      loadWorkspaceUsers()
    }
  }, [isAuthenticated, workspaceId])

  const loadWorkspaceData = async () => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(`${API_URL}/workspaces/${workspaceId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setWorkspaceName(data.name)
      }
    } catch (error) {
      console.error('Failed to load workspace:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    }
  }

  const loadWorkspaceUsers = async () => {
    try {
      setIsLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      // Fetch workspace users
      const response = await fetch(`${API_URL}/workspace-users/workspace/${workspaceId}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const workspaceUsersData = await response.json()
        
        // Fetch user details for each workspace user
        const usersWithDetails = await Promise.all(
          workspaceUsersData.map(async (wu: any) => {
            try {
              const userResponse = await fetch(`${API_URL}/users/${wu.user_id}`, {
                headers: {
                  'Authorization': `Bearer ${token}`,
                },
              })
              
              if (userResponse.ok) {
                const userData = await userResponse.json()
                return {
                  id: wu.id,
                  tenant_id: wu.tenant_id,
                  workspace_id: wu.workspace_id,
                  user_id: wu.user_id,
                  user_name: userData.full_name,
                  user_email: userData.email,
                  role: wu.role,
                  joined_at: new Date(wu.joined_at).toLocaleString(),
                }
              }
            } catch (error) {
              console.error('Failed to fetch user details:', error)
            }
            
            return {
              id: wu.id,
              tenant_id: wu.tenant_id,
              workspace_id: wu.workspace_id,
              user_id: wu.user_id,
              user_name: 'Unknown User',
              user_email: 'N/A',
              role: wu.role,
              joined_at: new Date(wu.joined_at).toLocaleString(),
            }
          })
        )
        
        setAllWorkspaceUsers(usersWithDetails)
      } else {
        setApiError(`Failed to load workspace users (Status: ${response.status})`)
      }
    } catch (error) {
      console.error('Failed to load workspace users:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    } finally {
      setIsLoading(false)
    }
  }

  if (!isAuthenticated) {
    return null
  }

  const filteredUsers = allWorkspaceUsers.filter(user => {
    const matchesSearch = user.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 user.user_email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = filterRole === 'All' || user.role === filterRole
    return matchesSearch && matchesRole
  })

  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser)
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage)

  const handleRemove = async (id: number) => {
    if (window.confirm('Are you sure you want to remove this user from the workspace?')) {
      try {
        const token = localStorage.getItem('access_token')
        const response = await fetch(`${API_URL}/workspace-users/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })

        if (response.ok) {
          // Reload the users list
          loadWorkspaceUsers()
        } else {
          alert('Failed to remove user from workspace')
        }
      } catch (error) {
        console.error('Failed to remove user:', error)
        alert('Failed to remove user from workspace')
      }
    }
  }

  const handleChangeRole = async (id: number, newRole: string) => {
    try {
      const token = localStorage.getItem('access_token')
      const response = await fetch(`${API_URL}/workspace-users/${id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: newRole }),
      })

      if (response.ok) {
        // Update local state
        setAllWorkspaceUsers(prev => 
          prev.map(user => 
            user.id === id ? { ...user, role: newRole as any } : user
          )
        )
      } else {
        alert('Failed to update user role')
      }
    } catch (error) {
      console.error('Failed to update role:', error)
      alert('Failed to update user role')
    }
  }

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="container-fluid p-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4 text-center">
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Loading...</span>
              </div>
              <p className="mt-3 mb-0">Loading workspace users...</p>
            </div>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (apiError) {
    return (
      <DashboardLayout>
        <div className="container-fluid p-4">
          <ApiError 
            error={apiError}
            apiUrl={API_URL}
            onRetry={loadWorkspaceUsers}
          />
        </div>
      </DashboardLayout>
    )
  }

  return React.createElement(
    DashboardLayout,
    null,
    React.createElement(WorkspaceUsersView, {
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
      onRemove: handleRemove,
      onChangeRole: handleChangeRole,
    })
  )
}
