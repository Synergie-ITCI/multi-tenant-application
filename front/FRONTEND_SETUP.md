# Next.js Frontend Integration

Complete frontend setup to consume the FastAPI backend.

## Setup Complete ✅

### Files Created

```
front/
├── .env.local                      ✅ Environment variables
├── .env.example                    ✅ Environment template
├── src/
│   ├── types/
│   │   └── api.ts                  ✅ TypeScript interfaces
│   │
│   ├── lib/
│   │   └── api-client.ts           ✅ API client singleton
│   │
│   ├── contexts/
│   │   └── AuthContext.tsx         ✅ Authentication context
│   │
│   └── app/
│       ├── login/
│       │   └── page.tsx            ✅ Login page
│       │
│       ├── users/                  (Your existing pages)
│       ├── tenants/                (Your existing pages)
│       └── workspaces/             (Your existing pages)
```

---

## Configuration

### 1. Environment Variables

File: `.env.local`
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=MTA Dashboard
NEXT_PUBLIC_APP_VERSION=1.0.0
```

### 2. API Client

The API client (`src/lib/api-client.ts`) provides:
- ✅ Automatic JWT token management
- ✅ Request/response handling
- ✅ Error handling with auto-redirect on 401
- ✅ Pagination support
- ✅ All CRUD operations for Users, Tenants, Workspaces

---

## Usage Examples

### Authentication

```typescript
import apiClient from '@/lib/api-client';

// Login
const response = await apiClient.login({
  email: 'admin@example.com',
  password: 'Admin@123'
});
// Token is automatically saved

// Get current user
const user = await apiClient.getCurrentUser();

// Logout
apiClient.logout();
```

### Using Auth Context (Recommended)

```typescript
'use client';

import { useAuth } from '@/contexts/AuthContext';

export default function MyComponent() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return <div>Please login</div>;
  }

  return (
    <div>
      <h1>Welcome, {user?.full_name}</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

### Fetching Users

```typescript
import apiClient from '@/lib/api-client';

// Get all users
const { data: users, total } = await apiClient.getUsers();

// With pagination
const { data, total } = await apiClient.getUsers({
  skip: 0,
  limit: 20,
  search: 'john'
});

// Get single user
const user = await apiClient.getUser(1);

// Create user
const newUser = await apiClient.createUser({
  email: 'user@example.com',
  full_name: 'John Doe',
  password: 'SecurePass123',
  phone_number: '1234567890'
});

// Update user
const updated = await apiClient.updateUser(1, {
  full_name: 'Jane Doe'
});

// Delete user
await apiClient.deleteUser(1); // Soft delete
await apiClient.deleteUser(1, true); // Hard delete
```

### Fetching Tenants

```typescript
// Get all tenants
const { data: tenants, total } = await apiClient.getTenants();

// With search
const { data, total } = await apiClient.getTenants({
  search: 'acme'
});

// Get single tenant
const tenant = await apiClient.getTenant(1);

// Create tenant
const newTenant = await apiClient.createTenant({
  name: 'Acme Corp',
  slug: 'acme-corp',
  plan_code: 'PREMIUM'
});

// Update tenant
await apiClient.updateTenant(1, {
  status: 'Suspended'
});

// Delete tenant
await apiClient.deleteTenant(1);
```

### Fetching Workspaces

```typescript
// Get all workspaces
const { data: workspaces, total } = await apiClient.getWorkspaces();

// Filter by tenant
const { data, total } = await apiClient.getWorkspaces({
  tenant_id: 1
});

// With search and pagination
const { data, total } = await apiClient.getWorkspaces({
  tenant_id: 1,
  search: 'dev',
  skip: 0,
  limit: 20
});

// Get single workspace
const workspace = await apiClient.getWorkspace(1);

// Create workspace
const newWorkspace = await apiClient.createWorkspace({
  tenant_id: 1,
  name: 'Development',
  code: 'DEV'
});

// Update workspace
await apiClient.updateWorkspace(1, {
  status: 'Archived'
});

// Delete workspace
await apiClient.deleteWorkspace(1);
```

---

## Example Component

Here's a complete example component using the API client:

```typescript
'use client';

import { useState, useEffect } from 'react';
import apiClient from '@/lib/api-client';
import { User } from '@/types/api';

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const { data } = await apiClient.getUsers({ limit: 100 });
      setUsers(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure?')) return;
    
    try {
      await apiClient.deleteUser(id);
      await loadUsers(); // Reload list
    } catch (err) {
      alert('Delete failed: ' + err);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div className="alert alert-danger">{error}</div>;

  return (
    <div>
      <h1>Users</h1>
      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map(user => (
            <tr key={user.id}>
              <td>{user.id}</td>
              <td>{user.full_name}</td>
              <td>{user.email}</td>
              <td>{user.status}</td>
              <td>
                <button 
                  className="btn btn-sm btn-danger"
                  onClick={() => handleDelete(user.id)}
                >
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
```

---

## Running the Application

### 1. Start Backend (FastAPI)

```bash
cd fast
source .venv/bin/activate  # or .venv\Scripts\activate on Windows
uvicorn app.main:app --reload
```

Backend will run on: **http://localhost:8000**

### 2. Start Frontend (Next.js)

```bash
cd front
npm install  # if not done already
npm run dev
```

Frontend will run on: **http://localhost:3000**

### 3. Login

Navigate to **http://localhost:3000/login** and use:
- Email: `admin@example.com`
- Password: `Admin@123`

---

## API Client Features

### Automatic Token Management
- Token stored in localStorage
- Automatically included in all requests
- Auto-cleared on 401 responses

### Error Handling
- 401: Auto-redirect to login
- 403: Forbidden error
- 404: Not found error
- Other errors: Descriptive messages

### Pagination
- Automatically extracts `X-Total-Count` header
- Returns `{ data: T[], total: number }`

### Type Safety
- Full TypeScript support
- Interfaces match FastAPI schemas exactly
- Autocomplete for all API methods

---

## Updating Existing Pages

To update your existing pages to use the new API client:

### Before (if using fetch directly):
```typescript
const response = await fetch('http://localhost:8000/users');
const users = await response.json();
```

### After (using API client):
```typescript
import apiClient from '@/lib/api-client';

const { data: users } = await apiClient.getUsers();
```

---

## TypeScript Types

All types are defined in `src/types/api.ts`:

- `User`, `UserCreate`, `UserUpdate`
- `Tenant`, `TenantCreate`, `TenantUpdate`
- `Workspace`, `WorkspaceCreate`, `WorkspaceUpdate`
- `LoginRequest`, `LoginResponse`
- `PaginationParams`, `PaginatedResponse<T>`
- `APIError`

Import them as needed:
```typescript
import type { User, Tenant, Workspace } from '@/types/api';
```

---

## Next Steps

1. **Wrap your app with AuthProvider** in `src/app/layout.tsx`:
   ```typescript
   import { AuthProvider } from '@/contexts/AuthContext';
   
   export default function RootLayout({ children }) {
     return (
       <html>
         <body>
           <AuthProvider>
             {children}
           </AuthProvider>
         </body>
       </html>
     );
   }
   ```

2. **Update existing pages** to use the API client and types

3. **Add protected route middleware** (optional)

4. **Implement error boundaries** for better error handling

---

## Testing

### Test Login
```bash
# Navigate to login page
open http://localhost:3000/login

# Enter credentials
Email: admin@example.com
Password: Admin@123
```

### Test API Calls (Browser Console)
```javascript
// After logging in, open browser console

// Get users
const { data } = await apiClient.getUsers();
console.log(data);

// Get tenants
const { data: tenants } = await apiClient.getTenants();
console.log(tenants);
```

---

## Summary

✅ **API Client created** - Singleton with all CRUD operations  
✅ **TypeScript types** - Full type safety  
✅ **Authentication context** - React context for auth state  
✅ **Login page** - Complete with error handling  
✅ **Auto token management** - LocalStorage + auto-refresh  
✅ **Error handling** - 401 redirect, descriptive errors  
✅ **Pagination support** - Built-in total count  
✅ **Environment config** - .env.local for API URL  

**Your frontend is ready to integrate with the FastAPI backend!** 🚀
