# 🔐 Panduan Login System

## Cara Menggunakan Login System

### 1. **Akses Halaman Login**

Buka: http://localhost:3000/login.html

### 2. **Login dengan Akun Default**

Gunakan salah satu akun berikut:

| Role           | Username   | Password    | Akses                     |
| -------------- | ---------- | ----------- | ------------------------- |
| Super Admin    | superadmin | admin123    | Semua fitur + kelola user |
| Admin          | admin      | admin123    | Semua fitur sistem        |
| Billing Staff  | billing    | billing123  | Fokus billing             |
| Pharmacy Staff | pharmacy   | pharmacy123 | Fokus farmasi             |

### 3. **Setelah Login**

- Anda akan diarahkan ke dashboard
- Nama dan role akan ditampilkan di header
- Token disimpan otomatis di localStorage
- Tombol "Keluar" tersedia di header

### 4. **Logout**

Klik tombol "Keluar" di header kanan atas.

---

## 🎯 Fitur Login System

### ✅ Authentication

- Login dengan username & password
- JWT token authentication
- Token expiration (24 jam)
- Auto redirect jika sudah login

### ✅ Authorization

- Role-based access control
- 4 level user (SUPER_ADMIN, ADMIN, BILLING_STAFF, PHARMACY_STAFF)
- Protected routes

### ✅ Security

- Password hashing dengan bcrypt
- JWT secret key
- Secure token storage
- Session management

### ✅ User Experience

- Remember me option
- Show/hide password
- Error handling
- Loading states
- Auto-fill untuk quick test

---

## 🔧 Setup & Configuration

### Install & Seed

```bash
# Install dependencies
cd login-service
npm install

# Seed database dengan akun default
npm run seed

# Jalankan service
npm run dev
```

### Environment Variables

File: `login-service/.env`

```env
PORT=4003
DATABASE_URL=mongodb://localhost:27017/auth_db
JWT_SECRET=hospital-management-system-jwt-secret-key-2026
JWT_EXPIRES_IN=24h
NODE_ENV=development
```

---

## 📡 API Endpoints

### GraphQL Playground

http://localhost:4003/graphql

### Health Check

http://localhost:4003/health

---

## 🧪 Testing Login API

### Test Login via GraphQL Playground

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
    }
  }
}
```

### Test Protected Query

```graphql
# Di HTTP Headers, tambahkan:
# { "Authorization": "Bearer YOUR_TOKEN_HERE" }

query {
  me {
    username
    email
    fullName
    role
    lastLogin
  }
}
```

### Test via PowerShell

```powershell
# Login
$body = @{
    query = 'mutation { login(input: { username: "admin", password: "admin123" }) { success token } }'
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri http://localhost:4003/graphql -Method Post -Body $body -ContentType "application/json"
$token = $response.data.login.token

# Get current user
$headers = @{ Authorization = "Bearer $token" }
$body = @{ query = 'query { me { username role } }' } | ConvertTo-Json

Invoke-RestMethod -Uri http://localhost:4003/graphql -Method Post -Body $body -Headers $headers -ContentType "application/json"
```

---

## 🔑 Cara Menambah Admin Baru

### Via GraphQL (Harus login sebagai SUPER_ADMIN atau ADMIN)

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

### Via Seed Script

Edit file `login-service/seed.js`, tambahkan:

```javascript
{
    username: 'newuser',
    email: 'newuser@hospital.com',
    password: 'password123',
    fullName: 'New User',
    role: 'ADMIN',
    isActive: true
}
```

Lalu jalankan: `npm run seed`

---

## 🛡️ Role & Permissions

### SUPER_ADMIN

- ✅ Semua akses sistem
- ✅ Kelola admin (create, update, delete)
- ✅ Ubah role admin
- ✅ Activate/deactivate admin
- ✅ Akses billing & pharmacy

### ADMIN

- ✅ Kelola billing
- ✅ Kelola pharmacy
- ✅ View semua data
- ❌ Tidak bisa ubah role admin
- ❌ Tidak bisa deactivate admin

### BILLING_STAFF

- ✅ Akses penuh billing service
- ✅ View pharmacy data
- ❌ Edit pharmacy data

### PHARMACY_STAFF

- ✅ Akses penuh pharmacy service
- ✅ View billing data
- ❌ Edit billing data

---

## 🔄 Integration dengan Web Client

### Otomatis Terintegrasi

Web client sudah terintegrasi dengan login system:

1. **Redirect ke Login**

   - Jika belum login, auto redirect ke `/login.html`
   - Setelah login, redirect ke `/index.html`

2. **Token Management**

   - Token disimpan di localStorage
   - Auto include di semua request
   - Auto logout jika token expired

3. **UI Updates**
   - Nama admin ditampilkan di header
   - Role badge ditampilkan
   - Tombol logout tersedia

### Manual Integration (Optional)

```javascript
// Check if logged in
const isLoggedIn = () => {
  const token = localStorage.getItem("token");
  return token !== null;
};

// Get current admin
const getCurrentAdmin = () => {
  const admin = localStorage.getItem("admin");
  return admin ? JSON.parse(admin) : null;
};

// Get token
const getToken = () => {
  return localStorage.getItem("token");
};

// Make authenticated request
const makeAuthRequest = async (query) => {
  const token = getToken();

  const response = await fetch("http://localhost:4003/graphql", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ query }),
  });

  return await response.json();
};
```

---

## 🐛 Troubleshooting

### Cannot Login

**Problem:** Username/password salah
**Solution:**

- Check spelling username & password
- Pastikan menggunakan akun yang sudah di-seed
- Reset dengan `npm run seed`

**Problem:** Akun tidak aktif
**Solution:**

- Login sebagai SUPER_ADMIN
- Activate akun via mutation `activateAdmin`

### Token Issues

**Problem:** Token expired
**Solution:**

- Login ulang untuk mendapat token baru
- Token valid 24 jam (configurable)

**Problem:** Token invalid
**Solution:**

- Clear localStorage: `localStorage.clear()`
- Login ulang

### Service Not Running

**Problem:** Cannot connect to login service
**Solution:**

```bash
cd login-service
npm run dev
# Check: http://localhost:4003/health
```

### Database Issues

**Problem:** Cannot connect to MongoDB
**Solution:**

```bash
# Check MongoDB running
mongosh

# Restart MongoDB
net start MongoDB  # Windows

# Re-seed database
cd login-service
npm run seed
```

---

## 📊 Architecture

```
┌─────────────────┐
│   Web Client    │
│  (login.html)   │
└────────┬────────┘
         │ POST /graphql
         │ mutation login
         ↓
┌─────────────────┐
│  Login Service  │
│   Port: 4003    │
└────────┬────────┘
         │ Query
         ↓
┌─────────────────┐
│    MongoDB      │
│    auth_db      │
│  (admins)       │
└─────────────────┘
```

### Data Flow

1. User input username & password
2. POST ke `/graphql` dengan mutation login
3. Login service validate credentials
4. Hash password comparison dengan bcrypt
5. Generate JWT token
6. Return token + admin data
7. Client save token di localStorage
8. Subsequent requests include token di header
9. Login service verify token di context
10. Grant/deny access berdasarkan role

---

## 🚀 Production Deployment

### Security Checklist

- [ ] Ubah JWT_SECRET ke random string yang kuat
- [ ] Set JWT_EXPIRES_IN sesuai policy (default: 24h)
- [ ] Hapus akun default atau ubah password
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Configure CORS properly
- [ ] Enable rate limiting
- [ ] Add password strength validation
- [ ] Implement refresh token
- [ ] Add audit logging

### Environment Variables

```env
PORT=4003
DATABASE_URL=mongodb://user:pass@production-mongo:27017/auth_db
JWT_SECRET=USE-VERY-STRONG-RANDOM-SECRET-KEY-HERE
JWT_EXPIRES_IN=8h
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

---

## 📚 Additional Resources

- [JWT.io - Token Inspector](https://jwt.io/)
- [bcrypt Documentation](https://github.com/kelektiv/node.bcrypt.js)
- [GraphQL Authentication Best Practices](https://www.apollographql.com/docs/apollo-server/security/authentication/)
- [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)

---

**✨ Login System siap digunakan!**

Untuk bantuan lebih lanjut, lihat [README.md](./login-service/README.md) di folder login-service.
