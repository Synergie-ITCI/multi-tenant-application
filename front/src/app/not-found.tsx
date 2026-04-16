import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-light">
      <div className="text-center p-5">
        <h1 className="display-1 fw-bold text-primary">404</h1>
        <p className="lead">Page not found</p>
        <Link href="/" className="btn btn-primary btn-lg">
          Go to Login
        </Link>
      </div>
    </div>
  )
}
