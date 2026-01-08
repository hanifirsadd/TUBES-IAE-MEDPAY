# 🔐 Login Service - Authentication & Authorization

Service untuk autentikasi dan otorisasi admin di Hospital Management System.

## 🎯 Fitur

- ✅ Register admin baru
- ✅ Login dengan JWT token
- ✅ Role-based access control (RBAC)
- ✅ Change password
- ✅ Activate/Deactivate admin
- ✅ Protected queries and mutations

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env sesuai kebutuhan
```

### 3. Seed Database

```bash
npm run seed
```

### 4. Start Service

```bash
# Development
npm run dev

# Production
npm start
```

### 5. Test GraphQL Playground

Buka: http://localhost:4003/graphql

## 👥 Default Accounts

Setelah seeding, akun berikut tersedia:

| Username   | Password    | Role           |
| ---------- | ----------- | -------------- |
| superadmin | admin123    | SUPER_ADMIN    |
| admin      | admin123    | ADMIN          |
| billing    | billing123  | BILLING_STAFF  |
| pharmacy   | pharmacy123 | PHARMACY_STAFF |

## 📋 Roles & Permissions

### SUPER_ADMIN

- Semua akses
- Kelola admin (CRUD)
- Ubah role admin
- Activate/Deactivate admin

### ADMIN

- Akses penuh billing & pharmacy
- Tidak bisa ubah role

### BILLING_STAFF

- Akses billing service
- View pharmacy data

### PHARMACY_STAFF

- Akses pharmacy service
- View billing data

## 🔑 Authentication Flow

### 1. Register (Opsional)

```graphql
mutation {
  register(
    input: {
      username: "newadmin"
      email: "newadmin@hospital.com"
      password: "password123"
      fullName: "New Admin"
      role: ADMIN
    }
  ) {
    token
    admin {
      id
      username
      email
      role
    }
  }
}
```

### 2. Login

```graphql
mutation {
  login(input: { username: "admin", password: "admin123" }) {
    success
    message
    token
    admin {
      id
      username
      fullName
      role
      lastLogin
    }
  }
}
```

**Response:**

```json
{
  "data": {
    "login": {
      "success": true,
      "message": "Login berhasil",
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
      "admin": {
        "id": "...",
        "username": "admin",
        "fullName": "Administrator",
        "role": "ADMIN"
      }
    }
  }
}
```

### 3. Use Token in Requests

Untuk queries/mutations yang memerlukan autentikasi, tambahkan header:

```
Authorization: Bearer YOUR_TOKEN_HERE
```

Di GraphQL Playground:

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 📝 Example Queries & Mutations

### Get Current User

```graphql
query {
  me {
    id
    username
    email
    fullName
    role
    lastLogin
  }
}
```

### Get All Admins (SUPER_ADMIN/ADMIN only)

```graphql
query {
  getAllAdmins {
    id
    username
    email
    fullName
    role
    isActive
    lastLogin
  }
}
```

### Update Admin

```graphql
mutation {
  updateAdmin(
    id: "ADMIN_ID"
    fullName: "Updated Name"
    email: "newemail@hospital.com"
  ) {
    id
    fullName
    email
  }
}
```

### Change Password

```graphql
mutation {
  changePassword(oldPassword: "admin123", newPassword: "newpassword123") {
    success
    message
  }
}
```

### Deactivate Admin (SUPER_ADMIN only)

```graphql
mutation {
  deactivateAdmin(id: "ADMIN_ID") {
    id
    username
    isActive
  }
}
```

### Activate Admin (SUPER_ADMIN only)

```graphql
mutation {
  activateAdmin(id: "ADMIN_ID") {
    id
    username
    isActive
  }
}
```

## 🔒 Security Features

- ✅ Password hashing dengan bcrypt (10 rounds)
- ✅ JWT token dengan expiration
- ✅ Role-based access control
- ✅ Protected mutations
- ✅ Password minimum 6 karakter
- ✅ Email & username validation

## 🌐 Integration dengan Web Client

### 1. Login Request

```javascript
const LOGIN_API = "http://localhost:4003/graphql";

async function login(username, password) {
  const query = `
        mutation {
            login(input: {
                username: "${username}"
                password: "${password}"
            }) {
                success
                message
                token
                admin {
                    id
                    username
                    fullName
                    role
                }
            }
        }
    `;

  const response = await fetch(LOGIN_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const result = await response.json();

  if (result.data.login.success) {
    // Save token
    localStorage.setItem("token", result.data.login.token);
    localStorage.setItem("admin", JSON.stringify(result.data.login.admin));
    return true;
  }

  return false;
}
```

### 2. Authenticated Request

```javascript
async function makeAuthenticatedRequest(query) {
  const token = localStorage.getItem("token");

  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query }),
  });

  return await response.json();
}
```

## 🧪 Testing

### Test Login

```bash
# Windows PowerShell
$body = @{
    query = 'mutation { login(input: { username: "admin", password: "admin123" }) { success message token } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:4003/graphql -Method Post -Body $body -ContentType "application/json"
```

### Test Protected Query

```bash
$token = "YOUR_TOKEN_HERE"
$headers = @{ Authorization = "Bearer $token" }
$body = @{ query = 'query { me { username email role } }' } | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:4003/graphql -Method Post -Body $body -Headers $headers -ContentType "application/json"
```

## 🔧 Environment Variables

```env
PORT=4003                                           # Service port
DATABASE_URL=mongodb://localhost:27017/auth_db     # MongoDB URL
JWT_SECRET=your-secret-key                         # JWT secret key
JWT_EXPIRES_IN=24h                                 # Token expiration
NODE_ENV=development                               # Environment
```

## 📦 Dependencies

- **express**: Web framework
- **apollo-server-express**: GraphQL server
- **mongoose**: MongoDB ODM
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT implementation
- **cors**: CORS support
- **dotenv**: Environment variables

## 🐛 Troubleshooting

### Token Invalid

- Pastikan token belum expired
- Check JWT_SECRET sama di .env
- Verify format: `Bearer TOKEN`

### Cannot Login

- Check username & password correct
- Verify account is active (isActive: true)
- Check database connection

### Permission Denied

- Verify user role
- Check token masih valid
- Verify role memiliki akses ke mutation/query

## 🔄 Token Refresh

Token akan expired sesuai JWT_EXPIRES_IN (default 24 jam). User perlu login ulang setelah token expired.

Untuk implementasi refresh token, tambahkan:

- Refresh token di database
- Mutation refreshToken
- Rotate token sebelum expired

## 📚 Additional Resources

- [JWT Documentation](https://jwt.io/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [GraphQL Authentication](https://www.apollographql.com/docs/apollo-server/security/authentication/)
