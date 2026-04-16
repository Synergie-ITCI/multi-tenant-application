'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import WorkspacesView, { type Workspace } from './WorkspacesView'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function WorkspacesPage() {
  const router = useRouter()
  const isAuthenticated = useAuthValidation()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [filterTenant, setFilterTenant] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [allWorkspaces, setAllWorkspaces] = useState<Workspace[]>([])
  const [tenants, setTenants] = useState<Array<{id: number, name: string}>>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const workspacesPerPage = 50

  useEffect(() => {
    if (isAuthenticated) {
      fetchWorkspaces()
      fetchTenants()
    }
  }, [isAuthenticated])

  const fetchWorkspaces = async () => {
    try {
      setLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      const response = await fetch(`${API_URL}/workspaces`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAllWorkspaces(data)
      } else {
        setApiError(`Failed to load workspaces (Status: ${response.status})`)
      }
    } catch (error) {
      console.error('Failed to fetch workspaces:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    } finally {
      setLoading(false)
    }
  }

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

  if (apiError) {
    return (
      <DashboardLayout>
        <ApiError 
          error={apiError}
          apiUrl={API_URL}
          onRetry={fetchWorkspaces}
        />
      </DashboardLayout>
    )
  }

  const filteredWorkspaces = allWorkspaces.filter(workspace => {
    const matchesSearch = workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 workspace.code.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'All' || workspace.status === filterStatus
    const matchesTenant = filterTenant === 'All' || workspace.tenant_id === Number(filterTenant)
    return matchesSearch && matchesStatus && matchesTenant
  })

  const indexOfLastWorkspace = currentPage * workspacesPerPage
  const indexOfFirstWorkspace = indexOfLastWorkspace - workspacesPerPage
  const currentWorkspaces = filteredWorkspaces.slice(indexOfFirstWorkspace, indexOfLastWorkspace)
  const totalPages = Math.ceil(filteredWorkspaces.length / workspacesPerPage)

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this workspace?')) {
      try {
        const token = localStorage.getItem('access_token')
        const response = await fetch(`${API_URL}/workspaces/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (response.ok) {
          fetchWorkspaces()
        }
      } catch (error) {
        console.error('Failed to delete workspace:', error)
      }
    }
  }

  const handleEdit = (id: number) => {
    router.push(`/workspaces/edit/${id}`)
  }

  const handleView = (id: number) => {
    router.push(`/workspaces/view/${id}`)
  }

  return React.createElement(
    DashboardLayout,
    null,
    React.createElement(WorkspacesView, {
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
      onDelete: handleDelete,
      onEdit: handleEdit,
      onView: handleView,
    })
  )
}
