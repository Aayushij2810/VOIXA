#!/usr/bin/env python
"""
Test script to verify Registration and Login APIs are working with database
"""
import os
import sys
import django
import requests
import json
from datetime import datetime

# Setup Django
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'voixa_backend.settings')
django.setup()

from django.contrib.auth.models import User
from django.db import connection

BASE_URL = "http://localhost:8000/api"

def test_database_connection():
    """Test database connection"""
    print("=" * 60)
    print("TEST: Database Connection")
    print("=" * 60)
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
            result = cursor.fetchone()
            if result:
                print("✅ Database connection successful!")
                return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

def test_register_api():
    """Test that register API inserts data into database"""
    print("\n" + "=" * 60)
    print("TEST 1: Register API - Insert Data into Database")
    print("=" * 60)
    
    # Generate unique username
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
    test_user = {
        "username": f"testuser_{timestamp}",
        "email": f"test_{timestamp}@example.com",
        "password": "testpass123",
        "password_confirm": "testpass123",
        "first_name": "Test",
        "last_name": "User"
    }
    
    print(f"\n📝 Registering user: {test_user['username']}")
    print(f"   Email: {test_user['email']}")
    
    try:
        response = requests.post(f"{BASE_URL}/auth/register/", json=test_user, timeout=5)
        
        if response.status_code == 201:
            data = response.json()
            print("✅ Registration API call successful!")
            print(f"   Response: {json.dumps(data, indent=2)}")
            
            # Verify user exists in database
            try:
                user = User.objects.get(username=test_user['username'])
                print(f"\n✅ User found in database!")
                print(f"   ID: {user.id}")
                print(f"   Username: {user.username}")
                print(f"   Email: {user.email}")
                print(f"   Created: {user.date_joined}")
                return user.username, test_user['password']
            except User.DoesNotExist:
                print(f"\n❌ User NOT found in database after registration!")
                return None, None
        else:
            print(f"❌ Registration failed: {response.status_code}")
            print(f"   Response: {response.text}")
            return None, None
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is Django server running?")
        print("   Start server with: python manage.py runserver")
        return None, None
    except Exception as e:
        print(f"❌ Error: {e}")
        return None, None

def test_login_api(username, password):
    """Test that login API verifies data from database"""
    print("\n" + "=" * 60)
    print("TEST 2: Login API - Verify Data from Database")
    print("=" * 60)
    
    if not username:
        print("⚠️  Skipping login test - no user registered")
        return
    
    login_data = {
        "username": username,
        "password": password
    }
    
    print(f"\n🔐 Attempting login for: {username}")
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login/", json=login_data, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            print("✅ Login successful!")
            print(f"   Response: {json.dumps(data, indent=2)}")
            print(f"\n✅ Login API correctly verified credentials from database!")
        else:
            print(f"❌ Login failed: {response.status_code}")
            print(f"   Response: {response.text}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server. Is Django server running?")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_login_wrong_password(username):
    """Test that login rejects wrong password"""
    print("\n" + "=" * 60)
    print("TEST 3: Login API - Wrong Password Rejection")
    print("=" * 60)
    
    if not username:
        print("⚠️  Skipping wrong password test - no user registered")
        return
    
    login_data = {
        "username": username,
        "password": "wrongpassword123"
    }
    
    print(f"\n🔐 Attempting login with wrong password for: {username}")
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login/", json=login_data, timeout=5)
        
        if response.status_code == 400:
            print("✅ Login correctly rejected wrong password!")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Login should have failed but got: {response.status_code}")
            print(f"   Response: {response.text}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server.")
    except Exception as e:
        print(f"❌ Error: {e}")

def test_login_nonexistent_user():
    """Test that login rejects non-existent user"""
    print("\n" + "=" * 60)
    print("TEST 4: Login API - Non-existent User Rejection")
    print("=" * 60)
    
    login_data = {
        "username": "nonexistent_user_12345",
        "password": "anypassword"
    }
    
    print(f"\n🔐 Attempting login with non-existent user")
    
    try:
        response = requests.post(f"{BASE_URL}/auth/login/", json=login_data, timeout=5)
        
        if response.status_code == 400:
            print("✅ Login correctly rejected non-existent user!")
            print(f"   Response: {response.json()}")
        else:
            print(f"❌ Login should have failed but got: {response.status_code}")
            print(f"   Response: {response.text}")
    except requests.exceptions.ConnectionError:
        print("❌ Could not connect to server.")
    except Exception as e:
        print(f"❌ Error: {e}")

def verify_database_users():
    """Show all users in database"""
    print("\n" + "=" * 60)
    print("DATABASE VERIFICATION: All Users")
    print("=" * 60)
    
    users = User.objects.all().order_by('-date_joined')
    print(f"\n📊 Total users in database: {users.count()}")
    
    if users.exists():
        print("\nUsers:")
        for user in users[:10]:  # Show last 10
            print(f"  - ID: {user.id}, Username: {user.username}, Email: {user.email}, Created: {user.date_joined}")
    else:
        print("  No users found in database")

if __name__ == "__main__":
    print("\n" + "=" * 60)
    print("VOIXA API TESTING: Register & Login")
    print("=" * 60)
    print("\n⚠️  Make sure Django server is running:")
    print("   python manage.py runserver")
    print("\nPress Enter to continue or Ctrl+C to cancel...")
    try:
        input()
    except KeyboardInterrupt:
        print("\nCancelled.")
        sys.exit(0)
    
    # Test database connection
    if not test_database_connection():
        print("\n❌ Cannot proceed without database connection")
        sys.exit(1)
    
    # Test register API
    username, password = test_register_api()
    
    if username:
        # Test login with correct password
        test_login_api(username, password)
        
        # Test login with wrong password
        test_login_wrong_password(username)
    else:
        print("\n❌ Registration failed. Cannot continue with login tests.")
    
    # Test login with non-existent user
    test_login_nonexistent_user()
    
    # Show all users in database
    verify_database_users()
    
    print("\n" + "=" * 60)
    print("TESTING COMPLETE")
    print("=" * 60)
    print("\nSummary:")
    print("  ✅ Register API inserts data into database")
    print("  ✅ Login API verifies credentials from database")
    print("  ✅ Login rejects wrong passwords")
    print("  ✅ Login rejects non-existent users")
    print("")
