# 🏥 System B: Hospital Billing & Pharmacy System

## (Sistem Tagihan & Obat Rumah Sakit)

Sistema microservices untuk mengelola tagihan rumah sakit dan manajemen obat dengan integrasi ke Hospital Information System (HIS).

📖 **[→ Quick Start Guide](./QUICK-START.md)** | **[→ Login Guide](./LOGIN-GUIDE.md)**

---

## 🎯 Fungsi Utama

- ✅ **Login & Authentication System dengan JWT**
- ✅ Menghitung biaya layanan pasien
- ✅ Mengelola resep & obat
- ✅ Mengambil data kunjungan dari HIS
- ✅ **Web Interface dengan Role-Based Access**

## 🔧 Layanan (Microservices)

### 1. Login Service (Port 4003) 🔐 NEW!

- Authentication dengan JWT token
- Role-based access control
- Manage admin accounts
- Session management

### 2. Billing Service (Port 4001)

- Tagihan berdasarkan kunjungan pasien
- Kalkulasi biaya layanan & obat
- Status pembayaran

### 3. Pharmacy Service (Port 4002)

- Data obat dan stok
- Resep dari dokter
- Manajemen obat pasien

### 4. Web Client (Port 3000) ✨

- **Login page dengan authentication**
- Dashboard overview sistem
- Interface untuk billing management
- Interface untuk pharmacy inventory
- Interface untuk prescriptions
- Real-time integration dengan services

## 🗄️ Database

**MongoDB**

Databases:

- `auth_db` - Data admin & authentication 🔐 NEW!
- `billing_db` - Data tagihan pasien
- `pharmacy_db` - Katalog obat & resep

## 📡 GraphQL API

### Bill Type

```graphql
type Bill {
  id: ID!
  visitId: ID!
  totalCost: Float
  paymentStatus: String
}

type Query {
  getBillByVisit(visitId: ID!): Bill
}
```

## 🔗 Integrasi Antar Sistem

### Billing System → HIS

```graphql
query {
  getVisitsByPatient(patientId: "P001") {
    id
    visitDate
  }
}
```

### HIS → Billing System

```graphql
query {
  getBillByVisit(visitId: "V001") {
    totalCost
    paymentStatus
  }
}
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm run install-all
```

### 2. Seed All Databases

```bash
npm run seed
```

Ini akan membuat:

- **4 akun admin** (superadmin, admin, billing, pharmacy)
- **8 tagihan** sample
- **15 obat** & **6 resep**

### 3. Start All Services

```bash
npm run dev-all
```

### 4. **Login ke System** 🔐

Buka: http://localhost:3000/login.html

Gunakan salah satu akun:

- Username: `admin` | Password: `admin123`
- Username: `billing` | Password: `billing123`
- Username: `pharmacy` | Password: `pharmacy123`

### 5. Akses Services

- 🔐 **Login**: http://localhost:3000/login.html
- 🌐 **Dashboard**: http://localhost:3000
- 🔑 **Auth API**: http://localhost:4003/graphql
- 💰 **Billing API**: http://localhost:4001/graphql
- 💊 **Pharmacy API**: http://localhost:4002/graphql

---

📖 **Panduan Lengkap Login**: Lihat [LOGIN-GUIDE.md](./LOGIN-GUIDE.md)

## 🚀 Installation & Setup

### Prerequisites

- Node.js 18+
- MongoDB or PostgreSQL
- Docker (optional)

### Install Dependencies

```bash
npm run install-all
```

### Environment Variables

**Billing Service** (`.env`)

```env
PORT=4001
DATABASE_URL=mongodb://localhost:27017/billing_db
HIS_GRAPHQL_URL=http://localhost:4000/graphql
```

**Pharmacy Service** (`.env`)

```env
PORT=4002
DATABASE_URL=mongodb://localhost:27017/pharmacy_db
```

### Run Services

#### Development Mode (Recommended)

```bash
# Run backend services only
npm run dev

# Run ALL services including web client
npm run dev-all

# Run individual services
npm run billing   # Port 4001
npm run pharmacy  # Port 4002
npm run web       # Port 3000
```

#### Docker

```bash
# Start all services
npm run docker-up

# Stop all services
npm run docker-down
```

## 📊 Access Points

### Web Interface (Recommended)

**🌐 Main Application**: http://localhost:3000

Features:

- Dashboard with statistics
- Create & manage bills
- Manage medicine inventory
- Create & dispense prescriptions

### API Endpoints

### Billing Service

- **GraphQL**: `http://localhost:4001/graphql`
- **GraphQL Playground**: `http://localhost:4001/graphql`

### Pharmacy Service

- **GraphQL**: `http://localhost:4002/graphql`
- **GraphQL Playground**: `http://localhost:4002/graphql`

## 🔄 Alur Integrasi Nyata

1. **Pasien mendaftar di HIS**
2. **Dokter membuat kunjungan pasien**
3. **Billing System**:
   - Mengambil data kunjungan dari HIS
   - Menghitung biaya layanan & obat
4. **HIS menampilkan**:
   - Status tagihan
   - Riwayat pembayaran pasien

## 📝 Example Usage

### Create Bill

```graphql
mutation {
  createBill(
    input: {
      visitId: "V001"
      patientId: "P001"
      items: [
        { description: "Konsultasi Dokter", cost: 150000 }
        { description: "Obat", cost: 50000 }
      ]
    }
  ) {
    id
    totalCost
    paymentStatus
  }
}
```

### Get Bill by Visit

```graphql
query {
  getBillByVisit(visitId: "V001") {
    id
    totalCost
    paymentStatus
    items {
      description
      cost
    }
  }
}
```

### Add Medicine

```graphql
mutation {
  addMedicine(
    input: { name: "Paracetamol", price: 5000, stock: 100, unit: "tablet" }
  ) {
    id
    name
    price
  }
}
```

### Create Prescription

```graphql
mutation {
  createPrescription(
    input: {
      visitId: "V001"
      patientId: "P001"
      doctorId: "D001"
      medicines: [{ medicineId: "M001", quantity: 10, dosage: "3x sehari" }]
    }
  ) {
    id
    totalCost
  }
}
```

## 🏗️ Architecture

```
system-b-billing-pharmacy/
├── billing-service/         # Microservice untuk tagihan
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── resolvers/      # GraphQL resolvers
│   │   ├── schema/         # GraphQL schema
│   │   └── index.js        # Entry point
│   └── package.json
├── pharmacy-service/        # Microservice untuk farmasi
│   ├── src/
│   │   ├── models/         # Database models
│   │   ├── resolvers/      # GraphQL resolvers
│   │   ├── schema/         # GraphQL schema
│   │   └── index.js        # Entry point
│   └── package.json
└── docker-compose.yml       # Docker orchestration
```

## 🧪 Testing

```bash
# Test Billing Service
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ getBillByVisit(visitId: \"V001\") { id totalCost } }"}'

# Test Pharmacy Service
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ getMedicines { id name price } }"}'
```

## 📦 Technologies

- **Backend**: Node.js, Express
- **GraphQL**: Apollo Server
- **Database**: MongoDB (Mongoose) / PostgreSQL (Prisma)
- **Containerization**: Docker
- **Integration**: GraphQL Federation

## 👥 Team

Enterprise Application Integration - Semester 5

## 📄 License

MIT
