# Kairo.dev License Admin Panel - Specification

## 1. Project Overview

**Project Name:** Kairo.dev License Admin Panel  
**Project Type:** Web-based Admin Dashboard  
**Core Functionality:** Administrative panel to manage software licenses, view registered users (with HWID locks), and generate new license keys (single or bulk).  
**Target Users:** Administrators managing the Kairo.dev software licensing system.

---

## 2. Technology Stack

- **Backend:** Node.js + Express.js
- **Database:** SQLite with better-sqlite3 (synced via Turso)
- **Frontend:** HTML5 + CSS3 + Vanilla JavaScript (single-page, no framework needed for this scope)
- **Authentication:** Admin login (separate from customer licensing)
- **License Key Generation:** UUID-based with prefix formatting

---

## 3. Database Schema

### Table: `users`
| Column     | Type    | Description                          |
|------------|---------|--------------------------------------|
| id         | INTEGER | Primary key, auto-increment          |
| username   | TEXT    | Unique username                      |
| password   | TEXT    | Hashed password (bcrypt)             |
| license_key| TEXT    | Assigned license key (nullable)      |
| hwid       | TEXT    | Hardware ID (nullable, set on register) |
| created_at | TEXT    | ISO timestamp                        |

### Table: `licenses`
| Column      | Type    | Description                          |
|-------------|---------|--------------------------------------|
| id          | INTEGER | Primary key, auto-increment          |
| license_key | TEXT    | Unique license key                   |
| product     | TEXT    | Product name                         |
| duration    | TEXT    | Daily/Weekly/Monthly/Quarterly/Yearly|
| expires_at  | TEXT    | ISO timestamp                        |
| used        | INTEGER | 0 = unused, 1 = used                 |
| created_at  | TEXT    | ISO timestamp                        |

---

## 4. Admin Authentication

### Login Endpoint
- **POST** `/api/admin/login`
- **Body:** `{ "username": "string", "password": "string" }`
- **Response:** `{ "token": "jwt_token", "admin": { "id", "username" } }`

### Default Admin
- Username: `admin`
- Password: `admin123` (change in production)

### Middleware
- JWT-based authentication for all `/api/admin/*` routes
- Token expiry: 24 hours

---

## 5. API Endpoints

### Authentication
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| POST   | /api/admin/login      | Admin login              |
| POST   | /api/admin/logout     | Admin logout             |

### Users
| Method | Endpoint              | Description              |
|--------|-----------------------|--------------------------|
| GET    | /api/admin/users      | List all users (paginated)|
| GET    | /api/admin/users/:id  | Get user by ID           |
| DELETE | /api/admin/users/:id  | Delete user              |
| GET    | /api/admin/users/search?q= | Search users      |

### Licenses
| Method | Endpoint                  | Description                    |
|--------|---------------------------|--------------------------------|
| GET    | /api/admin/licenses       | List all licenses (paginated)  |
| GET    | /api/admin/licenses/:key  | Get license by key             |
| DELETE | /api/admin/licenses/:key  | Delete license                 |
| POST   | /api/admin/licenses       | Create license(s)              |
| GET    | /api/admin/licenses/search?q= | Search licenses          |

### License Generation (Bulk)
**POST** `/api/admin/licenses/generate`
```json
{
  "amount": 10,
  "product": "ProductName",
  "duration": "Monthly"
}
```

**Duration Values:**
- `Daily` → 1 day expiry
- `Weekly` → 7 days expiry
- `Monthly` → 30 days expiry
- `Quarterly` → 90 days expiry
- `Yearly` → 365 days expiry

---

## 6. Frontend Pages

### 6.1 Login Page (`/login.html`)
- Username input
- Password input
- Login button
- Error message display

### 6.2 Dashboard (`/index.html`)
- **Header:** Logo, Logout button, Search bar (global)
- **Sidebar:** Navigation (Dashboard, Users, Licenses)
- **Main Content:**
  - Stats cards (Total Users, Total Licenses, Active Licenses, Expired Licenses)
  - Quick actions (Create License button)
  - Recent activity table

### 6.3 Users Page (`/users.html`)
- Data table with columns: ID, Username, License Key, HWID, Created At
- Search bar
- Delete button per row
- Pagination

### 6.4 Licenses Page (`/licenses.html`)
- Data table with columns: License Key, Product, Duration, Expires At, Status (Active/Expired/Used), Created At
- Search bar
- Create License button (opens modal)
- Delete button per row
- Pagination

### 6.5 Create License Modal
- **Amount:** Number input (1-100)
- **Product:** Text input
- **Duration:** Dropdown (Daily, Weekly, Monthly, Quarterly, Yearly)
- Generate button
- Success/error feedback

---

## 7. Search Functionality
- Global search bar in header (works on any page)
- Searches across: usernames, license keys, HWID, product names
- Debounced (300ms delay)
- Real-time results dropdown OR filter current view

---

## 8. License Key Format
Format: `XXXXX-XXXXX-XXXXX-XXXXX-XXXXX` (alphanumeric, uppercase)
- Generated using UUID v4 with prefix/suffix modification
- Example: `A7B3C-9F2E1-D4G5H-7I8J9-K1L2M`

---

## 9. Project Structure
```
/home/team/shared/
├── SPEC.md
├── backend/
│   ├── package.json
│   ├── server.js
│   ├── db/
│   │   └── init.js
│   ├── routes/
│   │   ├── admin.js
│   │   ├── users.js
│   │   └── licenses.js
│   ├── middleware/
│   │   └── auth.js
│   └── utils/
│       └── keygen.js
├── frontend/
│   ├── index.html
│   ├── login.html
│   ├── users.html
│   ├── licenses.html
│   ├── css/
│   │   └── style.css
│   └── js/
│       ├── api.js
│       ├── app.js
│       └── search.js
└── database/
    └── kairo.db
```

---

## 10. Acceptance Criteria

1. **Admin Login:** Admin can log in with username/password and receive JWT token
2. **User Management:** Admin can view all users with their HWID, search users, delete users
3. **License Management:** Admin can view all licenses, search licenses, delete licenses
4. **Bulk License Generation:** Admin can generate 1-100 licenses at once with product and duration
5. **Search:** Global search bar returns relevant results across all entities
6. **HWID Display:** Registered users show their HWID in the admin panel
7. **Responsive UI:** Dashboard works on desktop and tablet screens
8. **API Security:** All `/api/admin/*` routes require valid JWT token

---

## 11. Out of Scope

- Customer-facing login/register pages (handled by C++ program)
- License validation API (handled by C++ program)
- HWID generation/validation logic (handled by C++ program)
- Email notifications
- License renewal system
- Multi-admin support (single admin for now)