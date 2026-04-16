# Workspace Users API Documentation

## Overview
The Workspace Users API manages the many-to-many relationship between users and workspaces, including their roles within each workspace.

## Database Schema

```sql
CREATE TABLE `workspace_users` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `tenant_id` bigint(20) unsigned NOT NULL,
  `workspace_id` bigint(20) unsigned NOT NULL,
  `user_id` bigint(20) unsigned NOT NULL,
  `role` enum('owner','admin','member','viewer') NOT NULL DEFAULT 'member',
  `joined_at` timestamp NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_workspace_user` (`workspace_id`,`user_id`),
  KEY `idx_tenant` (`tenant_id`),
  KEY `idx_user` (`user_id`),
  CONSTRAINT `fk_wu_tenant` FOREIGN KEY (`tenant_id`) REFERENCES `tenants` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wu_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_wu_workspace` FOREIGN KEY (`workspace_id`) REFERENCES `workspaces` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci
```

## Roles

- **owner**: Full control over the workspace, including deletion
- **admin**: Can manage workspace settings and members
- **member**: Can access and contribute to the workspace
- **viewer**: Read-only access to the workspace

## API Endpoints

### Base URL
```
/workspace-users
```

All endpoints require authentication via Bearer token.

---

### 1. List Workspace Users
Get a paginated list of workspace user assignments with optional filters.

**Endpoint:** `GET /workspace-users`

**Query Parameters:**
- `workspace_id` (optional, integer): Filter by workspace
- `user_id` (optional, integer): Filter by user
- `tenant_id` (optional, integer): Filter by tenant
- `role` (optional, string): Filter by role (owner, admin, member, viewer)
- `skip` (optional, integer, default: 0): Pagination offset
- `limit` (optional, integer, default: 100): Pagination limit

**Response Headers:**
- `X-Total-Count`: Total number of matching records

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "tenant_id": 1,
    "workspace_id": 5,
    "user_id": 10,
    "role": "admin",
    "joined_at": "2026-02-14T10:00:00"
  }
]
```

---

### 2. Add User to Workspace
Add a user to a workspace with a specified role.

**Endpoint:** `POST /workspace-users`

**Request Body:**
```json
{
  "tenant_id": 1,
  "workspace_id": 5,
  "user_id": 10,
  "role": "member"
}
```

**Response:** `201 Created`
```json
{
  "id": 1,
  "tenant_id": 1,
  "workspace_id": 5,
  "user_id": 10,
  "role": "member",
  "joined_at": "2026-02-14T10:00:00"
}
```

**Error Responses:**
- `400 Bad Request`: User already exists in workspace
- `404 Not Found`: Tenant, workspace, or user not found

---

### 3. Get Workspace User
Get a single workspace user assignment by ID.

**Endpoint:** `GET /workspace-users/{workspace_user_id}`

**Response:** `200 OK`
```json
{
  "id": 1,
  "tenant_id": 1,
  "workspace_id": 5,
  "user_id": 10,
  "role": "member",
  "joined_at": "2026-02-14T10:00:00"
}
```

**Error Responses:**
- `404 Not Found`: Workspace user not found

---

### 4. Update Workspace User Role
Update a user's role in a workspace.

**Endpoint:** `PUT /workspace-users/{workspace_user_id}`

**Request Body:**
```json
{
  "role": "admin"
}
```

**Response:** `200 OK`
```json
{
  "id": 1,
  "tenant_id": 1,
  "workspace_id": 5,
  "user_id": 10,
  "role": "admin",
  "joined_at": "2026-02-14T10:00:00"
}
```

**Error Responses:**
- `404 Not Found`: Workspace user not found

---

### 5. Remove User from Workspace
Remove a user from a workspace.

**Endpoint:** `DELETE /workspace-users/{workspace_user_id}`

**Response:** `204 No Content`

**Error Responses:**
- `404 Not Found`: Workspace user not found

---

### 6. Get Users in Workspace
Get all users assigned to a specific workspace.

**Endpoint:** `GET /workspace-users/workspace/{workspace_id}/users`

**Query Parameters:**
- `role` (optional, string): Filter by role
- `skip` (optional, integer, default: 0): Pagination offset
- `limit` (optional, integer, default: 100): Pagination limit

**Response Headers:**
- `X-Total-Count`: Total number of users in the workspace

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "tenant_id": 1,
    "workspace_id": 5,
    "user_id": 10,
    "role": "admin",
    "joined_at": "2026-02-14T10:00:00"
  },
  {
    "id": 2,
    "tenant_id": 1,
    "workspace_id": 5,
    "user_id": 11,
    "role": "member",
    "joined_at": "2026-02-14T11:00:00"
  }
]
```

**Error Responses:**
- `404 Not Found`: Workspace not found

---

### 7. Get Workspaces for User
Get all workspaces assigned to a specific user.

**Endpoint:** `GET /workspace-users/user/{user_id}/workspaces`

**Query Parameters:**
- `role` (optional, string): Filter by role
- `skip` (optional, integer, default: 0): Pagination offset
- `limit` (optional, integer, default: 100): Pagination limit

**Response Headers:**
- `X-Total-Count`: Total number of workspaces for the user

**Response:** `200 OK`
```json
[
  {
    "id": 1,
    "tenant_id": 1,
    "workspace_id": 5,
    "user_id": 10,
    "role": "admin",
    "joined_at": "2026-02-14T10:00:00"
  },
  {
    "id": 3,
    "tenant_id": 1,
    "workspace_id": 7,
    "user_id": 10,
    "role": "owner",
    "joined_at": "2026-02-13T15:00:00"
  }
]
```

**Error Responses:**
- `404 Not Found`: User not found

---

## Examples

### Add a user as admin to a workspace
```bash
curl -X POST "http://localhost:8000/workspace-users" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tenant_id": 1,
    "workspace_id": 5,
    "user_id": 10,
    "role": "admin"
  }'
```

### Get all admins in a workspace
```bash
curl -X GET "http://localhost:8000/workspace-users/workspace/5/users?role=admin" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Update user role from member to admin
```bash
curl -X PUT "http://localhost:8000/workspace-users/1" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "role": "admin"
  }'
```

### Remove user from workspace
```bash
curl -X DELETE "http://localhost:8000/workspace-users/1" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Get all workspaces for a user
```bash
curl -X GET "http://localhost:8000/workspace-users/user/10/workspaces" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Testing

Run the test script to verify all endpoints:

```bash
python fast/test_workspace_users_api.py
```

Make sure the FastAPI server is running:
```bash
cd fast
uvicorn app.main:app --reload
```

---

## Implementation Files

- **Model**: `fast/app/model/workspace_user_model.py`
- **Schema**: `fast/app/schema/workspace_user_schema.py`
- **Repository**: `fast/app/db/workspace_user_repository.py`
- **Router**: `fast/app/api/workspace_user/router.py`
- **Test**: `fast/test_workspace_users_api.py`
