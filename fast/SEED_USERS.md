# Seed Users Script

Script to populate the users table with sample data for testing and development.

## Usage

```bash
# Create 100 users (default)
python -m app.seed_users

# Create a custom number of users
python -m app.seed_users --count 50
python -m app.seed_users --count 500
```

## What It Creates

- **Realistic user data:**
  - Random first and last names from a pool of common names
  - Unique email addresses (firstname.lastname####@example.com)
  - Random phone numbers in format: XXX-XXX-XXXX
  - Random creation dates (within last year)
  
- **Status distribution:**
  - 90% Active users
  - 10% Inactive users
  
- **Login history:**
  - 50% of active users have `last_login_at` set (within last 30 days)
  - Inactive users have no login history

- **Password:**
  - All seed users share the same password: `Password123!`
  - Passwords are properly hashed using bcrypt

## Generated Statistics

After running with `--count 100`:
- Total users: 100
- Active users: ~87-90
- Inactive users: ~10-13
- Users with login history: ~40-45

## Sample Output

```
Creating 100 sample users...
Created 10 users...
Created 20 users...
Created 30 users...
Created 40 users...
Created 50 users...
Created 60 users...
Created 70 users...
Created 80 users...
Created 90 users...
Created 100 users...
✓ Successfully created 100 users!

Default password for all seed users: Password123!
You can now login with any email using this password.
```

## Sample Users

```
Sarah Martin (sarah.martin8684@example.com) - Active
Jessica Jones (jessica.jones719@example.com) - Active
Charles Wright (charles.wright5351@example.com) - Active
Richard Miller (richard.miller6391@example.com) - Inactive
Betty Thomas (betty.thomas1036@example.com) - Active
```

## Testing Login

You can test the login endpoint with any generated user:

```bash
# Get a user email from the database
curl http://localhost:8000/users?limit=1

# Login with that email
curl -X POST http://localhost:8000/users/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "sarah.martin8684@example.com",
    "password": "Password123!"
  }'
```

## Features

✅ **Duplicate Prevention:** Checks existing emails to avoid duplicates  
✅ **Batch Commits:** Commits in batches of 10 for better performance  
✅ **Error Handling:** Rolls back on errors  
✅ **Configurable Count:** Create any number of users  
✅ **Realistic Data:** Random but realistic names, phones, dates  

## Notes

- The script can be run multiple times - it will skip duplicate emails
- All passwords are the same for easy testing: `Password123!`
- Created dates are randomized within the last year
- Phone numbers are generated in US format (XXX-XXX-XXXX)
- The script uses the same database connection as the main app

## Verification

Check created users:

```bash
# Via API
curl http://localhost:8000/users?limit=10

# Via Python
python -c "
from app.db import SessionLocal
from app.model.user_model import UserModel
db = SessionLocal()
print(f'Total users: {db.query(UserModel).count()}')
db.close()
"
```
