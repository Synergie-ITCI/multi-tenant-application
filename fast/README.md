# MTA API

FastAPI application for MTA project.

## Setup

1. Create a virtual environment and install dependencies:
   ```bash
   python -m venv .venv
   source .venv/bin/activate  # On Windows: .venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. Configure environment variables:
   ```bash
   cp .env.example .env
   # Update DATABASE_URL and JWT_SECRET in .env
   ```

3. Run database migrations:
   ```bash
   alembic upgrade head
   ```

4. Run the application:
   ```bash
   uvicorn app.main:app --reload
   ```

5. (Optional) Seed sample data:
   ```bash
   # Create admin user (recommended first)
   python -m app.create_admin
   
   # Create 100 sample users for testing
   python -m app.seed_users --count 100
   ```

6. Access the API:
   - API: http://localhost:8000
   - Documentation: http://localhost:8000/docs
   - Health Check: http://localhost:8000/health

## Code Organization

This project follows clear naming conventions for easy navigation. See [CONVENTIONS.md](CONVENTIONS.md) for details.

**Quick reference:**
- `app/model/` - Database models (`TenantModel`)
- `app/schema/` - Pydantic schemas (`TenantSchema`, `TenantCreateSchema`)
- `app/db/` - Repositories (`TenantRepository`)
- `app/api/` - API routers (organized by entity)

## Database Migrations

This project uses Alembic for database migrations. See [alembic/README.md](alembic/README.md) for detailed migration commands.

Quick commands:
```bash
# Check current migration status
alembic current

# Create new migration
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head
```

## Stack

- **FastAPI** - Web framework
- **SQLAlchemy** - ORM
- **MySQL** - Database (via PyMySQL)
- **Alembic** - Database migrations
- **JWT** - Authentication
- **Bcrypt** - Password hashing

## API Endpoints

### Tenants

**List Tenants**
- `GET /tenants` - List tenants with pagination and search
  - Query params: 
    - `search` (optional) - Search by name or slug
    - `skip` (optional, default: 0) - Pagination offset
    - `limit` (optional, default: 100) - Results per page
  - Response headers: `X-Total-Count` - Total matching records

**Create Tenant**
- `POST /tenants` - Create a new tenant
  - Body: `{ name, slug, status?, plan_code?, timezone? }`
  - Validates unique slug

**Get Tenant**
- `GET /tenants/{tenant_id}` - Get a single tenant by ID

**Update Tenant**
- `PUT /tenants/{tenant_id}` - Update an existing tenant
  - Body: `{ name?, slug?, status?, plan_code?, timezone? }`
  - Validates unique slug if changed

**Delete Tenant**
- `DELETE /tenants/{tenant_id}` - Delete a tenant
  - Query param: `hard_delete` (optional, default: false)
    - `false` - Soft delete (sets status to 'Deleted')
    - `true` - Hard delete (permanently removes from database)

---

---

### Users

**List Users**
- `GET /users` - List users with pagination and search
  - Query params: 
    - `search` (optional) - Search by name, email, or phone
    - `skip` (optional, default: 0) - Pagination offset
    - `limit` (optional, default: 100) - Results per page
  - Response headers: `X-Total-Count` - Total matching records
  - Note: Password hash is excluded from response

**Create User**
- `POST /users` - Create a new user
  - Body: `{ email, full_name, password, phone_number, status? }`
  - Validates unique email
  - Password is automatically hashed

**Get User**
- `GET /users/{user_id}` - Get a single user by ID

**Update User**
- `PUT /users/{user_id}` - Update an existing user
  - Body: `{ email?, full_name?, password?, phone_number?, status? }`
  - Validates unique email if changed
  - Password is automatically hashed if provided

**Delete User**
- `DELETE /users/{user_id}` - Delete a user
  - Query param: `hard_delete` (optional, default: false)
    - `false` - Soft delete (sets status to 'Inactive')
    - `true` - Hard delete (permanently removes from database)

**Login**
- `POST /users/login` - Authenticate a user
  - Body: `{ email, password }`
  - Returns user data if authentication successful
  - Updates last_login_at timestamp
  - Returns 401 for invalid credentials
  - Returns 403 for inactive accounts

---

### Workspaces

**List Workspaces**
- `GET /workspaces` - List workspaces with pagination and filters
  - Query params:
    - `search` (optional) - Search by name or code
    - `tenant_id` (optional) - Filter by tenant
    - `skip` (optional, default: 0) - Pagination offset
    - `limit` (optional, default: 100) - Results per page
  - Response headers: `X-Total-Count` - Total matching records

**Create Workspace**
- `POST /workspaces` - Create a new workspace
  - Body: `{ tenant_id, name, code?, status? }`
  - Validates tenant exists
  - Validates unique tenant_id + code combination

**Get Workspace**
- `GET /workspaces/{workspace_id}` - Get a single workspace by ID

**Update Workspace**
- `PUT /workspaces/{workspace_id}` - Update an existing workspace
  - Body: `{ name?, code?, status? }`
  - Validates unique tenant_id + code if code is changed

**Delete Workspace**
- `DELETE /workspaces/{workspace_id}` - Delete a workspace
  - Query param: `hard_delete` (optional, default: false)
    - `false` - Soft delete (sets status to 'Archived')
    - `true` - Hard delete (permanently removes from database)

## Documentation

- [CONVENTIONS.md](CONVENTIONS.md) - Code organization and naming conventions
- [JWT_AUTHENTICATION.md](JWT_AUTHENTICATION.md) - JWT authentication setup and usage
- [API_REFERENCE.md](API_REFERENCE.md) - Detailed API documentation with examples
- [USERS_API.md](USERS_API.md) - Users API implementation details
- [ADMIN_USER.md](ADMIN_USER.md) - Admin user setup and credentials
- [SEED_USERS.md](SEED_USERS.md) - Sample data generation for testing
- [alembic/README.md](alembic/README.md) - Database migration guide
