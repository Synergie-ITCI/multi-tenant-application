# Workspaces API Implementation

Complete CRUD API for the workspaces table with foreign key relationship to tenants.

## Table Structure

```sql
CREATE TABLE workspaces (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  tenant_id     BIGINT UNSIGNED NOT NULL,
  name          VARCHAR(120) NOT NULL,
  code          VARCHAR(50),
  status        ENUM('Active', 'Archived') DEFAULT 'Active',
  created_at    DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME ON UPDATE CURRENT_TIMESTAMP,
  
  UNIQUE KEY uq_workspace_tenant_code (tenant_id, code),
  KEY idx_workspace_tenant (tenant_id),
  FOREIGN KEY fk_workspace_tenant (tenant_id) REFERENCES tenants(id)
)
```

---

## Files Created

```
app/
├── model/
│   └── workspace_model.py         ✅ WorkspaceModel with FK to tenant
├── schema/
│   └── workspace_schema.py        ✅ WorkspaceSchema, Create, Update
├── db/
│   └── workspace_repository.py    ✅ WorkspaceRepository with CRUD
└── api/
    └── workspace/
        ├── __init__.py             ✅ Package init
        └── router.py               ✅ Protected API endpoints
```

---

## Features Implemented

### 1. Model (`workspace_model.py`)
- SQLAlchemy model with foreign key to tenants
- Fields: id, tenant_id, name, code, status, created_at, updated_at
- Enum status: Active/Archived
- Foreign key constraint to tenants table
- Unique constraint on (tenant_id, code)
- Index on tenant_id for faster lookups

### 2. Schemas (`workspace_schema.py`)
- **WorkspaceSchema** - Response model
- **WorkspaceCreateSchema** - Create request (tenant_id required)
- **WorkspaceUpdateSchema** - Update request (all fields optional except tenant_id)

### 3. Repository (`workspace_repository.py`)
- `get_list()` - List with pagination, search, tenant filter
- `get_count()` - Total count with filters
- `get_by_id()` - Fetch by ID
- `get_by_tenant_and_code()` - Find by unique constraint
- `create()` - Create new workspace
- `update()` - Update existing workspace
- `delete()` - Hard delete (permanent)
- `soft_delete()` - Soft delete (status = 'Archived')

### 4. API Endpoints (`router.py`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/workspaces` | List workspaces (with filters) |
| `POST` | `/workspaces` | Create new workspace |
| `GET` | `/workspaces/{id}` | Get single workspace |
| `PUT` | `/workspaces/{id}` | Update workspace |
| `DELETE` | `/workspaces/{id}` | Delete workspace (soft/hard) |

---

## Key Features

### Foreign Key Validation
- Validates tenant exists before creating workspace
- Returns 404 if tenant not found

### Unique Constraint Validation
- Validates (tenant_id, code) uniqueness
- Returns 400 if combination already exists
- Only checked when code is provided (code is nullable)

### Filtering & Search
- **Filter by tenant:** `?tenant_id=1`
- **Search:** Searches name and code
- **Pagination:** `skip` and `limit` parameters

---

## API Examples

### Create Workspace

```bash
# Get auth token first
TOKEN=$(curl -s -X POST http://localhost:8000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}' \
  | jq -r '.access_token')

# Create workspace
curl -X POST "http://localhost:8000/workspaces" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "tenant_id": 1,
    "name": "Development Workspace",
    "code": "DEV",
    "status": "Active"
  }'
```

**Response:**
```json
{
  "id": 1,
  "tenant_id": 1,
  "name": "Development Workspace",
  "code": "DEV",
  "status": "Active",
  "created_at": "2026-02-14T16:00:00",
  "updated_at": null
}
```

### List Workspaces

```bash
# All workspaces
curl "http://localhost:8000/workspaces" \
  -H "Authorization: Bearer $TOKEN"

# Workspaces for specific tenant
curl "http://localhost:8000/workspaces?tenant_id=1" \
  -H "Authorization: Bearer $TOKEN"

# Search workspaces
curl "http://localhost:8000/workspaces?search=dev" \
  -H "Authorization: Bearer $TOKEN"

# With pagination
curl "http://localhost:8000/workspaces?skip=0&limit=20" \
  -H "Authorization: Bearer $TOKEN"
```

### Get Workspace by ID

```bash
curl "http://localhost:8000/workspaces/1" \
  -H "Authorization: Bearer $TOKEN"
```

### Update Workspace

```bash
curl -X PUT "http://localhost:8000/workspaces/1" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production Workspace",
    "code": "PROD"
  }'
```

### Delete Workspace

```bash
# Soft delete (Archive)
curl -X DELETE "http://localhost:8000/workspaces/1" \
  -H "Authorization: Bearer $TOKEN"

# Hard delete (Permanent)
curl -X DELETE "http://localhost:8000/workspaces/1?hard_delete=true" \
  -H "Authorization: Bearer $TOKEN"
```

---

## Validation Rules

- **tenant_id:** Must exist in tenants table (validated)
- **name:** Required, 1-120 characters
- **code:** Optional, max 50 characters
- **(tenant_id, code):** Must be unique combination
- **status:** Must be "Active" or "Archived"

---

## Error Responses

| Status | Error | Reason |
|--------|-------|--------|
| **400** | Code already exists | (tenant_id, code) combination exists |
| **401** | Unauthorized | No/invalid JWT token |
| **404** | Tenant not found | tenant_id doesn't exist |
| **404** | Workspace not found | workspace_id doesn't exist |

---

## Search & Filter Examples

### Filter by Tenant
Get all workspaces for tenant ID 1:
```bash
GET /workspaces?tenant_id=1
```

### Search by Name/Code
Search for workspaces with "dev" in name or code:
```bash
GET /workspaces?search=dev
```

### Combined Filters
Tenant 1's workspaces with "prod" search:
```bash
GET /workspaces?tenant_id=1&search=prod
```

### Pagination
Skip 10, get next 20:
```bash
GET /workspaces?skip=10&limit=20
```

---

## Database Relationship

```
┌──────────┐         ┌──────────────┐
│ tenants  │────┐    │  workspaces  │
├──────────┤    │    ├──────────────┤
│ id (PK)  │◄───┼────│ id (PK)      │
│ name     │    └────│ tenant_id(FK)│
│ slug     │         │ name         │
│ ...      │         │ code         │
└──────────┘         │ status       │
                     └──────────────┘
```

- One tenant can have multiple workspaces
- Each workspace belongs to exactly one tenant
- Foreign key constraint enforces referential integrity
- Unique constraint on (tenant_id, code)

---

## Integration

✅ Registered in `app/main.py`  
✅ Model imported in `alembic/env.py` for migrations  
✅ All endpoints protected with JWT authentication  
✅ Documented in `README.md`  

---

## Summary

✅ **Complete CRUD operations**  
✅ **Foreign key to tenants table**  
✅ **Unique constraint validation**  
✅ **Tenant existence validation**  
✅ **Search by name/code**  
✅ **Filter by tenant**  
✅ **Pagination support**  
✅ **Soft/hard delete**  
✅ **JWT protected**  

Your workspaces API is ready to use! 🚀
