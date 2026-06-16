# Authentication System

## ✅ What's Been Created

### Pages
- **Login Page** (`/login`) - Sign in with username/password
- **Register Page** (`/register`) - Create new account
- **Protected Dashboard** - Only accessible after login

### Services
- **Auth Service** (`authService.ts`) - Handles authentication logic
  - Default credentials: `admin` / `admin`
  - Stores users in localStorage (temporary, will connect to backend)
  - Session persistence

### Components
- **ProtectedRoute** - Wraps routes that require authentication

## 🔐 Default Credentials

**Username:** `admin`  
**Password:** `admin`

## 🚀 How It Works

1. **User visits app** → Redirected to `/login` if not authenticated
2. **User logs in** → Authenticated and redirected to `/dashboard`
3. **User navigates** → All protected routes require authentication
4. **User logs out** → Session cleared, redirected to `/login`

## 📋 Features

### Login Page
- Username and password fields
- Default credentials hint displayed
- Link to registration page
- Error handling
- Loading states

### Registration Page
- Username, email (optional), password fields
- Password confirmation
- Validation (min 3 characters)
- Auto-login after registration
- Link to login page

### Protected Routes
- `/dashboard` - Main screen (protected)
- `/map` - Map view (protected)
- `/profile` - User profile (protected)

### Profile Page
- Shows current username
- Shows email if available
- Logout button

## 🔄 Authentication Flow

```
User opens app
    ↓
Check if authenticated
    ↓
No → Redirect to /login
    ↓
User enters credentials
    ↓
Validate (admin/admin or registered user)
    ↓
Success → Save session → Redirect to /dashboard
    ↓
User can access all protected routes
```

## 💾 Storage

Currently uses **localStorage** for:
- User session (`voixa_user`)
- Authentication status (`voixa_auth`)
- Registered users list (`voixa_users`)

**Note:** This is temporary. Will be replaced with backend API calls.

## 🔌 Backend Integration (Future)

When connecting to backend, update `authService.ts`:

```typescript
// Replace localStorage calls with API calls
login(username, password) {
  // POST /api/auth/login
  // Store JWT token
  // Update currentUser
}

register(username, password, email) {
  // POST /api/auth/register
  // Auto-login
}
```

## 🎨 Design

- Matches VOIXA design system (off-white, orange)
- Clean, minimal forms
- VOIXA logo on login/register pages
- Smooth transitions
- Error messages in red

## 🧪 Testing

1. **Test Login:**
   - Go to `/login`
   - Enter `admin` / `admin`
   - Should redirect to `/dashboard`

2. **Test Registration:**
   - Go to `/register`
   - Create new account
   - Should auto-login and redirect to `/dashboard`

3. **Test Protection:**
   - Logout from Profile page
   - Try to access `/dashboard` directly
   - Should redirect to `/login`

4. **Test Persistence:**
   - Login
   - Refresh page
   - Should stay logged in (localStorage)

## 📝 Next Steps

1. Connect to Django backend API
2. Replace localStorage with JWT tokens
3. Add password reset functionality
4. Add email verification (optional)
5. Add social login (optional)

