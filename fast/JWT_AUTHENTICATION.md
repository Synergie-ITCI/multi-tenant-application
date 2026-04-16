# JWT Authentication Implementation

Complete JWT (JSON Web Token) authentication system using the users table.

## Overview

The API now uses JWT tokens for authentication. All endpoints (except login) require a valid JWT token in the `Authorization` header.

## How It Works

1. **Login** → Get JWT token
2. **Use token** → Access protected endpoints
3. **Token expires** → Login again

```
┌─────────┐           ┌─────────┐           ┌──────────┐
│  Client │──login──→ │   API   │──verify──→│ Database │
└─────────┘           └─────────┘           └──────────┘
     │                     │
     │    JWT Token        │
     │←────────────────────│
     │                     │
     │  Protected Request  │
     │   + JWT Token       │
     │────────────────────→│
     │                     │
     │     Response        │
     │←────────────────────│
```

---

## Authentication Flow

### 1. Login and Get Token

**Request:**
```bash
curl -X POST "http://localhost:8000/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin@123"
  }'
```

**Response:**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer",
  "user": {
    "id": 101,
    "email": "admin@example.com",
    "full_name": "Administrator",
    "status": "Active",
    ...
  }
}
```

### 2. Use Token in Requests

Include the token in the `Authorization` header:

```bash
curl "http://localhost:8000/users" \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
```

---

## Protected Endpoints

### All User Endpoints (Except Login)

| Method | Endpoint | Protected |
|--------|----------|-----------|
| POST | `/users/login` | ❌ No (Public) |
| GET | `/users` | ✅ Yes |
| POST | `/users` | ✅ Yes |
| GET | `/users/{id}` | ✅ Yes |
| GET | `/users/me` | ✅ Yes |
| PUT | `/users/{id}` | ✅ Yes |
| DELETE | `/users/{id}` | ✅ Yes |

### All Tenant Endpoints

| Method | Endpoint | Protected |
|--------|----------|-----------|
| GET | `/tenants` | ✅ Yes |
| POST | `/tenants` | ✅ Yes |
| GET | `/tenants/{id}` | ✅ Yes |
| PUT | `/tenants/{id}` | ✅ Yes |
| DELETE | `/tenants/{id}` | ✅ Yes |

---

## JWT Token Details

### Token Payload

```json
{
  "sub": "101",              // User ID
  "email": "admin@example.com",
  "full_name": "Administrator",
  "exp": 1708012800,         // Expiration timestamp
  "iat": 1708009200          // Issued at timestamp
}
```

### Token Configuration

Environment variables (in `.env`):

```bash
JWT_SECRET=your-secret-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRES_MINUTES=60
```

**Default values:**
- Secret: `dev-secret` (⚠️ Change in production!)
- Algorithm: `HS256`
- Expiration: 60 minutes

---

## Using the API

### Method 1: cURL

```bash
# 1. Login and save token
TOKEN=$(curl -s -X POST "http://localhost:8000/users/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}' \
  | jq -r '.access_token')

# 2. Use token in requests
curl "http://localhost:8000/users" \
  -H "Authorization: Bearer $TOKEN"

curl "http://localhost:8000/tenants" \
  -H "Authorization: Bearer $TOKEN"

# 3. Get current user info
curl "http://localhost:8000/users/me" \
  -H "Authorization: Bearer $TOKEN"
```

### Method 2: Swagger UI (Interactive Docs)

1. Go to http://localhost:8000/docs
2. Click **"Authorize"** button (🔓)
3. Login to get token:
   - Use `POST /users/login`
   - Enter email and password
   - Copy the `access_token` from response
4. Paste token in authorization dialog
5. Click **"Authorize"**
6. Now all protected endpoints will include the token automatically

### Method 3: Python Client

```python
import requests

# Login
response = requests.post(
    "http://localhost:8000/users/login",
    json={"email": "admin@example.com", "password": "Admin@123"}
)
token = response.json()["access_token"]

# Use token
headers = {"Authorization": f"Bearer {token}"}
users = requests.get("http://localhost:8000/users", headers=headers)
print(users.json())
```

### Method 4: JavaScript/Fetch

```javascript
// Login
const loginResponse = await fetch('http://localhost:8000/users/login', {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({
    email: 'admin@example.com',
    password: 'Admin@123'
  })
});
const { access_token } = await loginResponse.json();

// Use token
const usersResponse = await fetch('http://localhost:8000/users', {
  headers: {'Authorization': `Bearer ${access_token}`}
});
const users = await usersResponse.json();
```

---

## Special Endpoints

### Get Current User

Returns information about the authenticated user:

```bash
GET /users/me
```

**Response:**
```json
{
  "id": 101,
  "email": "admin@example.com",
  "full_name": "Administrator",
  "status": "Active",
  ...
}
```

---

## Error Responses

### 401 Unauthorized - Invalid/Missing Token

```json
{
  "detail": "Invalid or expired token"
}
```

**Causes:**
- No Authorization header
- Invalid token format
- Expired token
- Invalid signature

### 403 Forbidden - Inactive Account

```json
{
  "detail": "User account is inactive"
}
```

**Cause:** User status is "Inactive"

---

## Security Features

✅ **Token-based authentication** - Stateless, scalable  
✅ **Password hashing** - Bcrypt with salt  
✅ **Token expiration** - Configurable timeout  
✅ **User status check** - Only active users can use tokens  
✅ **Database verification** - User existence checked on each request  

---

## Implementation Details

### Files Created/Modified

```
app/
├── security/
│   ├── security.py         ✅ Updated - Enhanced JWT functions
│   └── auth.py             ✅ NEW - Authentication dependencies
│
├── api/
│   ├── user/router.py      ✅ Updated - All endpoints protected
│   └── tenant/router.py    ✅ Updated - All endpoints protected
```

### Key Components

1. **`security.py`** - Token creation and verification
   - `create_access_token()` - Generate JWT
   - `decode_access_token()` - Verify and decode JWT

2. **`auth.py`** - FastAPI dependencies
   - `get_current_user()` - Extract user from token
   - `get_current_active_user()` - Alias for clarity
   - `require_admin()` - Admin-only access (future use)

3. **Routers** - Protected endpoints
   - Use `Depends(get_current_user)` on protected routes
   - Login endpoint remains public

---

## Testing

### Test Login

```bash
curl -X POST http://localhost:8000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}'
```

### Test Protected Endpoint Without Token

```bash
curl http://localhost:8000/users
# Expected: 403 Forbidden
```

### Test Protected Endpoint With Token

```bash
# Get token first
TOKEN=$(curl -s -X POST http://localhost:8000/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"Admin@123"}' \
  | jq -r '.access_token')

# Use token
curl http://localhost:8000/users \
  -H "Authorization: Bearer $TOKEN"
# Expected: 200 OK with users list
```

---

## Production Recommendations

⚠️ **Before deploying to production:**

1. **Change JWT_SECRET** in `.env`:
   ```bash
   # Generate a secure secret
   openssl rand -hex 32
   
   # Add to .env
   JWT_SECRET=your_generated_secret_here
   ```

2. **Use HTTPS** - Always use HTTPS in production

3. **Implement refresh tokens** - Allow token renewal without re-login

4. **Add rate limiting** - Prevent brute force attacks on login

5. **Implement RBAC** - Role-based access control for admin features

6. **Token blacklist** - Invalidate tokens on logout

7. **Shorter expiration** - Consider 15-30 minutes for sensitive apps

---

## Next Steps

Consider implementing:
- [ ] Refresh token endpoint
- [ ] Logout (token blacklist)
- [ ] Role-based access control (RBAC)
- [ ] Password reset flow
- [ ] Email verification
- [ ] Two-factor authentication (2FA)
- [ ] API rate limiting
- [ ] Audit logging

---

## Summary

✅ **JWT authentication fully implemented**  
✅ **All endpoints protected (except login)**  
✅ **Token-based access control**  
✅ **Secure password storage**  
✅ **60-minute token expiration**  
✅ **Current user endpoint**  
✅ **Production-ready foundation**  

Your API is now secure with JWT authentication! 🔐
