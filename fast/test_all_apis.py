"""
Comprehensive API test script for Tenant, User, and Workspace APIs.
Tests all CRUD operations for each resource.
"""
import requests
import json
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


def test_tenants_api(token: str):
    """Test all Tenant API endpoints."""
    print_header("Testing Tenant API")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test: Create Tenant
    print_info("1. Creating a new tenant...")
    create_url = f"{BASE_URL}/tenants"
    # Use timestamp to make slug unique
    import time
    timestamp = str(int(time.time()))
    create_payload = {
        "name": f"Test Company Inc {timestamp}",
        "slug": f"test-company-{timestamp}",
        "status": "Active",
        "plan_code": "PREMIUM",
        "timezone": "America/New_York"
    }
    
    response = requests.post(create_url, json=create_payload, headers=headers)
    if response.status_code == 201:
        tenant = response.json()
        tenant_id = tenant["id"]
        print_success(f"Tenant created! ID: {tenant_id}")
        print_json(tenant)
    else:
        print_error(f"Failed to create tenant! Status: {response.status_code}")
        print_error(response.text)
        return
    
    # Test: Get All Tenants
    print_info("\n2. Getting all tenants...")
    list_url = f"{BASE_URL}/tenants"
    response = requests.get(list_url, headers=headers)
    if response.status_code == 200:
        tenants = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Retrieved {len(tenants)} tenants (Total: {total})")
        print_json(tenants[:2])  # Show first 2 only
    else:
        print_error(f"Failed to get tenants! Status: {response.status_code}")
    
    # Test: Get Tenant by ID
    print_info(f"\n3. Getting tenant by ID: {tenant_id}...")
    get_url = f"{BASE_URL}/tenants/{tenant_id}"
    response = requests.get(get_url, headers=headers)
    if response.status_code == 200:
        tenant = response.json()
        print_success(f"Retrieved tenant: {tenant['name']}")
        print_json(tenant)
    else:
        print_error(f"Failed to get tenant! Status: {response.status_code}")
    
    # Test: Update Tenant
    print_info(f"\n4. Updating tenant {tenant_id}...")
    update_url = f"{BASE_URL}/tenants/{tenant_id}"
    update_payload = {
        "name": "Test Company Inc - Updated",
        "plan_code": "ENTERPRISE"
    }
    response = requests.put(update_url, json=update_payload, headers=headers)
    if response.status_code == 200:
        tenant = response.json()
        print_success(f"Tenant updated!")
        print_json(tenant)
    else:
        print_error(f"Failed to update tenant! Status: {response.status_code}")
    
    # Test: Search Tenants
    print_info("\n5. Searching tenants...")
    search_url = f"{BASE_URL}/tenants?search=test"
    response = requests.get(search_url, headers=headers)
    if response.status_code == 200:
        tenants = response.json()
        print_success(f"Found {len(tenants)} tenants matching 'test'")
    else:
        print_error(f"Failed to search tenants! Status: {response.status_code}")
    
    # Test: Soft Delete Tenant
    print_info(f"\n6. Soft deleting tenant {tenant_id}...")
    delete_url = f"{BASE_URL}/tenants/{tenant_id}"
    response = requests.delete(delete_url, headers=headers)
    if response.status_code == 204:
        print_success("Tenant soft deleted!")
    else:
        print_error(f"Failed to delete tenant! Status: {response.status_code}")
    
    return tenant_id


def test_users_api(token: str):
    """Test all User API endpoints."""
    print_header("Testing User API")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test: Create User
    print_info("1. Creating a new user...")
    create_url = f"{BASE_URL}/users"
    # Use timestamp to make email unique
    import time
    timestamp = str(int(time.time()))
    create_payload = {
        "email": f"testuser{timestamp}@example.com",
        "full_name": "Test User",
        "password": "TestPass123!",
        "phone_number": "+1234567890",
        "status": "Active"
    }
    
    response = requests.post(create_url, json=create_payload, headers=headers)
    if response.status_code == 201:
        user = response.json()
        user_id = user["id"]
        print_success(f"User created! ID: {user_id}")
        print_json(user)
    else:
        print_error(f"Failed to create user! Status: {response.status_code}")
        print_error(response.text)
        return
    
    # Test: Get All Users
    print_info("\n2. Getting all users...")
    list_url = f"{BASE_URL}/users"
    response = requests.get(list_url, headers=headers)
    if response.status_code == 200:
        users = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Retrieved {len(users)} users (Total: {total})")
        print_json(users[:2])  # Show first 2 only
    else:
        print_error(f"Failed to get users! Status: {response.status_code}")
    
    # Test: Get User by ID
    print_info(f"\n3. Getting user by ID: {user_id}...")
    get_url = f"{BASE_URL}/users/{user_id}"
    response = requests.get(get_url, headers=headers)
    if response.status_code == 200:
        user = response.json()
        print_success(f"Retrieved user: {user['full_name']}")
        print_json(user)
    else:
        print_error(f"Failed to get user! Status: {response.status_code}")
    
    # Test: Update User
    print_info(f"\n4. Updating user {user_id}...")
    update_url = f"{BASE_URL}/users/{user_id}"
    update_payload = {
        "full_name": "Test User - Updated",
        "phone_number": "+9876543210"
    }
    response = requests.put(update_url, json=update_payload, headers=headers)
    if response.status_code == 200:
        user = response.json()
        print_success(f"User updated!")
        print_json(user)
    else:
        print_error(f"Failed to update user! Status: {response.status_code}")
    
    # Test: Get Current User
    print_info("\n5. Getting current user (me)...")
    me_url = f"{BASE_URL}/users/me"
    response = requests.get(me_url, headers=headers)
    if response.status_code == 200:
        user = response.json()
        print_success(f"Current user: {user['full_name']}")
        print_json(user)
    else:
        print_error(f"Failed to get current user! Status: {response.status_code}")
        print_error(f"Response: {response.text}")
    
    # Test: Search Users
    print_info("\n6. Searching users...")
    search_url = f"{BASE_URL}/users?search=test"
    response = requests.get(search_url, headers=headers)
    if response.status_code == 200:
        users = response.json()
        print_success(f"Found {len(users)} users matching 'test'")
    else:
        print_error(f"Failed to search users! Status: {response.status_code}")
    
    # Test: Soft Delete User
    print_info(f"\n7. Soft deleting user {user_id}...")
    delete_url = f"{BASE_URL}/users/{user_id}"
    response = requests.delete(delete_url, headers=headers)
    if response.status_code == 204:
        print_success("User soft deleted!")
    else:
        print_error(f"Failed to delete user! Status: {response.status_code}")
    
    return user_id


def test_workspaces_api(token: str, tenant_id: int):
    """Test all Workspace API endpoints."""
    print_header("Testing Workspace API")
    
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test: Create Workspace
    print_info(f"1. Creating a new workspace for tenant {tenant_id}...")
    create_url = f"{BASE_URL}/workspaces"
    create_payload = {
        "tenant_id": tenant_id,
        "name": "Development Workspace",
        "code": "DEV",
        "status": "Active"
    }
    
    response = requests.post(create_url, json=create_payload, headers=headers)
    if response.status_code == 201:
        workspace = response.json()
        workspace_id = workspace["id"]
        print_success(f"Workspace created! ID: {workspace_id}")
        print_json(workspace)
    else:
        print_error(f"Failed to create workspace! Status: {response.status_code}")
        print_error(response.text)
        return
    
    # Test: Get All Workspaces
    print_info("\n2. Getting all workspaces...")
    list_url = f"{BASE_URL}/workspaces"
    response = requests.get(list_url, headers=headers)
    if response.status_code == 200:
        workspaces = response.json()
        total = response.headers.get("X-Total-Count", "N/A")
        print_success(f"Retrieved {len(workspaces)} workspaces (Total: {total})")
        print_json(workspaces[:2])  # Show first 2 only
    else:
        print_error(f"Failed to get workspaces! Status: {response.status_code}")
    
    # Test: Get Workspace by ID
    print_info(f"\n3. Getting workspace by ID: {workspace_id}...")
    get_url = f"{BASE_URL}/workspaces/{workspace_id}"
    response = requests.get(get_url, headers=headers)
    if response.status_code == 200:
        workspace = response.json()
        print_success(f"Retrieved workspace: {workspace['name']}")
        print_json(workspace)
    else:
        print_error(f"Failed to get workspace! Status: {response.status_code}")
    
    # Test: Update Workspace
    print_info(f"\n4. Updating workspace {workspace_id}...")
    update_url = f"{BASE_URL}/workspaces/{workspace_id}"
    update_payload = {
        "name": "Production Workspace",
        "code": "PROD"
    }
    response = requests.put(update_url, json=update_payload, headers=headers)
    if response.status_code == 200:
        workspace = response.json()
        print_success(f"Workspace updated!")
        print_json(workspace)
    else:
        print_error(f"Failed to update workspace! Status: {response.status_code}")
    
    # Test: Filter by Tenant
    print_info(f"\n5. Getting workspaces for tenant {tenant_id}...")
    filter_url = f"{BASE_URL}/workspaces?tenant_id={tenant_id}"
    response = requests.get(filter_url, headers=headers)
    if response.status_code == 200:
        workspaces = response.json()
        print_success(f"Found {len(workspaces)} workspaces for tenant {tenant_id}")
    else:
        print_error(f"Failed to filter workspaces! Status: {response.status_code}")
    
    # Test: Search Workspaces
    print_info("\n6. Searching workspaces...")
    search_url = f"{BASE_URL}/workspaces?search=prod"
    response = requests.get(search_url, headers=headers)
    if response.status_code == 200:
        workspaces = response.json()
        print_success(f"Found {len(workspaces)} workspaces matching 'prod'")
    else:
        print_error(f"Failed to search workspaces! Status: {response.status_code}")
    
    # Test: Soft Delete Workspace
    print_info(f"\n7. Soft deleting workspace {workspace_id}...")
    delete_url = f"{BASE_URL}/workspaces/{workspace_id}"
    response = requests.delete(delete_url, headers=headers)
    if response.status_code == 204:
        print_success("Workspace soft deleted!")
    else:
        print_error(f"Failed to delete workspace! Status: {response.status_code}")


def main():
    """Run all API tests."""
    print_header("🚀 Starting Comprehensive API Tests")
    
    try:
        # Test Login
        token = test_login()
        if not token:
            print_error("Cannot proceed without authentication token!")
            return
        
        # Test Tenants API
        tenant_id = test_tenants_api(token)
        
        # Test Users API
        test_users_api(token)
        
        # Test Workspaces API (using tenant_id from tenant tests)
        if tenant_id:
            test_workspaces_api(token, tenant_id)
        
        print_header("✅ All API Tests Completed!")
        
    except requests.exceptions.ConnectionError:
        print_error("\n❌ Connection Error: Could not connect to the API server!")
        print_error("Please ensure the FastAPI server is running at http://localhost:8000")
        print_error("Run: cd fast && uvicorn app.main:app --reload")
    except Exception as e:
        print_error(f"\n❌ Unexpected error: {str(e)}")


if __name__ == "__main__":
    main()
