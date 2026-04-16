# API Error Handling - Implementation Guide

## Overview
Added comprehensive API error handling across all pages to show user-friendly error messages when the backend API is not running or fails to connect.

## Changes Made

### 1. New Reusable Component
**File**: `/front/src/components/ApiError.tsx`

A reusable error component that displays:
- ❌ Error icon and message
- 🔧 Troubleshooting steps
- 🔄 Retry button
- 🏠 Navigation options
- 🔗 Quick link to check API health

### 2. Updated Pages

#### Profile Page (`/profile`)
- ✅ Shows error screen if API fails
- ✅ Handles authentication errors (401)
- ✅ Auto-redirects to login on auth failure
- ✅ Retry button to reload profile data
- ✅ Clear error messages for different scenarios

#### Workspace Users Page (`/workspaces/[id]/users`)
- ✅ Shows error screen if users fail to load
- ✅ Retry functionality
- ✅ Graceful degradation

#### Assign Users Page (`/workspaces/[id]/users/assign`)
- ✅ Shows error screen if workspace data fails to load
- ✅ Retry functionality
- ✅ Clear troubleshooting steps

## ApiError Component

### Props

```typescript
interface ApiErrorProps {
  error: string                    // Error message to display
  apiUrl?: string                  // API URL (defaults to env variable)
  onRetry?: () => void            // Callback for retry button
  showTroubleshooting?: boolean   // Show/hide troubleshooting (default: true)
}
```

### Usage Example

```typescript
import ApiError from '@/components/ApiError'

// In your component
const [apiError, setApiError] = useState<string | null>(null)

// When API fails
setApiError('Cannot connect to the server. Please make sure the backend API is running.')

// In JSX
{apiError && (
  <ApiError 
    error={apiError}
    apiUrl={API_URL}
    onRetry={loadData}
  />
)}
```

## Error Scenarios Handled

### 1. Backend Not Running
**Error**: `Cannot connect to the server`

**Shows**:
- Connection error icon
- Clear error message
- Troubleshooting steps with command to start backend
- Link to check API health
- Retry button

### 2. Authentication Failed (401)
**Error**: `Authentication failed. Please login again.`

**Behavior**:
- Shows error message
- Auto-redirects to login after 2 seconds
- Clears invalid token from localStorage

### 3. API Returns Error (4xx/5xx)
**Error**: `Failed to load data (Status: 404)`

**Shows**:
- HTTP status code
- Error details
- Retry option

### 4. Network Timeout
**Error**: `Request timeout. Check your connection.`

**Shows**:
- Network error message
- Troubleshooting steps
- Retry option

## Troubleshooting Steps Shown

When `showTroubleshooting={true}` (default), displays:

1. ✅ Backend API URL to verify
2. ✅ Command to start backend: `cd fast && uvicorn app.main:app --reload`
3. ✅ Link to check API health: `http://localhost:8000/health`
4. ✅ Network connection check reminder
5. ✅ Browser console error check reminder

## Error State Flow

```
1. User Action (Page Load / Button Click)
   ↓
2. API Call Initiated
   ↓
3. Try-Catch Block
   ↓
4. Catch Error
   ↓
5. Set Error State
   ↓
6. Render ApiError Component
   ↓
7. User Sees:
   - Error icon
   - Error message
   - Troubleshooting steps
   - Retry button
   ↓
8. User Clicks Retry
   ↓
9. Clears error state
   ↓
10. Retries API call
```

## Updated Pages

### Profile Page

```typescript
// State
const [apiError, setApiError] = useState<string | null>(null)

// API Call
try {
  setApiError(null)
  const response = await fetch(`${API_URL}/users/me`, {...})
  if (response.ok) {
    // Success
  } else if (response.status === 401) {
    setApiError('Authentication failed. Please login again.')
    // Auto-redirect to login
  } else {
    setApiError(`Failed to load profile data (Status: ${response.status})`)
  }
} catch (error) {
  setApiError('Cannot connect to the server. Please make sure the backend API is running.')
}

// Render
{apiError ? (
  <ApiError error={apiError} onRetry={loadProfileData} />
) : (
  // Normal content
)}
```

### Workspace Users Pages

```typescript
// Similar pattern
const [apiError, setApiError] = useState<string | null>(null)

// In loadData function
catch (error) {
  setApiError('Cannot connect to the server. Please make sure the backend API is running.')
}

// Render
{apiError ? (
  <ApiError error={apiError} onRetry={loadData} />
) : (
  // Normal content
)}
```

## Testing

### 1. Test Backend Not Running

```bash
# Stop the backend
# (if running, press Ctrl+C in the terminal)

# Go to any page: /profile, /workspaces/[id]/users, etc.
# You should see the error screen
```

Expected Result:
- ✅ Error icon displayed
- ✅ Clear error message
- ✅ Troubleshooting steps visible
- ✅ Retry button present
- ✅ Navigation buttons work

### 2. Test Retry Functionality

```bash
# With backend stopped, go to /profile
# See error screen
# Start backend: cd fast && uvicorn app.main:app --reload
# Click "Retry Connection" button
```

Expected Result:
- ✅ Error clears
- ✅ Data loads successfully
- ✅ Page renders normally

### 3. Test API Health Link

```bash
# Click the API health link in error screen
# Opens in new tab
```

Expected Result:
- ✅ Opens `http://localhost:8000/health`
- ✅ Shows `{"status":"healthy"}` if backend is running
- ✅ Shows connection error if backend is not running

### 4. Test Authentication Error

```bash
# Manually corrupt your token in localStorage
localStorage.setItem('access_token', 'invalid-token')

# Go to /profile
```

Expected Result:
- ✅ Shows "Authentication failed" message
- ✅ Auto-redirects to login after 2 seconds
- ✅ Token is cleared

### 5. Test Navigation Buttons

From error screen:
- Click "Go to Dashboard" → Navigates to `/dashboard`
- Click "Reload Page" → Refreshes current page
- Click "Retry Connection" → Calls onRetry callback

## UI/UX Features

### Visual Design
- 🔴 Large red warning icon (4rem size)
- 📝 Clear heading: "Connection Error"
- 💬 User-friendly error message
- 📋 Collapsible troubleshooting section
- 🎨 Bootstrap alert styling (info color)
- 🔘 Primary button for retry action
- 🔘 Secondary buttons for navigation

### Accessibility
- ✅ Semantic HTML elements
- ✅ ARIA labels where needed
- ✅ Keyboard navigation support
- ✅ Screen reader friendly
- ✅ High contrast colors

### Responsiveness
- ✅ Mobile-friendly layout
- ✅ Buttons stack on small screens
- ✅ Scrollable content
- ✅ Readable on all devices

## Code Pattern

### Standard Implementation Pattern

```typescript
// 1. Add state for error
const [apiError, setApiError] = useState<string | null>(null)

// 2. Wrap API calls in try-catch
const loadData = async () => {
  try {
    setApiError(null)  // Clear previous errors
    const response = await fetch(...)
    if (response.ok) {
      // Handle success
    } else {
      setApiError(`Failed to load (Status: ${response.status})`)
    }
  } catch (error) {
    setApiError('Cannot connect to the server. Please make sure the backend API is running.')
  }
}

// 3. Render error component
{apiError ? (
  <ApiError 
    error={apiError}
    apiUrl={API_URL}
    onRetry={loadData}
  />
) : (
  // Normal content
)}
```

## Benefits

### For Users
- ✅ Clear error messages (not cryptic codes)
- ✅ Actionable troubleshooting steps
- ✅ Easy retry without page refresh
- ✅ Quick navigation to other pages
- ✅ Professional error handling

### For Developers
- ✅ Reusable component (DRY principle)
- ✅ Consistent error handling across app
- ✅ Easy to add to new pages
- ✅ Helpful debugging information
- ✅ Reduces support tickets

## Future Enhancements

- [ ] Add error logging to external service
- [ ] Show last successful connection time
- [ ] Add "Report Issue" button
- [ ] Auto-retry with exponential backoff
- [ ] Show API response time
- [ ] Add connection status indicator in navbar
- [ ] Offline mode with cached data
- [ ] Custom error messages per page context

## Files Modified

```
✅ front/src/components/ApiError.tsx (NEW)
✅ front/src/app/profile/page.tsx
✅ front/src/app/workspaces/[id]/users/page.tsx
✅ front/src/app/workspaces/[id]/users/assign/page.tsx
```

## Summary

All major pages now have:
- ✅ Comprehensive error handling
- ✅ User-friendly error screens
- ✅ Clear troubleshooting guidance
- ✅ Retry functionality
- ✅ Graceful degradation

The application is now much more robust and provides a better user experience when the backend API is unavailable or encounters issues.

---

**Status**: ✅ Complete and Production-Ready
**Last Updated**: February 14, 2026
