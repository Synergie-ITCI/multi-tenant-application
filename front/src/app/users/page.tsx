'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/DashboardLayout'
import ApiError from '@/components/ApiError'
import UsersView, { type User } from './UsersView'
import { useAuthValidation } from '@/app/lib/loginValidation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export default function UsersPage() {
  const router = useRouter()
  const isAuthenticated = useAuthValidation()
  const [searchTerm, setSearchTerm] = useState('')
  const [filterStatus, setFilterStatus] = useState('All')
  const [currentPage, setCurrentPage] = useState(1)
  const [allUsers, setAllUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState<string | null>(null)
  const usersPerPage = 50

  useEffect(() => {
    if (isAuthenticated) {
      fetchUsers()
    }
  }, [isAuthenticated])

  const fetchUsers = async () => {
    try {
      setLoading(true)
      setApiError(null)
      const token = localStorage.getItem('access_token')
      
      const response = await fetch(`${API_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        setAllUsers(data)
      } else {
        setApiError(`Failed to load users (Status: ${response.status})`)
      }
    } catch (error) {
      console.error('Failed to fetch users:', error)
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
          onRetry={fetchUsers}
        />
      </DashboardLayout>
    )
  }

  const filteredUsers = allUsers.filter(user => {
    const matchesSearch = user.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                 user.email.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = filterStatus === 'All' || user.status === filterStatus
    return matchesSearch && matchesStatus
  })

  const indexOfLastUser = currentPage * usersPerPage
  const indexOfFirstUser = indexOfLastUser - usersPerPage
  const currentUsers = filteredUsers.slice(indexOfFirstUser, indexOfLastUser)
  const totalPages = Math.ceil(filteredUsers.length / usersPerPage)

  const handleDelete = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      try {
        const token = localStorage.getItem('access_token')
        const response = await fetch(`${API_URL}/users/${id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        })
        
        if (response.ok) {
          fetchUsers()
        }
      } catch (error) {
        console.error('Failed to delete user:', error)
      }
    }
  }

  const handleEdit = (id: number) => {
    router.push(`/users/edit/${id}`)
  }

  const handleView = (id: number) => {
    router.push(`/users/view/${id}`)
  }

  return React.createElement(
    DashboardLayout,
    null,
    React.createElement(UsersView, {
      searchTerm,
      setSearchTerm,
      filterStatus,
      setFilterStatus,
      currentPage,
      setCurrentPage,
      indexOfFirstUser,
      indexOfLastUser,
      filteredUsers,
      currentUsers,
      totalPages,
      onDelete: handleDelete,
      onEdit: handleEdit,
      onView: handleView,
    })
  )
}
