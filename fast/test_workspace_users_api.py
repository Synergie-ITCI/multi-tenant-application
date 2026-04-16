"""
Test script for Workspace Users API.
Tests all CRUD operations for workspace user assignments.
"""
import requests
import json
import time
from typing import Any

BASE_URL = "http://localhost:8000"

class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'


def print_header(text: str):
    print(f"\n{Colors.HEADER}{Colors.BOLD}{'='*80}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{text.center(80)}{Colors.ENDC}")
    print(f"{Colors.HEADER}{Colors.BOLD}{'='*80}{Colors.ENDC}\n")


def print_success(text: str):
    print(f"{Colors.OKGREEN}✅ {text}{Colors.ENDC}")


def print_error(text: str):
    print(f"{Colors.FAIL}❌ {text}{Colors.ENDC}")


def print_info(text: str):
    print(f"{Colors.OKCYAN}ℹ️  {text}{Colors.ENDC}")


def print_json(data: Any):
    print(json.dumps(data, indent=2, default=str))


def test_login() -> str:
    """Test user login and return access token."""
    print_header("Testing User Login")
    
    url = f"{BASE_URL}/users/login"
    payload = {
        "email": "admin@example.com",
        "password": "Admin@123"
    }
    
    print_info(f"POST {url}")
    print_info(f"Payload: {json.dumps(payload, indent=2)}")
    
    response = requests.post(url, json=payload)
    
    if response.status_code == 200:
        data = response.json()
        print_success(f"Login successful! Status: {response.status_code}")
        print_info("Response:")
        print_json(data)
        return data["access_token"]
    else:
        print_error(f"Login failed! Status: {response.status_code}")
        print_error(f"Response: {response.text}")
        return ""


def setup_test_data(token: str) -> dict:
    """Create test tenant, workspace, and user for testing."""
    print_header("Setting Up Test Data")
    
    headers = {"Authorization": f"Bearer {token}"}
    timestamp = str(int(time.time()))
    
    # Create tenant
    print_info("Creating test tenant...")
    tenant_payload = {
        "name": f"Test Tenant {timestamp}",
        "slug": f"test-tenant-{timestamp}",
        "status": "Active",
        "plan_code": "PREMIUM",
        "timezone": "America/New_York"
    }
    response = requests.post(f"{BASE_URL}/tenants", json=tenant_payload, headers=headers)
    if response.status_code == 201:
        tenant = response.json()
        tenant_id = tenant["id"]
        print_success(f"Tenant created! ID: {tenant_id}")
    else:
        print_error(f"Failed to create tenant! Status: {response.status_code}")
        return {}
    
    # Create workspace
    print_info("Creating test workspace...")
    workspace_payload = {
        "tenant_id": tenant_id,
        "name": f"Test Workspace {timestamp}",
        "code": f"TEST{timestamp[-4:]}",
        "status": "Active"
    }
    response = requests.post(f"{BASE_URL}/workspaces", json=workspace_payload, headers=headers)
    if response.status_code == 201:
        workspace = response.json()
        workspace_id = workspace["id"]
        print_success(f"Workspace created! ID: {workspace_id}")
    else:
        print_error(f"Failed to create workspace! Status: {response.status_code}")
        return {}
    
    # Create user
    print_info("Creating test user...")
    user_payload = {
        "email": f"testuser{timestamp}@example.com",
        "full_name": "Test User for Workspace",
        "password": "TestPass123!",
        "phone_number": "+1234567890",
        "status": "Active"
    }
    response = requests.post(f"{BASE_URL}/users", json=user_payload, headers=headers)
    if response.status_code == 201:
        user = response.json()
        user_id = user["id"]
        print_success(f"User created! ID: {user_id}")
    else:
        print_error(f"Failed to create user! Status: {response.status_code}")
        return {}
    
    return {
        "tenant_id": tenant_id,
        "workspace_id": workspace_id,
        "user_id": user_id
    }


def test_workspace_users_api(token: str, test_data: dict):
    """Test all Workspace Users API endpoints."""
    print_header("Testing Workspace Users API")
    
    headers = {"Authorization": f"Bearer {token}"}
    tenant_id = test_data["tenant_id"]
    workspace_id = test_data["workspace_id"]
    user_id = test_data["user_id"]
    
    # Test: Add User to Workspace
    print_info(f"1. Adding user {user_id} to workspace {workspace_id}...")
    create_url = f"{BASE_URL}/workspace-users"
    create_payload = {
        "tenant_id": tenant_id,
        "workspace_id": workspace_id,
        "user_id": user_id,
        "role": "member"
    }
    
    response = requests.post(create_url, json=create_payload, headers=headers)
    if response.status_code == 201:
        workspace_user = response.json()
        workspace_user_id = workspace_user["id"]
        print_success(f"User added to workspace! ID: {workspace_user_id}")
        print_json(workspace_user)
    else:
        print_error(f"Failed to add user to workspace! Status: {response.status_code}")
        print_error(response.text)
        return
    
    # Test: Get All Workspace Users
    print_info("\n2. Getting all workspace users...")
    list_url = f"{BASE_URL}/workspace-users"
    response = requests.get(list_url, headers=headers)
    if response.status_code == 200:
        workspace_users = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Retrieved {len(workspace_users)} workspace users (Total: {total})")
        print_json(workspace_users[:2])  # Show first 2 only
    else:
        print_error(f"Failed to get workspace users! Status: {response.status_code}")
    
    # Test: Get Workspace User by ID
    print_info(f"\n3. Getting workspace user by ID: {workspace_user_id}...")
    get_url = f"{BASE_URL}/workspace-users/{workspace_user_id}"
    response = requests.get(get_url, headers=headers)
    if response.status_code == 200:
        workspace_user = response.json()
        print_success(f"Retrieved workspace user!")
        print_json(workspace_user)
    else:
        print_error(f"Failed to get workspace user! Status: {response.status_code}")
    
    # Test: Update Workspace User Role
    print_info(f"\n4. Updating workspace user role to 'admin'...")
    update_url = f"{BASE_URL}/workspace-users/{workspace_user_id}"
    update_payload = {
        "role": "admin"
    }
    response = requests.put(update_url, json=update_payload, headers=headers)
    if response.status_code == 200:
        workspace_user = response.json()
        print_success(f"Workspace user role updated!")
        print_json(workspace_user)
    else:
        print_error(f"Failed to update workspace user! Status: {response.status_code}")
    
    # Test: Get Users in Workspace
    print_info(f"\n5. Getting all users in workspace {workspace_id}...")
    workspace_users_url = f"{BASE_URL}/workspace-users/workspace/{workspace_id}/users"
    response = requests.get(workspace_users_url, headers=headers)
    if response.status_code == 200:
        users = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Found {len(users)} users in workspace (Total: {total})")
        print_json(users)
    else:
        print_error(f"Failed to get users in workspace! Status: {response.status_code}")
    
    # Test: Get Workspaces for User
    print_info(f"\n6. Getting all workspaces for user {user_id}...")
    user_workspaces_url = f"{BASE_URL}/workspace-users/user/{user_id}/workspaces"
    response = requests.get(user_workspaces_url, headers=headers)
    if response.status_code == 200:
        workspaces = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Found {len(workspaces)} workspaces for user (Total: {total})")
        print_json(workspaces)
    else:
        print_error(f"Failed to get workspaces for user! Status: {response.status_code}")
    
    # Test: Filter by Role
    print_info("\n7. Filtering workspace users by role 'admin'...")
    filter_url = f"{BASE_URL}/workspace-users?role=admin"
    response = requests.get(filter_url, headers=headers)
    if response.status_code == 200:
        workspace_users = response.json()
        print_success(f"Found {len(workspace_users)} admin users")
    else:
        print_error(f"Failed to filter by role! Status: {response.status_code}")
    
    # Test: Filter by Workspace
    print_info(f"\n8. Filtering workspace users by workspace {workspace_id}...")
    filter_url = f"{BASE_URL}/workspace-users?workspace_id={workspace_id}"
    response = requests.get(filter_url, headers=headers)
    if response.status_code == 200:
        workspace_users = response.json()
        print_success(f"Found {len(workspace_users)} users in workspace")
    else:
        print_error(f"Failed to filter by workspace! Status: {response.status_code}")
    
    # Test: Filter by User
    print_info(f"\n9. Filtering workspace users by user {user_id}...")
    filter_url = f"{BASE_URL}/workspace-users?user_id={user_id}"
    response = requests.get(filter_url, headers=headers)
    if response.status_code == 200:
        workspace_users = response.json()
        print_success(f"Found {len(workspace_users)} workspaces for user")
    else:
        print_error(f"Failed to filter by user! Status: {response.status_code}")
    
    # Test: Try to Add Same User Again (Should Fail - Unique Constraint)
    print_info(f"\n10. Testing unique constraint (should fail)...")
    duplicate_payload = {
        "tenant_id": tenant_id,
        "workspace_id": workspace_id,
        "user_id": user_id,
        "role": "viewer"
    }
    response = requests.post(create_url, json=duplicate_payload, headers=headers)
    if response.status_code == 400:
        print_success("Unique constraint enforced! (Expected failure)")
        print_info(f"Error: {response.json()['detail']}")
    else:
        print_error(f"Unique constraint not enforced! Status: {response.status_code}")
    
    # Test: Remove User from Workspace
    print_info(f"\n11. Removing user from workspace...")
    delete_url = f"{BASE_URL}/workspace-users/{workspace_user_id}"
    response = requests.delete(delete_url, headers=headers)
    if response.status_code == 204:
        print_success("User removed from workspace!")
    else:
        print_error(f"Failed to remove user from workspace! Status: {response.status_code}")
    
    # Test: Verify User Removed
    print_info(f"\n12. Verifying user was removed...")
    response = requests.get(get_url, headers=headers)
    if response.status_code == 404:
        print_success("Verified: User no longer in workspace (Expected 404)")
    else:
        print_error(f"User still exists! Status: {response.status_code}")


def main():
    """Run all Workspace Users API tests."""
    print_header("🚀 Starting Workspace Users API Tests")
    
    try:
        # Test Login
        token = test_login()
        if not token:
            print_error("Cannot proceed without authentication token!")
            return
        
        # Setup test data
        test_data = setup_test_data(token)
        if not test_data:
            print_error("Failed to setup test data!")
            return
        
        # Test Workspace Users API
        test_workspace_users_api(token, test_data)
        
        print_header("✅ All Workspace Users API Tests Completed!")
        
    except requests.exceptions.ConnectionError:
        print_error("\n❌ Connection Error: Could not connect to the API server!")
        print_error("Please ensure the FastAPI server is running at http://localhost:8000")
        print_error("Run: cd fast && uvicorn app.main:app --reload")
    except Exception as e:
        print_error(f"\n❌ Unexpected error: {str(e)}")
        import traceback
        traceback.print_exc()


if __name__ == "__main__":
    main()
