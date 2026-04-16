'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { LoginService } from './login.class'

/**
 * Custom hook to validate user authentication
 * Redirects to login page if user is not authenticated
 */
export function useAuthValidation() {
  const router = useRouter()
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    if (LoginService.isAuthenticated()) {
      setIsAuthenticated(true)
    } else {
      router.push('/')
    }
  }, [router])

  return isAuthenticated
}

/**
 * Higher Order Component to protect pages with authentication
 * Usage: export default withAuth(YourComponent)
 */
export function withAuth<P extends object>(Component: React.ComponentType<P>) {
  return function AuthenticatedComponent(props: P) {
    const isAuthenticated = useAuthValidation()

    if (!isAuthenticated) {
      return null
    }

    return <Component {...props} />
  }
}
