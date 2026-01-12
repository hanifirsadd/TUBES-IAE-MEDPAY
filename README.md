# 🏥 MedPay - Hospital Billing & Pharmacy System

> Sistem microservices untuk mengelola tagihan rumah sakit dan manajemen obat dengan integrasi ke Hospital Information System (HIS)

## 📚 Documentation

- **[Quick Start Guide](./QUICKSTART.md)** - Get started in 5 minutes
- **[API Documentation](./API-DOCUMENTATION.md)** - Complete GraphQL API reference

---

## 🎯 Overview

MedPay adalah sistem billing dan farmasi rumah sakit yang terintegrasi dengan HIS, menyediakan:

- ✅ **Authentication & Authorization** - JWT-based dengan role management
- ✅ **Billing Management** - Kalkulasi biaya layanan dan pembayaran
- ✅ **Pharmacy Inventory** - Manajemen obat dan stok
- ✅ **Prescription System** - Resep digital dengan validasi stok
- ✅ **Web Interface** - Dashboard interaktif dengan real-time data
- ✅ **HIS Integration** - Validasi pembayaran untuk kunjungan pasien

## 🏗️ Architecture

```
┌─────────────────┐
│   Web Client    │  ← Frontend (Port 3000)
│  (Dashboard UI) │
└────────┬────────┘
         │
    ┌────┴─────────────┬──────────────┐
    ↓                  ↓              ↓
┌──────────┐    ┌──────────┐   ┌──────────┐
│  Login   │    │ Billing  │   │ Pharmacy │  ← Backend Services
│  :4003   │    │  :4001   │   │  :4002   │     (GraphQL APIs)
└────┬─────┘    └────┬─────┘   └────┬─────┘
     │               │              │
     └───────────────┴──────────────┘
                     │
                ┌────▼────┐
                │ MongoDB │  ← Database (Port 27018)
                │ 3 DBs   │
                └─────────┘
```

### Services

| Service        | Port | Database      | Description                           |
| -------------- | ---- | ------------- | ------------------------------------- |
| **Login**      | 4003 | `auth_db`     | JWT authentication & admin management |
| **Billing**    | 4001 | `billing_db`  | Tagihan pasien & status pembayaran    |
| **Pharmacy**   | 4002 | `pharmacy_db` | Obat, stok, dan resep                 |
| **Web Client** | 3000 | -             | Dashboard & UI untuk semua services   |

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm run install-all

# 2. Start all services
npm run dev-all

# 3. Open browser
# → http://localhost:3000/login.html
# Login: admin / admin123
```

**📖 Detailed instructions**: See [QUICKSTART.md](./QUICKSTART.md)

## 🔗 HIS Integration

MedPay terintegrasi dengan HIS melalui 2 cara:

### 1. Payment Validation

HIS memvalidasi pembayaran sebelum membuat kunjungan:

```graphql
# HIS queries MedPay
query {
  checkPayment(patientId: "P001") {
    status # "CLEAR" atau "UNPAID"
    message
    totalUnpaid
  }
}
```

### 2. Bill Retrieval

HIS mengambil informasi tagihan:

```graphql
query {
  getBillByVisit(visitId: "V001") {
    totalCost
    paymentStatus
    items {
      description
      cost
    }
  }
}
```

### 3. Web Client Integration

MedPay web client fetches patient/visit data from HIS:

```javascript
// MedPay queries HIS for patient list
fetch("http://localhost:4000/graphql", {
  body: JSON.stringify({ query: "{ pasiens { id nik nama } }" }),
});
```

## 📦 Tech Stack

- **Backend**: Node.js, Express, Apollo Server (GraphQL)
- **Database**: MongoDB dengan Mongoose
- **Frontend**: HTML, JavaScript (Vanilla), TailwindCSS
- **Authentication**: JWT (jsonwebtoken, bcrypt)
- **Deployment**: Local mode + Docker support

## 🌐 Access URLs

| Service             | URL                              | Description      |
| ------------------- | -------------------------------- | ---------------- |
| 🔐 **Web Login**    | http://localhost:3000/login.html | Login page       |
| 🌐 **Dashboard**    | http://localhost:3000            | Main application |
| 🔑 **Auth API**     | http://localhost:4003/graphql    | Login service    |
| 💰 **Billing API**  | http://localhost:4001/graphql    | Billing service  |
| 💊 **Pharmacy API** | http://localhost:4002/graphql    | Pharmacy service |

### Default Credentials

| Username   | Password      | Role           |
| ---------- | ------------- | -------------- |
| `admin`    | `admin123`    | Full access    |
| `billing`  | `billing123`  | Billing focus  |
| `pharmacy` | `pharmacy123` | Pharmacy focus |

## 📂 Project Structure

```
billing-pharmacy/
├── billing-service/        # Port 4001
│   ├── src/
│   │   ├── models/        # Bill.js
│   │   ├── resolvers/     # billResolvers.js
│   │   ├── schema/        # typeDefs.js
│   │   └── index.js
│   └── seed.js
├── pharmacy-service/       # Port 4002
│   ├── src/
│   │   ├── models/        # Medicine.js, Prescription.js
│   │   ├── resolvers/     # pharmacyResolvers.js
│   │   └── schema/        # typeDefs.js
│   └── seed.js
├── login-service/          # Port 4003
│   ├── src/
│   │   ├── models/        # Admin.js
│   │   ├── resolvers/     # authResolvers.js
│   │   └── utils/         # auth.js
│   └── seed.js
├── web-client/             # Port 3000
│   ├── index.html         # Dashboard
│   ├── login.html         # Login page
│   ├── app.js             # Main logic (HIS integration)
│   └── server.js          # Express server
└── examples/               # GraphQL query samples
```

## 🧪 Testing

### Via Web Interface (Recommended)

1. Login at http://localhost:3000/login.html
2. Use dashboard to create bills, manage inventory
3. Check integration with HIS

### Via GraphQL Playground

- Billing: http://localhost:4001/graphql
- Pharmacy: http://localhost:4002/graphql
- Login: http://localhost:4003/graphql

### Via Example Scripts

```bash
# PowerShell
.\scripts\test-billing.ps1
.\scripts\test-pharmacy.ps1

# Bash
./scripts/test-billing.sh
./scripts/test-pharmacy.sh
```

## 👥 Team

Enterprise Application Integration - Semester 5

## 📄 License

MIT
