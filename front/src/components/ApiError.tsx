import React from 'react'

interface ApiErrorProps {
  error: string
  apiUrl?: string
  onRetry?: () => void
  showTroubleshooting?: boolean
}

export default function ApiError({ 
  error, 
  apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000',
  onRetry,
  showTroubleshooting = true 
}: ApiErrorProps) {
  return (
    <div className="card border-0 shadow-sm">
      <div className="card-body p-5 text-center">
        <div className="mb-4">
          <i className="bi bi-exclamation-triangle-fill text-danger" style={{ fontSize: '4rem' }}></i>
        </div>
        <h3 className="h4 mb-3">Connection Error</h3>
        <p className="text-muted mb-4">{error}</p>
        
        {showTroubleshooting && (
          <div className="alert alert-info text-start mb-4">
            <strong><i className="bi bi-lightbulb me-2"></i>Troubleshooting Steps:</strong>
            <ol className="mb-0 mt-2 ps-3">
              <li>Make sure the backend API is running at <code>{apiUrl}</code></li>
              <li>Start the backend with: <code className="text-dark">cd fast && uvicorn app.main:app --reload</code></li>
              <li>Check if the API is healthy: <a href={`${apiUrl}/health`} target="_blank" rel="noopener noreferrer" className="text-decoration-none">{apiUrl}/health <i className="bi bi-box-arrow-up-right ms-1"></i></a></li>
              <li>Verify your network connection</li>
              <li>Check browser console for detailed error messages</li>
            </ol>
          </div>
        )}

        <div className="d-flex gap-2 justify-content-center flex-wrap">
          {onRetry && (
            <button 
              onClick={onRetry} 
              className="btn btn-primary"
            >
              <i className="bi bi-arrow-clockwise me-2"></i>
              Retry Connection
            </button>
          )}
          <button 
            onClick={() => window.location.href = '/dashboard'} 
            className="btn btn-outline-secondary"
          >
            <i className="bi bi-house me-2"></i>
            Go to Dashboard
          </button>
          <button 
            onClick={() => window.location.reload()} 
            className="btn btn-outline-secondary"
          >
            <i className="bi bi-arrow-clockwise me-2"></i>
            Reload Page
          </button>
        </div>
      </div>
    </div>
  )
}
