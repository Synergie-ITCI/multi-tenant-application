# MTA Project - Full Stack Integration

Complete FastAPI backend + Next.js frontend integration.

## Project Structure

```
mta/
├── fast/                          # FastAPI Backend
│   ├── app/
│   │   ├── api/                   # API routes
│   │   │   ├── tenant/
│   │   │   ├── user/
│   │   │   └── workspace/
│   │   ├── model/                 # Database models
│   │   ├── schema/                # Pydantic schemas
│   │   ├── db/                    # Repositories
│   │   └── security/              # JWT authentication
│   ├── alembic/                   # Database migrations
│   ├── .env                       # Backend config
│   └── requirements.txt
│
└── front/                         # Next.js Frontend
    ├── src/
    │   ├── app/                   # Pages
    │   │   ├── login/
    │   │   ├── users/
    │   │   ├── tenants/
    │   │   └── workspaces/
    │   ├── lib/
    │   │   └── api-client.ts      # API integration
    │   ├── contexts/
    │   │   └── AuthContext.tsx    # Auth state
    │   └── types/
    │       └── api.ts             # TypeScript types
    ├── .env.local                 # Frontend config
    └── package.json
```

---

## Quick Start

### 1. Start Backend (Terminal 1)

```bash
cd fast
source .venv/bin/activate          # or .venv\Scripts\activate on Windows
uvicorn app.main:app --reload
```

✅ Backend running on: **http://localhost:8000**  
✅ API Docs: **http://localhost:8000/docs**

### 2. Start Frontend (Terminal 2)

```bash
cd front
npm install                        # if not done already
npm run dev
```

✅ Frontend running on: **http://localhost:3000**

### 3. Login

Navigate to: **http://localhost:3000/login**

**Credentials:**
- Email: `admin@example.com`
- Password: `Admin@123`

---

## Backend APIs (FastAPI)

### Endpoints Summary

| Resource | Endpoints | Protected |
|----------|-----------|-----------|
| **Tenants** | 5 (GET, POST, GET/:id, PUT/:id, DELETE/:id) | ✅ All |
| **Users** | 7 (GET, POST, GET/:id, PUT/:id, DELETE/:id, POST/login, GET/me) | ✅ 6 + 1 public |
| **Workspaces** | 5 (GET, POST, GET/:id, PUT/:id, DELETE/:id) | ✅ All |
| **Total** | **17 endpoints** | **16 protected + 1 public** |

### Features

✅ JWT authentication  
✅ Password hashing (bcrypt)  
✅ Foreign key relationships  
✅ Pagination with total count  
✅ Search functionality  
✅ Soft/hard delete  
✅ Database migrations (Alembic)  
✅ 101 seed users in database  

### Documentation

- [JWT_AUTHENTICATION.md](fast/JWT_AUTHENTICATION.md) - Auth setup
- [USERS_API.md](fast/USERS_API.md) - Users endpoints
- [WORKSPACES_API.md](fast/WORKSPACES_API.md) - Workspaces endpoints
- [ADMIN_USER.md](fast/ADMIN_USER.md) - Admin credentials
- [SEED_USERS.md](fast/SEED_USERS.md) - Sample data

---

## Frontend (Next.js)

### Features

✅ TypeScript support  
✅ API client with auto token management  
✅ Authentication context  
✅ Login page  
✅ Protected routes  
✅ Type-safe API calls  
✅ Error handling with auto-redirect  
✅ Pagination support  

### API Client Usage

```typescript
import apiClient from '@/lib/api-client';

// Login
await apiClient.login({ email, password });

// Get users
const { data: users, total } = await apiClient.getUsers();

// Create tenant
const tenant = await apiClient.createTenant({
  name: 'Acme Corp',
  slug: 'acme-corp'
});

// Get workspaces for a tenant
const { data } = await apiClient.getWorkspaces({
  tenant_id: 1,
  search: 'dev'
});
```

### Documentation

- [FRONTEND_SETUP.md](front/FRONTEND_SETUP.md) - Complete integration guide

---

## Database Schema

### Tables

1. **users** (101 records)
   - Admin: admin@example.com / Admin@123
   - 100 seed users: Password123!

2. **tenants**
   - id, name, slug, status, plan_code, timezone

3. **workspaces**
   - id, tenant_id (FK), name, code, status
   - Unique: (tenant_id, code)

### Relationships

```
tenants (1) ─────< workspaces (many)
```

---

## API Integration Flow

```
┌─────────────┐         ┌─────────────┐         ┌──────────┐
│  Next.js    │────────>│  FastAPI    │────────>│  MySQL   │
│  Frontend   │  HTTP   │  Backend    │  SQL    │ Database │
│ :3000       │<────────│  :8000      │<────────│  :3306   │
└─────────────┘  JSON   └─────────────┘  Data   └──────────┘
      │
      ├─ JWT Token in localStorage
      ├─ Authorization: Bearer <token>
      └─ Auto-redirect on 401
```

---

## Environment Configuration

### Backend (.env)

```bash
DATABASE_URL=mysql+pymysql://root:root@127.0.0.1:3306/Workspace
JWT_SECRET=your-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRES_MINUTES=60
```

### Frontend (.env.local)

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_NAME=MTA Dashboard
NEXT_PUBLIC_APP_VERSION=1.0.0
```

---

## Development Workflow

### Making Changes

1. **Backend Changes:**
   - Modify models: `fast/app/model/*.py`
   - Create migration: `alembic revision --autogenerate -m "description"`
   - Apply migration: `alembic upgrade head`
   - Update schemas: `fast/app/schema/*.py`
   - Update repositories: `fast/app/db/*_repository.py`
   - Update routes: `fast/app/api/*/router.py`

2. **Frontend Changes:**
   - Update types: `front/src/types/api.ts`
   - Update API client: `front/src/lib/api-client.ts`
   - Update components: `front/src/app/*/page.tsx`

### Testing

**Backend:**
```bash
cd fast
# Run test auth script
python -m app.test_auth

# Or use curl
curl -X POST http://localhost:8000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}'
```

**Frontend:**
```bash
cd front
npm run dev
# Visit http://localhost:3000/login
```

---

## Common Tasks

### Add New User (Backend)
```bash
cd fast
python -m app.create_admin  # Create admin
python -m app.seed_users --count 50  # Add 50 users
```

### Reset Database
```bash
cd fast
alembic downgrade base
alembic upgrade head
python -m app.create_admin
python -m app.seed_users
```

### Update Dependencies

**Backend:**
```bash
cd fast
pip install -r requirements.txt
```

**Frontend:**
```bash
cd front
npm install
```

---

## Deployment Checklist

### Backend

- [ ] Change `JWT_SECRET` to secure random string
- [ ] Update `DATABASE_URL` for production
- [ ] Set `JWT_EXPIRES_MINUTES` appropriately
- [ ] Enable HTTPS
- [ ] Set up CORS for production domain
- [ ] Run migrations: `alembic upgrade head`
- [ ] Create admin user: `python -m app.create_admin`

### Frontend

- [ ] Update `NEXT_PUBLIC_API_URL` to production API
- [ ] Build: `npm run build`
- [ ] Test production build: `npm start`
- [ ] Configure hosting (Vercel, etc.)

---

## Troubleshooting

### Backend Won't Start

```bash
# Check if port 8000 is in use
lsof -i :8000

# Check database connection
mysql -u root -p -h 127.0.0.1 -P 3306 Workspace
```

### Frontend Can't Connect

- Check `NEXT_PUBLIC_API_URL` in `.env.local`
- Verify backend is running on correct port
- Check browser console for CORS errors
- Verify token in localStorage (DevTools > Application > Local Storage)

### Authentication Issues

- Clear localStorage: `localStorage.clear()`
- Verify JWT_SECRET matches in backend
- Check token expiration time
- Test login endpoint directly with curl

---

## Project Statistics

### Backend
- **3 Resources:** Tenants, Users, Workspaces
- **17 Endpoints:** 16 protected + 1 public
- **3 Models:** With relationships
- **101 Users:** In database (1 admin + 100 seed)
- **Files:** ~25 Python files

### Frontend
- **4 Core Files:** API client, types, auth context, login
- **3 Resource Pages:** Users, Tenants, Workspaces
- **Full TypeScript:** Type-safe API calls
- **Authentication:** JWT with auto-refresh

---

## Summary

✅ **Backend:** Complete REST API with JWT authentication  
✅ **Frontend:** Next.js with TypeScript integration  
✅ **Database:** MySQL with migrations  
✅ **Authentication:** Secure JWT tokens  
✅ **Documentation:** Comprehensive guides  
✅ **Type Safety:** TypeScript types match API schemas  
✅ **Production Ready:** Scalable architecture  

**Your full-stack MTA application is complete and ready to use!** 🎉
