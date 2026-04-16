# Tenants API Reference

Base URL: `http://localhost:8000`

## Endpoints Overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/tenants` | List all tenants with pagination & search |
| POST | `/tenants` | Create a new tenant |
| GET | `/tenants/{id}` | Get a single tenant by ID |
| PUT | `/tenants/{id}` | Update an existing tenant |
| DELETE | `/tenants/{id}` | Delete a tenant (soft/hard) |

---

## 1. List Tenants

```http
GET /tenants
```

**Query Parameters:**
- `search` (optional) - Search by name or slug
- `skip` (optional, default: 0) - Pagination offset
- `limit` (optional, default: 100) - Max results per page

**Response Headers:**
- `X-Total-Count` - Total number of matching records

**Example:**
```bash
curl "http://localhost:8000/tenants?search=acme&skip=0&limit=10"
```

**Response:**
```json
[
  {
    "id": 1,
    "name": "Acme Corp",
    "slug": "acme-corp",
    "status": "Active",
    "plan_code": "FREE",
    "timezone": "Asia/Kolkata",
    "created_at": "2026-02-14T10:00:00",
    "updated_at": null
  }
]
```

---

## 2. Create Tenant

```http
POST /tenants
```

**Request Body:**
```json
{
  "name": "Acme Corp",
  "slug": "acme-corp",
  "status": "Active",
  "plan_code": "PREMIUM",
  "timezone": "Asia/Kolkata"
}
```

**Example:**
```bash
curl -X POST "http://localhost:8000/tenants" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Acme Corp",
    "slug": "acme-corp"
  }'
```

---

## 3. Get Tenant

```http
GET /tenants/{tenant_id}
```

**Example:**
```bash
curl "http://localhost:8000/tenants/1"
```

---

## 4. Update Tenant

```http
PUT /tenants/{tenant_id}
```

**Request Body:** (all fields optional)
```json
{
  "name": "Updated Name",
  "slug": "updated-slug",
  "status": "Suspended",
  "plan_code": "ENTERPRISE",
  "timezone": "America/New_York"
}
```

**Example:**
```bash
curl -X PUT "http://localhost:8000/tenants/1" \
  -H "Content-Type: application/json" \
  -d '{"status": "Suspended"}'
```

---

## 5. Delete Tenant

```http
DELETE /tenants/{tenant_id}?hard_delete=false
```

**Query Parameters:**
- `hard_delete` (boolean, default: false)

**Examples:**
```bash
# Soft delete (sets status to 'Deleted')
curl -X DELETE "http://localhost:8000/tenants/1"

# Hard delete (permanent removal)
curl -X DELETE "http://localhost:8000/tenants/1?hard_delete=true"
```

---

## Field Validations

- **Status:** `Active`, `Suspended`, `Deleted`
- **Slug:** Unique, max 80 characters
- **Name:** Max 150 characters
- **Plan Code:** Max 50 characters, default: `FREE`
- **Timezone:** Max 50 characters, default: `Asia/Kolkata`

---

## Interactive Documentation

Visit **http://localhost:8000/docs** for Swagger UI where you can test all endpoints interactively.
