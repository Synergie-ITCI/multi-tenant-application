# Workspace Users - Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Step 1: Start the Backend API

```bash
cd fast
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`

### Step 2: Start the Frontend

```bash
cd front
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Step 3: Login

1. Go to `http://localhost:3000`
2. Login with your credentials (e.g., `admin@example.com` / `Admin@123`)

### Step 4: Navigate to Workspace Users

1. Click on **Workspaces** in the sidebar
2. Click on any workspace to view details
3. Click the **Manage Users** button

You're now on the Workspace Users page! 🎉

## 📝 What Can You Do?

### View Workspace Members
- See all users assigned to the workspace
- View their roles (Owner, Admin, Member, Viewer)
- See when they joined

### Search & Filter
- **Search bar**: Find users by name or email
- **Role filter**: Show only users with a specific role

### Assign New Users
1. Click **Assign User** button
2. Search and select users (users already in workspace are excluded)
3. Choose their role from the dropdown
4. Click **Assign Users**

### Change User Roles
- Use the role dropdown next to each user
- Select a new role (Owner, Admin, Member, Viewer)
- Changes save automatically!

### Remove Users
1. Click the **Remove** button next to a user
2. Confirm the action
3. User is removed from the workspace

## 🧪 Quick Test

Want to verify everything works? Run this test script:

```bash
cd fast
python test_workspace_users_api.py
```

This will:
- ✅ Create a test tenant, workspace, and user
- ✅ Test all API endpoints
- ✅ Show colorful output with success/failure indicators

## 📚 Need More Info?

Check out these documentation files:

- **WORKSPACE_USERS_API.md** - Complete API reference
- **WORKSPACE_USERS_FRONTEND.md** - Frontend implementation details
- **WORKSPACE_USERS_SUMMARY.md** - Full implementation overview

## 🎯 API Endpoints Reference

```bash
# List users in a workspace
GET /workspace-users/workspace/{workspace_id}/users

# Add user to workspace
POST /workspace-users
{
  "tenant_id": 1,
  "workspace_id": 5,
  "user_id": 10,
  "role": "member"
}

# Update user role
PUT /workspace-users/{id}
{
  "role": "admin"
}

# Remove user from workspace
DELETE /workspace-users/{id}
```

## 🔥 Pro Tips

1. **Keyboard Navigation**: Use Tab to navigate through the user list quickly
2. **Bulk Assignment**: Select multiple users at once when assigning
3. **Search First**: Use search before assigning to find specific users faster
4. **Role Meanings**:
   - **Owner** (Red): Full control, can delete workspace
   - **Admin** (Blue): Manage users and settings
   - **Member** (Green): Edit content
   - **Viewer** (Gray): Read-only access

## ❓ Troubleshooting

### API Not Working?
```bash
# Check if the API is running
curl http://localhost:8000/health

# Should return: {"status":"healthy"}
```

### Frontend Not Loading Data?
1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Check Network tab to see API calls
4. Verify you're logged in (check localStorage for `access_token`)

### Can't Assign Users?
- Make sure the user isn't already in the workspace
- Check if the user is Active (inactive users are filtered out)
- Verify you have permission to manage the workspace

## 🎊 That's It!

You now have a fully functional workspace user management system. Enjoy! 

Need help? Check the documentation files or review the code comments.
