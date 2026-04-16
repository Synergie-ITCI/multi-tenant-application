# Admin User Setup

## Admin Credentials

- **Email:** `admin@example.com`
- **Password:** `Admin@123`
- **Name:** Administrator
- **Status:** Active

## Creating the Admin User

The admin user is created using a dedicated script:

```bash
python -m app.create_admin
```

**Output:**
```
✓ Admin user created successfully!
   Email: admin@example.com
   Password: Admin@123
   Name: Administrator
   Status: Active
   ID: 101
```

## Testing Admin Login

### Via cURL:
```bash
curl -X POST "http://localhost:8000/users/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "Admin@123"
  }'
```

### Expected Response:
```json
{
  "message": "Login successful",
  "user": {
    "id": 101,
    "email": "admin@example.com",
    "full_name": "Administrator",
    "status": "Active",
    "last_login_at": "2026-02-14T16:00:00",
    "created_at": "2026-02-14T15:30:00",
    "updated_at": "2026-02-14T16:00:00",
    "phone_number": "0000000000"
  }
}
```

### Via Swagger UI:
1. Navigate to http://localhost:8000/docs
2. Find `POST /users/login`
3. Click "Try it out"
4. Enter credentials:
   ```json
   {
     "email": "admin@example.com",
     "password": "Admin@123"
   }
   ```
5. Click "Execute"

## Script Features

✅ **Duplicate Prevention:** Won't create admin if already exists  
✅ **Secure Password:** Password is hashed using bcrypt  
✅ **Idempotent:** Safe to run multiple times  

## Re-running the Script

If you run the script again when admin already exists:

```bash
python -m app.create_admin
```

**Output:**
```
❌ Admin user already exists!
   Email: admin@example.com
   Name: Administrator
   Status: Active
```

## Changing Admin Password

If you need to change the admin password, you can use the update user endpoint:

```bash
curl -X PUT "http://localhost:8000/users/101" \
  -H "Content-Type: application/json" \
  -d '{
    "password": "NewPassword@456"
  }'
```

Or update directly in the database using a Python script:

```python
from app.db import SessionLocal
from app.model.user_model import UserModel
from app.security.security import hash_password

db = SessionLocal()
admin = db.query(UserModel).filter(UserModel.email == "admin@example.com").first()
if admin:
    admin.password_hash = hash_password("NewPassword@456")
    db.commit()
    print("✓ Password updated!")
db.close()
```

## Notes

- The admin user has ID 101 (after the 100 seed users)
- Phone number is set to "0000000000" as placeholder
- Status is "Active" by default
- The admin user can be modified/deleted like any other user through the API
- For production, consider implementing role-based access control (RBAC)

## Next Steps

Consider implementing:
- Role field in users table (admin, user, etc.)
- Permissions system
- JWT tokens with role claims
- Protected admin-only endpoints
