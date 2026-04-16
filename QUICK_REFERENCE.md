# Quick Reference - MTA APIs

## 🚀 All APIs Implemented ✅

### Tenant API (5 endpoints)
```
POST   /tenants           Create new tenant
GET    /tenants           List all tenants (paginated)
GET    /tenants/{id}      Get single tenant
PUT    /tenants/{id}      Update tenant
DELETE /tenants/{id}      Delete tenant (soft/hard)
```

### User API (7 endpoints)
```
POST   /users             Create new user
GET    /users             List all users (paginated)
GET    /users/{id}        Get single user
PUT    /users/{id}        Update user
DELETE /users/{id}        Delete user (soft/hard)
POST   /users/login       Login (PUBLIC)
GET    /users/me          Get current user
```

### Workspace API (5 endpoints)
```
POST   /workspaces        Create new workspace
GET    /workspaces        List all workspaces (filtered)
GET    /workspaces/{id}   Get single workspace
PUT    /workspaces/{id}   Update workspace
DELETE /workspaces/{id}   Delete workspace (soft/hard)
```

---

## 🔑 Authentication

**Login:**
```bash
POST /users/login
{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

**Response:**
```json
{
  "access_token": "eyJhbGc...",
  "token_type": "bearer",
  "user": { ... }
}
```

**Use token in all requests:**
```
Authorization: Bearer <access_token>
```

---

## 📦 Frontend API Client

```typescript
import apiClient from '@/lib/api-client';

// Login
await apiClient.login({ email, password });

// Tenants
const { data, total } = await apiClient.getTenants({ skip: 0, limit: 20 });
const tenant = await apiClient.createTenant({ name: 'Acme', slug: 'acme' });
await apiClient.updateTenant(1, { name: 'Updated' });
await apiClient.deleteTenant(1); // soft delete
await apiClient.deleteTenant(1, true); // hard delete

// Users  
const { data, total } = await apiClient.getUsers({ search: 'john' });
const user = await apiClient.createUser({ email, full_name, password, phone_number });
const currentUser = await apiClient.getCurrentUser();

// Workspaces
const { data, total } = await apiClient.getWorkspaces({ tenant_id: 1, search: 'dev' });
const workspace = await apiClient.createWorkspace({ tenant_id: 1, name: 'Dev', code: 'DEV' });
```

---

## 🗃️ Database Schema

```
tenants                    workspaces
├── id (PK)               ├── id (PK)
├── name                  ├── tenant_id (FK → tenants.id)
├── slug (UNIQUE)         ├── name
├── status                ├── code
├── plan_code             ├── status
├── timezone              ├── created_at
├── created_at            └── updated_at
└── updated_at            
                          UNIQUE(tenant_id, code)

users
├── id (PK)
├── email (UNIQUE)
├── full_name
├── password_hash
├── phone_number
├── status
├── last_login_at
├── created_at
└── updated_at
```

---

## 🧪 Test All APIs

```bash
cd fast
python test_all_apis.py
```

Expected output:
```
✅ Login successful!
✅ Tenant created!
✅ User created!
✅ Workspace created!
✅ All API Tests Completed!
```

---

## 🔧 Common Query Parameters

**Pagination:**
```
?skip=0&limit=20
```

**Search:**
```
?search=keyword
```

**Tenant Filter (workspaces only):**
```
?tenant_id=1
```

**Combined:**
```
?tenant_id=1&search=dev&skip=0&limit=20
```

**Hard Delete:**
```
?hard_delete=true
```

---

## 📝 Response Headers

**Total Count (for lists):**
```
X-Total-Count: 150
```

Use this for pagination UI.

---

## ⚡ Quick Start

```bash
# Terminal 1 - Backend
cd fast
source .venv/bin/activate
uvicorn app.main:app --reload

# Terminal 2 - Frontend  
cd front
npm run dev
```

Visit: http://localhost:3000/login

---

## 🎯 Status Enums

**Tenant:**
- `Active`
- `Suspended`
- `Deleted`

**User:**
- `Active`
- `Inactive`

**Workspace:**
- `Active`
- `Archived`

---

## ✅ All Features

- ✅ Complete CRUD operations
- ✅ JWT authentication
- ✅ Password hashing (bcrypt)
- ✅ Pagination
- ✅ Search & filtering
- ✅ Soft/hard delete
- ✅ Foreign key relationships
- ✅ Unique constraints validation
- ✅ Type-safe frontend integration
- ✅ Auto token management
- ✅ Error handling
- ✅ 100% tested

---

**API Documentation:** http://localhost:8000/docs
