# 🚀 Quick Start Guide - Sistem Billing & Pharmacy

## ⚡ Setup Cepat (5 Menit)

### 1️⃣ Install Dependencies

```bash
npm run install-all
```

⏱️ **Waktu**: ~2-3 menit

### 2️⃣ Seed Semua Database

```bash
npm run seed
```

✅ **Data yang dibuat:**

- 4 akun admin (superadmin, admin, billing, pharmacy)
- 8 tagihan rumah sakit
- 15 obat
- 6 resep

### 3️⃣ Start Semua Services

```bash
npm run dev-all
```

✅ **Services yang berjalan:**

- 🔐 Login Service → Port 4003
- 💰 Billing Service → Port 4001
- 💊 Pharmacy Service → Port 4002
- 🌐 Web Client → Port 3000

---

## 🔑 Login ke Sistem

### Buka Browser

http://localhost:3000/login.html

### Akun Default

| Username     | Password      | Role                |
| ------------ | ------------- | ------------------- |
| `superadmin` | `admin123`    | Super Administrator |
| `admin`      | `admin123`    | Administrator       |
| `billing`    | `billing123`  | Staff Tagihan       |
| `pharmacy`   | `pharmacy123` | Staff Apotek        |

---

## 📍 URL Services

| Service             | URL                              | GraphQL Playground            |
| ------------------- | -------------------------------- | ----------------------------- |
| 🔐 **Login**        | http://localhost:3000/login.html | http://localhost:4003/graphql |
| 🌐 **Dashboard**    | http://localhost:3000            | -                             |
| 💰 **Billing API**  | http://localhost:4001            | http://localhost:4001/graphql |
| 💊 **Pharmacy API** | http://localhost:4002            | http://localhost:4002/graphql |

---

## 🧪 Test Login via GraphQL

### 1. Buka GraphQL Playground

http://localhost:4003/graphql

### 2. Login Mutation

```graphql
mutation {
  login(username: "admin", password: "admin123") {
    success
    message
    token
    admin {
      username
      fullName
      role
    }
  }
}
```

### 3. Copy Token

```json
{
  "data": {
    "login": {
      "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
    }
  }
}
```

### 4. Query dengan Token

**HTTP Headers:**

```json
{
  "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Query:**

```graphql
query {
  me {
    username
    fullName
    role
    email
  }
}
```

---

## 🎯 Fitur Utama

### ✅ Authentication

- JWT token-based authentication
- Role-based access control (RBAC)
- Password encryption dengan bcrypt
- Remember me functionality

### ✅ Billing System

- Buat tagihan baru
- Lihat semua tagihan
- Update status pembayaran
- Filter tagihan berdasarkan status

### ✅ Pharmacy System

- Kelola stok obat
- Buat resep dokter
- Update stok otomatis saat resep dibuat
- Lihat riwayat resep

---

## 🛠️ Commands Lengkap

```bash
# Install
npm run install-all        # Install semua dependencies

# Seed Database
npm run seed               # Seed semua database
npm run seed-login         # Seed login saja
npm run seed-billing       # Seed billing saja
npm run seed-pharmacy      # Seed pharmacy saja

# Development
npm run dev-all           # Start semua services + web
npm run dev               # Start backend services saja
npm run login             # Start login service
npm run billing           # Start billing service
npm run pharmacy          # Start pharmacy service
npm run web               # Start web client

# Docker
npm run docker-up         # Start dengan Docker
npm run docker-down       # Stop Docker containers
```

---

## 📚 Dokumentasi Lengkap

- 📖 **Panduan Login**: [LOGIN-GUIDE.md](./LOGIN-GUIDE.md)
- 📄 **README Utama**: [README.md](./README.md)
- 🔐 **Login Service**: [login-service/README.md](./login-service/README.md)

---

## 🐛 Troubleshooting

### Login Service tidak berjalan

```bash
cd login-service
npm install
node seed.js
npm start
```

### Database tidak terkoneksi

Pastikan MongoDB berjalan:

```bash
# Cek status
mongosh "mongodb://localhost:27017"
```

### Port sudah digunakan

```bash
# Windows - Kill process di port 4003
netstat -ano | findstr :4003
taskkill /PID <PID> /F
```

### Token expired

- Token valid selama 24 jam
- Login ulang untuk mendapatkan token baru

---

## 🔒 Keamanan

✅ **Best Practices:**

- Password di-hash dengan bcrypt (10 salt rounds)
- JWT token dengan expiry 24 jam
- Role-based access control
- Protected routes dengan middleware auth
- Secure HTTP headers

🚫 **Jangan:**

- Commit JWT_SECRET ke repository
- Gunakan password default di production
- Share token dengan orang lain

---

## 💡 Tips

1. **Gunakan Remember Me**: Centang "Ingat Saya" agar token tersimpan lebih lama
2. **Cek Token**: Buka DevTools → Application → Local Storage
3. **Test API**: Gunakan GraphQL Playground untuk test endpoints
4. **Role Testing**: Login dengan akun berbeda untuk test permissions

---

## 📞 Perlu Bantuan?

- 📖 Baca dokumentasi lengkap di [LOGIN-GUIDE.md](./LOGIN-GUIDE.md)
- 🔍 Cek troubleshooting section
- 🧪 Test di GraphQL Playground

---

**Happy Coding! 🚀**
