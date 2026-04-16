# Users API Implementation

Complete CRUD API for the users table.

## Files Created

```
app/
├── model/
│   └── user_model.py              ✅ UserModel (SQLAlchemy)
├── schema/
│   └── user_schema.py             ✅ UserSchema, UserCreateSchema, UserUpdateSchema, UserLoginSchema
├── db/
│   └── user_repository.py         ✅ UserRepository with all CRUD operations
└── api/
    └── user/
        ├── __init__.py            ✅ Package init
        └── router.py              ✅ API endpoints
```

---

## Features Implemented

### 1. Model (`user_model.py`)
- SQLAlchemy model matching database structure
- Fields: id, email (unique), full_name, password_hash, status, last_login_at, created_at, updated_at, phone_number
- Enum status: Active/Inactive
- Automatic timestamps

### 2. Schemas (`user_schema.py`)
- **UserSchema** - Response model (excludes password_hash)
- **UserCreateSchema** - Create request with password validation (min 8 chars)
- **UserUpdateSchema** - Update request (all fields optional)
- **UserLoginSchema** - Login request (email + password)
- Email validation using Pydantic EmailStr

### 3. Repository (`user_repository.py`)
- `get_list()` - List with pagination & search (name, email, phone)
- `get_count()` - Total count for pagination
- `get_by_id()` - Fetch by ID
- `get_by_email()` - Fetch by email (for uniqueness check & login)
- `create()` - Create new user
- `update()` - Update existing user
- `delete()` - Hard delete (permanent)
- `soft_delete()` - Soft delete (status = 'Inactive')
- `update_last_login()` - Update login timestamp

### 4. API Endpoints (`router.py`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users` | List all users with pagination & search |
| `POST` | `/users` | Create new user |
| `GET` | `/users/{id}` | Get single user by ID |
| `PUT` | `/users/{id}` | Update user |
| `DELETE` | `/users/{id}` | Delete user (soft/hard) |
| `POST` | `/users/login` | Authenticate user |

---

## Security Features

✅ **Password Hashing**
- Passwords hashed using bcrypt via `hash_password()`
- Password hash never returned in API responses
- Separate `password` field in schemas vs `password_hash` in model

✅ **Email Uniqueness**
- Validated at database level (unique constraint)
- Validated at API level before create/update

✅ **Login Security**
- Password verification using bcrypt
- Generic error message for invalid credentials (security best practice)
- Checks account status before allowing login
- Updates last_login_at timestamp on successful login

---

## API Examples

### Create User
```bash
curl -X POST "http://localhost:8000/users" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "full_name": "John Doe",
    "password": "SecurePass123",
    "phone_number": "1234567890"
  }'
```

### Login
```bash
curl -X POST "http://localhost:8000/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "SecurePass123"
  }'
```

**Response:**
```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "email": "john@example.com",
    "full_name": "John Doe",
    "status": "Active",
    "last_login_at": "2026-02-14T15:30:00",
    "created_at": "2026-02-14T10:00:00",
    "updated_at": "2026-02-14T15:30:00",
    "phone_number": "1234567890"
  }
}
```

### Update User
```bash
curl -X PUT "http://localhost:8000/users/1" \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "9876543210"
  }'
```

### Soft Delete (Deactivate)
```bash
curl -X DELETE "http://localhost:8000/users/1"
```

### Hard Delete
```bash
curl -X DELETE "http://localhost:8000/users/1?hard_delete=true"
```

---

## Validation Rules

- **Email:** Must be valid email format (validated by Pydantic)
- **Full Name:** Min 1 char, max 150 chars
- **Password:** Min 8 characters (on create/update)
- **Phone Number:** Min 1 char, max 45 chars
- **Status:** Must be "Active" or "Inactive"

---

## Search Functionality

The list endpoint searches across:
- Full name (partial match)
- Email (partial match)
- Phone number (partial match)

Example:
```bash
curl "http://localhost:8000/users?search=john&limit=20"
```

---

## Status Codes

- `200 OK` - Successful GET/PUT
- `201 Created` - User created successfully
- `204 No Content` - User deleted successfully
- `400 Bad Request` - Duplicate email
- `401 Unauthorized` - Invalid login credentials
- `403 Forbidden` - Inactive account
- `404 Not Found` - User doesn't exist

---

## Integration

✅ Registered in `app/main.py`
✅ Model imported in `alembic/env.py` for migrations
✅ Password security via `app/security/security.py`
✅ Documented in `README.md`

Ready to use! 🎉
