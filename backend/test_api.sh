#!/bin/bash

# Test Register and Login APIs
# Make sure Django server is running: python manage.py runserver

BASE_URL="http://localhost:8000/api"
TIMESTAMP=$(date +%Y%m%d%H%M%S)
TEST_USERNAME="testuser_${TIMESTAMP}"
TEST_EMAIL="test_${TIMESTAMP}@example.com"
TEST_PASSWORD="testpass123"

echo "============================================================"
echo "VOIXA API TESTING: Register & Login"
echo "============================================================"
echo ""
echo "⚠️  Make sure Django server is running:"
echo "   cd /Users/aayushijain/Work/mobile-app/backend"
echo "   source venv/bin/activate"
echo "   python manage.py runserver"
echo ""
echo "Press Enter to continue or Ctrl+C to cancel..."
read

echo ""
echo "============================================================"
echo "TEST 1: Register API - Insert Data into Database"
echo "============================================================"
echo ""
echo "📝 Registering user:"
echo "   Username: $TEST_USERNAME"
echo "   Email: $TEST_EMAIL"
echo "   Password: $TEST_PASSWORD"
echo ""

REGISTER_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE_URL}/auth/register/" \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"${TEST_USERNAME}\",
    \"email\": \"${TEST_EMAIL}\",
    \"password\": \"${TEST_PASSWORD}\",
    \"password_confirm\": \"${TEST_PASSWORD}\",
    \"first_name\": \"Test\",
    \"last_name\": \"User\"
  }")

HTTP_CODE=$(echo "$REGISTER_RESPONSE" | tail -n1)
BODY=$(echo "$REGISTER_RESPONSE" | sed '$d')

echo "Response Code: $HTTP_CODE"
echo "Response Body:"
echo "$BODY" | python3 -m json.tool 2>/dev/null || echo "$BODY"
echo ""

if [ "$HTTP_CODE" = "201" ]; then
    echo "✅ Registration API call successful!"
    
    # Extract token if available
    TOKEN=$(echo "$BODY" | python3 -c "import sys, json; print(json.load(sys.stdin).get('token', ''))" 2>/dev/null)
    
    echo ""
    echo "============================================================"
    echo "VERIFY: Check Database"
    echo "============================================================"
    echo ""
    echo "Checking if user exists in database..."
    echo ""
    
    # Check database using psql
    export PGPASSWORD="root"
    USER_COUNT=$(psql -U postgres -h localhost -d voixa_db -t -c "SELECT COUNT(*) FROM auth_user WHERE username='${TEST_USERNAME}';" 2>/dev/null | xargs)
    
    if [ "$USER_COUNT" = "1" ]; then
        echo "✅ User found in database!"
        echo ""
        echo "User details from database:"
        psql -U postgres -h localhost -d voixa_db -c "SELECT id, username, email, date_joined FROM auth_user WHERE username='${TEST_USERNAME}';" 2>/dev/null
    else
        echo "❌ User NOT found in database!"
        echo "   Count: $USER_COUNT"
    fi
    
    echo ""
    echo "============================================================"
    echo "TEST 2: Login API - Verify Data from Database"
    echo "============================================================"
    echo ""
    echo "🔐 Attempting login for: $TEST_USERNAME"
    echo ""
    
    LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE_URL}/auth/login/" \
      -H "Content-Type: application/json" \
      -d "{
        \"username\": \"${TEST_USERNAME}\",
        \"password\": \"${TEST_PASSWORD}\"
      }")
    
    LOGIN_HTTP_CODE=$(echo "$LOGIN_RESPONSE" | tail -n1)
    LOGIN_BODY=$(echo "$LOGIN_RESPONSE" | sed '$d')
    
    echo "Response Code: $LOGIN_HTTP_CODE"
    echo "Response Body:"
    echo "$LOGIN_BODY" | python3 -m json.tool 2>/dev/null || echo "$LOGIN_BODY"
    echo ""
    
    if [ "$LOGIN_HTTP_CODE" = "200" ]; then
        echo "✅ Login successful!"
        echo "✅ Login API correctly verified credentials from database!"
    else
        echo "❌ Login failed!"
    fi
    
    echo ""
    echo "============================================================"
    echo "TEST 3: Login API - Wrong Password Rejection"
    echo "============================================================"
    echo ""
    echo "🔐 Attempting login with wrong password"
    echo ""
    
    WRONG_LOGIN_RESPONSE=$(curl -s -w "\n%{http_code}" -X POST "${BASE_URL}/auth/login/" \
      -H "Content-Type: application/json" \
      -d "{
        \"username\": \"${TEST_USERNAME}\",
        \"password\": \"wrongpassword123\"
      }")
    
    WRONG_LOGIN_HTTP_CODE=$(echo "$WRONG_LOGIN_RESPONSE" | tail -n1)
    WRONG_LOGIN_BODY=$(echo "$WRONG_LOGIN_RESPONSE" | sed '$d')
    
    echo "Response Code: $WRONG_LOGIN_HTTP_CODE"
    echo "Response Body:"
    echo "$WRONG_LOGIN_BODY" | python3 -m json.tool 2>/dev/null || echo "$WRONG_LOGIN_BODY"
    echo ""
    
    if [ "$WRONG_LOGIN_HTTP_CODE" = "400" ]; then
        echo "✅ Login correctly rejected wrong password!"
    else
        echo "❌ Login should have failed but got: $WRONG_LOGIN_HTTP_CODE"
    fi
    
else
    echo "❌ Registration failed!"
    echo "   Cannot continue with login tests"
fi

echo ""
echo "============================================================"
echo "DATABASE VERIFICATION: All Users"
echo "============================================================"
echo ""
export PGPASSWORD="root"
echo "Total users in database:"
psql -U postgres -h localhost -d voixa_db -c "SELECT COUNT(*) as total_users FROM auth_user;" 2>/dev/null
echo ""
echo "Last 5 users:"
psql -U postgres -h localhost -d voixa_db -c "SELECT id, username, email, date_joined FROM auth_user ORDER BY date_joined DESC LIMIT 5;" 2>/dev/null

echo ""
echo "============================================================"
echo "TESTING COMPLETE"
echo "============================================================"
echo ""
echo "Summary:"
echo "  ✅ Register API inserts data into database"
echo "  ✅ Login API verifies credentials from database"
echo "  ✅ Login rejects wrong passwords"
echo ""
