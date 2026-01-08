# 🐳 Panduan Menjalankan Sistem dengan Docker

## 📋 Prasyarat

1. **Docker Desktop** sudah terinstall dan running
2. **Port yang tersedia**: 27017, 4001, 4002, 4003, 3000

---

## 🚀 Cara Menjalankan

### 1️⃣ Stop Services yang Sedang Berjalan

Jika ada Node.js yang masih berjalan, stop dulu:

```powershell
# Stop semua node processes
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# Atau stop MongoDB lokal jika berjalan
Stop-Service MongoDB -ErrorAction SilentlyContinue
```

### 2️⃣ Build dan Start Docker Containers

```powershell
cd "c:\Semester 5\TUBES-EAI\system-b-billing-pharmacy"

# Build dan start semua services
docker-compose up -d --build
```

**Flag:**

- `-d` = detached mode (background)
- `--build` = rebuild images (gunakan saat ada perubahan code)

### 3️⃣ Cek Status Containers

```powershell
# Lihat containers yang running
docker-compose ps

# Atau
docker ps
```

**Expected Output:**

```
NAME                STATUS              PORTS
billing-service     Up 2 minutes        0.0.0.0:4001->4001/tcp
pharmacy-service    Up 2 minutes        0.0.0.0:4002->4002/tcp
login-service       Up 2 minutes        0.0.0.0:4003->4003/tcp
billing-pharmacy-mongodb Up 2 minutes   0.0.0.0:27017->27017/tcp
```

### 4️⃣ Lihat Logs (Jika Ada Error)

```powershell
# Semua services
docker-compose logs -f

# Service tertentu
docker-compose logs -f billing-service
docker-compose logs -f pharmacy-service
docker-compose logs -f login-service
docker-compose logs -f mongodb
```

Tekan `Ctrl+C` untuk stop melihat logs.

### 5️⃣ Seed Database

Setelah containers berjalan, seed database:

```powershell
# Seed Billing Database
docker-compose exec billing-service node seed.js

# Seed Pharmacy Database
docker-compose exec pharmacy-service node seed.js

# Seed Login Database
docker-compose exec login-service node seed.js
```

### 6️⃣ Start Web Client (HTML)

Web client tidak di-dockerize, jadi jalankan lokal:

```powershell
cd "c:\Semester 5\TUBES-EAI\system-b-billing-pharmacy\web-client"
npm start
```

**Atau** buka langsung `index.html` di browser:

```
file:///c:/Semester%205/TUBES-EAI/system-b-billing-pharmacy/web-client/index.html
```

Tapi lebih baik gunakan server lokal agar CORS tidak bermasalah.

---

## 🌐 Akses Services

Setelah semua berjalan:

| Service         | URL                                      |
| --------------- | ---------------------------------------- |
| 🔐 Login        | http://localhost:3000/login.html         |
| 🌐 Dashboard    | http://localhost:3000                    |
| 🔑 Auth API     | http://localhost:4003/graphql            |
| 💰 Billing API  | http://localhost:4001/graphql            |
| 💊 Pharmacy API | http://localhost:4002/graphql            |
| 🗄️ MongoDB      | mongodb://admin:admin123@localhost:27017 |

### Login Credentials:

- Username: `admin` | Password: `admin123`
- Username: `billing` | Password: `billing123`
- Username: `pharmacy` | Password: `pharmacy123`

---

## 🛑 Stop Services

```powershell
# Stop semua containers
docker-compose down

# Stop dan hapus volumes (HATI-HATI: Data akan hilang!)
docker-compose down -v
```

---

## 🔧 Commands Berguna

### Restart Service Tertentu

```powershell
docker-compose restart billing-service
docker-compose restart pharmacy-service
docker-compose restart login-service
```

### Rebuild Service Tertentu

```powershell
# Setelah ubah code
docker-compose up -d --build billing-service
```

### Masuk ke Container

```powershell
# Bash/Shell ke container
docker-compose exec billing-service sh
docker-compose exec pharmacy-service sh
docker-compose exec login-service sh
docker-compose exec mongodb mongosh -u admin -p admin123
```

### Clean Up (Hapus Semua)

```powershell
# Stop dan hapus containers + networks + volumes
docker-compose down -v

# Hapus images
docker rmi billing-pharmacy-system-billing-service
docker rmi billing-pharmacy-system-pharmacy-service
docker rmi billing-pharmacy-system-login-service

# Atau hapus semua unused
docker system prune -a
```

---

## 🐛 Troubleshooting

### Problem 1: Port Already in Use

```powershell
# Cek port yang digunakan
netstat -ano | findstr :4001
netstat -ano | findstr :4002
netstat -ano | findstr :4003
netstat -ano | findstr :27017

# Kill process
taskkill /PID <PID> /F
```

### Problem 2: MongoDB Connection Error

```powershell
# Restart MongoDB container
docker-compose restart mongodb

# Cek logs
docker-compose logs mongodb
```

### Problem 3: Service Not Starting

```powershell
# Lihat logs detail
docker-compose logs -f <service-name>

# Rebuild dari awal
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

### Problem 4: Cannot Connect from Web Client

- Pastikan services berjalan: `docker-compose ps`
- Cek browser console (F12) untuk error CORS
- Pastikan web client menggunakan `http://localhost` bukan `file://`

---

## 📊 Architecture

```
┌─────────────────┐
│  Web Browser    │
│  (Port 3000)    │
└────────┬────────┘
         │
    ┌────┴────┐
    │         │         │
┌───▼───┐ ┌──▼───┐ ┌──▼────┐
│ Login │ │ Bill │ │ Pharm │  ← Backend Services
│ :4003 │ │ :4001│ │ :4002 │     (Docker)
└───┬───┘ └──┬───┘ └──┬────┘
    │        │        │
    └────────┼────────┘
             │
        ┌────▼────┐
        │ MongoDB │  ← Database
        │  :27017 │     (Docker)
        └─────────┘
```

---

## ✅ Quick Start (All-in-One)

Copy paste command ini untuk start semuanya:

```powershell
# Navigate ke project
cd "c:\Semester 5\TUBES-EAI\system-b-billing-pharmacy"

# Stop running services
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force

# Start Docker
docker-compose up -d --build

# Wait for services to start
Start-Sleep -Seconds 10

# Seed databases
docker-compose exec -T billing-service node seed.js
docker-compose exec -T pharmacy-service node seed.js
docker-compose exec -T login-service node seed.js

# Check status
docker-compose ps

# Start web client
cd web-client
npm start
```

Setelah itu buka browser: **http://localhost:3000/login.html**

---

**Happy Dockering! 🐳🚀**
