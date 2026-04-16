export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResult {
  success: boolean
  error?: string
}

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export class LoginService {
  /**
   * Validates login credentials
   */
  private static validate(credentials: LoginCredentials): string | null {
    if (!credentials.email || !credentials.password) {
      return 'Please fill in all fields'
    }
    return null
  }

  /**
   * Main login method - calls real API
   */
  static async login(credentials: LoginCredentials): Promise<LoginResult> {
    // Validate credentials
    const validationError = this.validate(credentials)
    if (validationError) {
      return { success: false, error: validationError }
    }

    try {
      // Call real API: POST /users/login
      const response = await fetch(`${API_URL}/users/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      })

      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Login failed' }))
        return {
          success: false,
          error: error.detail || 'Invalid credentials'
        }
      }

      const data = await response.json()
      
      // Store the JWT token
      if (typeof window !== 'undefined') {
        localStorage.setItem('access_token', data.access_token)
        localStorage.setItem('isAuthenticated', 'true')
      }
      
      return { success: true }
    } catch (error) {
      return { 
        success: false, 
        error: 'Network error. Please check if the server is running.'
      }
    }
  }

  /**
   * Checks if user is currently authenticated
   */
  static isAuthenticated(): boolean {
    if (typeof window === 'undefined') return false
    
    // Check for JWT token
    const token = localStorage.getItem('access_token')
    if (token) {
      return true
    }
    
    // Fallback to old flag
    return localStorage.getItem('isAuthenticated') === 'true'
  }

  /**
   * Logs out the user
   */
  static logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('access_token')
      localStorage.removeItem('isAuthenticated')
    }
  }
}
