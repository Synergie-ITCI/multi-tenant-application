'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import TenantsView, { type Tenant } from './TenantsView'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function TenantsPage() {
  const router = useRouter()
  const isAuthenticated = useAuthValidation()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [allTenants, setAllTenants] = useState<Tenant[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const tenantsPerPage = 50

  useEffect(() => {
    if (isAuthenticated) {
      fetchTenants()
    }
  }, [isAuthenticated])

  const fetchTenants = async () => {
    try {
      setLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      const response = await fetch(`${API_URL}/tenants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAllTenants(data)
      } else {
        setApiError(`Failed to load tenants (Status: ${response.status})`)
      }
    } catch (error) {
      console.error('Failed to fetch tenants:', error)
      setApiError('Cannot connect to the server. Please make sure the backend API is running.')
    } finally {
      setLoading(false)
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
          onRetry={fetchTenants}
        />
      </DashboardLayout>
    )
  }

  const filteredTenants = allTenants.filter(tenant => {
    const matchesSearch = tenant.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 tenant.slug.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'All' || tenant.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const indexOfLastTenant = currentPage * tenantsPerPage
  const indexOfFirstTenant = indexOfLastTenant - tenantsPerPage
  const currentTenants = filteredTenants.slice(indexOfFirstTenant, indexOfLastTenant)
  const totalPages = Math.ceil(filteredTenants.length / tenantsPerPage)

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this tenant?')) {
      try {
        const token = localStorage.getItem('access_token')
        const response = await fetch(`${API_URL}/tenants/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (response.ok) {
          fetchTenants()
        }
      } catch (error) {
        console.error('Failed to delete tenant:', error)
      }
    }
  }

  const handleEdit = (id: number) => {
    router.push(`/tenants/edit/${id}`)
  }

  const handleView = (id: number) => {
    router.push(`/tenants/view/${id}`)
  }

  return React.createElement(
    DashboardLayout,
    null,
    React.createElement(TenantsView, {
      searchTerm,
      setSearchTerm,
      filterStatus,
      setFilterStatus,
      currentPage,
      setCurrentPage,
      indexOfFirstTenant,
      indexOfLastTenant,
      filteredTenants,
      currentTenants,
      totalPages,
      onDelete: handleDelete,
      onEdit: handleEdit,
      onView: handleView,
    })
  )
}
