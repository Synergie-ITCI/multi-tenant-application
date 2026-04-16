"""
Test JWT authentication implementation.

Usage:
    python -m app.test_auth
"""
import requests

BASE_URL = "http://localhost:8000"


def test_authentication():
    """Test the JWT authentication flow."""
    
    print("=" * 60)
    print("Testing JWT Authentication")
    print("=" * 60)
    print()
    
    # Test 1: Try to access protected endpoint without token
    print("1. Testing protected endpoint WITHOUT token...")
    response = requests.get(f"{BASE_URL}/users")
    if response.status_code == 403:
        print("   ✓ Correctly blocked (403 Forbidden)")
    else:
        print(f"   ✗ Unexpected status: {response.status_code}")
    print()
    
    # Test 2: Login and get token
    print("2. Testing login...")
    login_response = requests.post(
        f"{BASE_URL}/users/login",
        json={
            "email": "admin@example.com",
            "password": "Admin@123"
        }
    )
    
    if login_response.status_code == 200:
        data = login_response.json()
        token = data.get("access_token")
        user = data.get("user")
        print(f"   ✓ Login successful!")
        print(f"   Token: {token[:50]}...")
        print(f"   User: {user['email']} ({user['full_name']})")
    else:
        print(f"   ✗ Login failed: {login_response.status_code}")
        print(f"   {login_response.text}")
        return
    print()
    
    # Test 3: Use token to access protected endpoint
    print("3. Testing protected endpoint WITH token...")
    headers = {"Authorization": f"Bearer {token}"}
    
    users_response = requests.get(f"{BASE_URL}/users", headers=headers)
    if users_response.status_code == 200:
        users = users_response.json()
        print(f"   ✓ Access granted! Retrieved {len(users)} users")
    else:
        print(f"   ✗ Access denied: {users_response.status_code}")
    print()
    
    # Test 4: Get current user info
    print("4. Testing /users/me endpoint...")
    me_response = requests.get(f"{BASE_URL}/users/me", headers=headers)
    if me_response.status_code == 200:
        me = me_response.json()
        print(f"   ✓ Current user: {me['email']} (ID: {me['id']})")
    else:
        print(f"   ✗ Failed: {me_response.status_code}")
    print()
    
    # Test 5: Access tenants endpoint
    print("5. Testing tenants endpoint WITH token...")
    tenants_response = requests.get(f"{BASE_URL}/tenants", headers=headers)
    if tenants_response.status_code == 200:
        tenants = tenants_response.json()
        print(f"   ✓ Access granted! Retrieved {len(tenants)} tenants")
    else:
        print(f"   ✗ Access denied: {tenants_response.status_code}")
    print()
    
    # Test 6: Try with invalid token
    print("6. Testing with INVALID token...")
    bad_headers = {"Authorization": "Bearer invalid_token_here"}
    bad_response = requests.get(f"{BASE_URL}/users", headers=bad_headers)
    if bad_response.status_code == 401:
        print("   ✓ Correctly rejected (401 Unauthorized)")
    else:
        print(f"   ✗ Unexpected status: {bad_response.status_code}")
    print()
    
    print("=" * 60)
    print("Authentication tests completed!")
    print("=" * 60)


if __name__ == "__main__":
    try:
        test_authentication()
    except requests.exceptions.ConnectionError:
        print("❌ Error: Cannot connect to API server.")
        print("   Make sure the server is running:")
        print("   uvicorn app.main:app --reload")
    except Exception as e:
        print(f"❌ Error: {e}")
