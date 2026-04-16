'use client'

import React from 'react'
import DashboardLayout from '@/components/DashboardLayout'
import { useAuthValidation } from '@/app/lib/loginValidation'

export default function DashboardPage() {
  const isAuthenticated = useAuthValidation()

  if (!isAuthenticated) {
    return null
  }

  return (
    <DashboardLayout>
      <div className="dashboard container-fluid p-4">
        <div className="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pb-2 mb-3">
          <h1 className="h2">Dashboard</h1>
          <div className="btn-toolbar mb-2 mb-md-0">
        <div className="btn-group me-2">
          <button type="button" className="btn btn-sm btn-outline-secondary">Share</button>
          <button type="button" className="btn btn-sm btn-outline-secondary">Export</button>
        </div>
        <button type="button" className="btn btn-sm btn-outline-secondary dropdown-toggle">
          <i className="bi bi-calendar"></i>
          This week
        </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="row g-3 mb-4">
          <div className="col-md-3">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-2">Total Users</h6>
                <h3 className="mb-0 fw-bold">2,543</h3>
                <small className="text-success">
                  <i className="bi bi-arrow-up"></i> 12% from last month
                </small>
              </div>
              <div className={`icon-box bg-primary bg-opacity-10`}>
                <i className="bi bi-people fs-3 text-primary"></i>
              </div>
            </div>
          </div>
        </div>
          </div>

          <div className="col-md-3">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-2">Revenue</h6>
                <h3 className="mb-0 fw-bold">$45,231</h3>
                <small className="text-success">
                  <i className="bi bi-arrow-up"></i> 8% from last month
                </small>
              </div>
              <div className={`icon-box bg-success bg-opacity-10`}>
                <i className="bi bi-currency-dollar fs-3 text-success"></i>
              </div>
            </div>
          </div>
        </div>
          </div>

          <div className="col-md-3">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-2">Orders</h6>
                <h3 className="mb-0 fw-bold">1,234</h3>
                <small className="text-danger">
                  <i className="bi bi-arrow-down"></i> 3% from last month
                </small>
              </div>
              <div className={`icon-box bg-warning bg-opacity-10`}>
                <i className="bi bi-cart fs-3 text-warning"></i>
              </div>
            </div>
          </div>
        </div>
          </div>

          <div className="col-md-3">
        <div className="card border-0 shadow-sm">
          <div className="card-body">
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <h6 className="text-muted mb-2">Visitors</h6>
                <h3 className="mb-0 fw-bold">8,462</h3>
                <small className="text-success">
                  <i className="bi bi-arrow-up"></i> 15% from last month
                </small>
              </div>
              <div className={`icon-box bg-info bg-opacity-10`}>
                <i className="bi bi-eye fs-3 text-info"></i>
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="row">
          <div className="col-12">
        <div className="card border-0 shadow-sm mb-4">
          <div className="card-header bg-white py-3">
            <h5 className="mb-0 fw-bold">Recent Activity</h5>
          </div>
          <div className="card-body">
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Activity</th>
                    <th>Date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className={`avatar bg-primary text-white me-2`}>JD</div>
                        John Doe
                      </div>
                    </td>
                    <td>Created new project</td>
                    <td>2 hours ago</td>
                    <td><span className="badge bg-success">Completed</span></td>
                  </tr>
                  <tr>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className={`avatar bg-info text-white me-2`}>JS</div>
                        Jane Smith
                      </div>
                    </td>
                    <td>Updated profile</td>
                    <td>5 hours ago</td>
                    <td><span className="badge bg-success">Completed</span></td>
                  </tr>
                  <tr>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className={`avatar bg-warning text-white me-2`}>MJ</div>
                        Mike Johnson
                      </div>
                    </td>
                    <td>Uploaded documents</td>
                    <td>1 day ago</td>
                    <td><span className="badge bg-warning">Pending</span></td>
                  </tr>
                  <tr>
                    <td>
                      <div className="d-flex align-items-center">
                        <div className={`avatar bg-danger text-white me-2`}>EB</div>
                        Emily Brown
                      </div>
                    </td>
                    <td>Deleted account</td>
                    <td>2 days ago</td>
                    <td><span className="badge bg-danger">Failed</span></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
          </div>
      </div>
    </div>
    </DashboardLayout>
  )
}
