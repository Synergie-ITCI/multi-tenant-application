# Next.js Dashboard Application

A modern, responsive dashboard application built with Next.js 14, TypeScript, and Bootstrap 5.

## Features

- **Login Page** - Secure authentication with form validation
- **Left Sidebar Menu** - Persistent navigation with organized sections (Main, Management, Settings)
- **Dashboard Page** - Overview with statistics cards, recent activity, and quick actions
- **User Listing Page** - Comprehensive user management with search, filters, and pagination
- **Top Navigation Bar** - Search, notifications, and user profile menu
- **Responsive Design** - Mobile-friendly Bootstrap components
- **Light Theme** - Clean and professional light color scheme

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Bootstrap 5.3** - CSS framework for styling
- **Bootstrap Icons** - Icon library

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Navigate to the project directory:
```bash
cd nextjs-dashboard
```

2. Install dependencies:
```bash
npm install
```

3. Add Bootstrap Icons CDN to your layout or add this link to the `<head>` section in `src/app/layout.tsx`:
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.0/font/bootstrap-icons.css">
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
nextjs-dashboard/
├── src/
│   ├── app/
│   │   ├── dashboard/          # Dashboard page
│   │   ├── users/              # Users listing page
│   │   ├── layout.tsx          # Root layout
│   │   ├── page.tsx            # Login page (root)
│   │   └── globals.css         # Global styles
│   └── components/
│       ├── Sidebar.tsx         # Left sidebar navigation
│       ├── Navbar.tsx          # Top navigation bar
│       └── DashboardLayout.tsx # Layout wrapper with sidebar
├── public/                     # Static assets
└── package.json
```

## Pages

### 1. Login Page (`/`)
- Clean, centered login form with gradient background
- Email and password fields with validation
- Demo credentials displayed for easy testing
- Responsive design

### 2. Dashboard Page (`/dashboard`)
- Left sidebar navigation with multiple sections
- Top navigation bar with search and notifications
- 4 Statistics cards (Total Users, Revenue, Orders, Visitors)
- Recent Activity table with user actions
- Quick Actions panel with buttons
- Notification panel
- Fully responsive layout

### 3. Users Listing Page (`/users`)
- Sidebar navigation for easy access
- Complete user management table with 12 sample users
- Search functionality (search by name or email)
- Role filter dropdown (Admin, Editor, User)
- Pagination (8 users per page)
- Action buttons for each user (View, Edit, Delete)
- Status badges (Active, Inactive, Pending)

## Navigation Structure

The sidebar includes three main sections:

**Main:**
- Dashboard
- Analytics

**Management:**
- Users
- Customers
- Products
- Orders

**Settings:**
- Settings
- Profile
- Notifications

## Authentication

This demo uses localStorage for authentication state. In production, implement:
- Secure backend authentication
- JWT tokens or session management
- Protected routes with middleware

## Customization

### Colors
Edit `src/app/globals.css` to customize the color scheme:
```css
:root {
  --primary-color: #0d6efd;
  --secondary-color: #6c757d;
  --success-color: #198754;
  --danger-color: #dc3545;
  --light-bg: #f8f9fa;
}
```

### Bootstrap Theme
You can customize Bootstrap by creating a custom SCSS file or using Bootstrap's CSS variables.

## Build for Production

```bash
npm run build
npm start
```

## Troubleshooting

### 500 on `/_next/static/chunks/app-pages-internals.js` or "EMFILE: too many open files"

1. **Clear the Next.js cache** and restart dev:
   ```bash
   npm run dev:clean
   ```
   Or manually: `rm -rf .next` then `npm run dev`.

2. **Increase the system file descriptor limit** (macOS/Linux) so the dev watcher doesn’t hit EMFILE:
   ```bash
   ulimit -n 10240
   npm run dev
   ```
   Run both in the same terminal. You can add `ulimit -n 10240` to your shell profile if this happens often.

### All pages show 404

1. **Use a clean build** (fixes 404s after EMFILE or a bad dev run):
   ```bash
   rm -rf .next
   npm run build
   npm run dev
   ```
   For production: `npm run build` then `npm start`.

2. **Use the correct URL** – Open **http://localhost:3000** (or **http://localhost:3001** if 3000 is in use). Use `/` for the login page, `/dashboard` and `/users` after logging in. No trailing path (e.g. don’t use `http://localhost:3000/mta` unless you set `basePath` in `next.config.js`).

3. **If the app is served under a subpath** (e.g. `https://example.com/mta/`), add to `next.config.js`:
   ```js
   const nextConfig = { basePath: '/mta' }
   ```
   Then use **http://localhost:3000/mta** (or your subpath).

## Features to Add

- Real API integration
- User CRUD operations
- Role-based access control
- Charts and analytics
- Dark mode toggle
- Profile management
- Email notifications
- Data export functionality

## License

MIT License
