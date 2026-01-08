# 🎉 Hospital Billing & Pharmacy System - COMPLETE!

## ✅ System Overview

Sistem lengkap untuk manajemen tagihan rumah sakit dan farmasi dengan:

- ✅ **2 Backend Microservices** (GraphQL)
- ✅ **1 Web Frontend** (Full Featured UI)
- ✅ **MongoDB Database**
- ✅ **Docker Support**

---

## 🚀 Quick Start - 3 Steps!

### Step 1: Start MongoDB

```powershell
docker run -d -p 27017:27017 --name mongodb-billing-pharmacy mongo:7.0
```

### Step 2: Start Backend Services

```powershell
cd system-b-billing-pharmacy
npm run dev
```

### Step 3: Start Web Client

```powershell
# Terminal baru
cd system-b-billing-pharmacy/web-client
npm start
```

### Or Start Everything at Once!

```powershell
npm run dev-all
```

---

## 🌐 Access URLs

| Service              | URL                           | Description          |
| -------------------- | ----------------------------- | -------------------- |
| **🌐 Web Interface** | http://localhost:3000         | **Main Application** |
| 💰 Billing API       | http://localhost:4001/graphql | GraphQL Playground   |
| 💊 Pharmacy API      | http://localhost:4002/graphql | GraphQL Playground   |
| 🗄️ MongoDB           | localhost:27017               | Database             |

---

## ✨ Web Features

### 📊 Dashboard

- Total bills, pending payments
- Medicine inventory count
- Prescriptions overview
- Recent activity

### 💰 Billing Management

- ✅ Create new bills
- ✅ View all bills
- ✅ Search by Visit ID
- ✅ Update payment status
- ✅ View detailed bill items

### 💊 Pharmacy Inventory

- ✅ Add new medicines
- ✅ View all medicines
- ✅ Search medicines
- ✅ Stock monitoring
- ✅ Low stock warnings

### 📝 Prescriptions

- ✅ Create prescriptions
- ✅ Select medicines from inventory
- ✅ Add dosage instructions
- ✅ Dispense prescriptions
- ✅ Auto stock deduction
- ✅ Filter by status

---

## 📁 Project Structure

```
system-b-billing-pharmacy/
├── 📂 billing-service/         # Microservice - Port 4001
│   ├── src/
│   │   ├── models/             # Bill model
│   │   ├── resolvers/          # GraphQL resolvers
│   │   ├── schema/             # GraphQL schema
│   │   └── index.js
│   └── package.json
│
├── 📂 pharmacy-service/        # Microservice - Port 4002
│   ├── src/
│   │   ├── models/             # Medicine & Prescription models
│   │   ├── resolvers/          # GraphQL resolvers
│   │   ├── schema/             # GraphQL schema
│   │   └── index.js
│   └── package.json
│
├── 📂 web-client/              # Frontend - Port 3000 ⭐
│   ├── index.html              # Main UI
│   ├── app.js                  # JavaScript logic
│   ├── server.js               # Express server
│   └── package.json
│
├── 📂 examples/                # GraphQL query examples
├── 📂 scripts/                 # Test scripts
├── docker-compose.yml          # Docker orchestration
└── README.md                   # Full documentation
```

---

## 🎮 Usage Examples

### Example 1: Complete Patient Visit Flow

#### 1. Add Medicine (via Web)

1. Go to http://localhost:3000
2. Click "Pharmacy" tab
3. Click "Add Medicine"
4. Fill in: Paracetamol, 5000, Stock 500
5. Click "Add Medicine"

#### 2. Create Prescription

1. Click "Prescriptions" tab
2. Click "Create Prescription"
3. Fill: Visit ID: V001, Patient: P001, Doctor: D001
4. Select Paracetamol, Qty: 10, Dosage: 3x1
5. Click "Create Prescription"

#### 3. Create Bill

1. Click "Billing" tab
2. Click "Create New Bill"
3. Fill: Visit V001, Patient P001
4. Add items: Consultation 200000, Medicine 50000
5. Click "Create Bill"

#### 4. Dispense Prescription

1. Go to Prescriptions tab
2. Find prescription
3. Click "Dispense" button
4. Stock automatically reduced!

#### 5. Mark Bill as Paid

1. Go to Billing tab
2. Find bill
3. Click "Mark Paid"
4. Status updated!

---

## 🔌 API Integration Examples

### For HIS System Integration

```javascript
// Get bill information (from HIS)
fetch("http://localhost:4001/graphql", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    query: `
      query {
        getBillByVisit(visitId: "V001") {
          totalCost
          paymentStatus
        }
      }
    `,
  }),
});
```

---

## 📝 Available Scripts

```bash
# Install all dependencies
npm run install-all

# Run backend services only
npm run dev

# Run everything (backend + web)
npm run dev-all

# Run individual services
npm run billing
npm run pharmacy
npm run web

# Docker
npm run docker-up
npm run docker-down
```

---

## 🧪 Testing

### Via Web Interface

1. Open http://localhost:3000
2. Use the UI to create data
3. Check Dashboard for statistics

### Via GraphQL Playground

1. Open http://localhost:4001/graphql
2. Run queries from `/examples` folder
3. Test mutations and queries

### Via PowerShell Scripts

```powershell
.\scripts\test-billing.ps1
.\scripts\test-pharmacy.ps1
```

---

## 📚 Documentation Files

| File                   | Description            |
| ---------------------- | ---------------------- |
| `README.md`            | Main documentation     |
| `QUICKSTART.md`        | Quick start guide      |
| `API-DOCUMENTATION.md` | Complete API reference |
| `web-client/README.md` | Web client guide       |
| `examples/*.graphql`   | GraphQL query examples |

---

## 🎯 Key Features Summary

### Backend (GraphQL APIs)

✅ Bill management with automatic cost calculation  
✅ Medicine inventory with stock tracking  
✅ Prescription creation with validation  
✅ Payment status tracking  
✅ HIS integration ready  
✅ MongoDB with indexing

### Frontend (Web Interface)

✅ Modern, responsive UI (TailwindCSS)  
✅ Real-time data from GraphQL  
✅ Interactive forms with validation  
✅ Dashboard with statistics  
✅ Search and filter capabilities  
✅ Modal dialogs for operations  
✅ Toast notifications

### DevOps

✅ Docker support  
✅ Environment configuration  
✅ Health check endpoints  
✅ CORS enabled  
✅ Development and production modes

---

## 🌟 Technology Stack

**Backend:**

- Node.js + Express
- Apollo Server (GraphQL)
- MongoDB + Mongoose
- Docker

**Frontend:**

- HTML5 + JavaScript (Vanilla)
- TailwindCSS
- Font Awesome Icons
- Fetch API for GraphQL

---

## 👥 Support

**Issues?** Check:

1. All services running? (MongoDB, Billing, Pharmacy)
2. Ports available? (27017, 4001, 4002, 3000)
3. Dependencies installed? (`npm run install-all`)
4. Check logs in terminal

**Example Data:**
See `/examples` folder for GraphQL queries

---

## 🎉 Success Checklist

- [x] MongoDB running
- [x] Billing Service running (Port 4001)
- [x] Pharmacy Service running (Port 4002)
- [x] Web Client running (Port 3000)
- [x] Can access http://localhost:3000
- [x] Dashboard shows statistics
- [x] Can create bills
- [x] Can add medicines
- [x] Can create prescriptions
- [x] Can dispense prescriptions

---

**System Status: ✅ FULLY OPERATIONAL**

**Enjoy your Hospital Management System!** 🏥💊💰

---

_Built with ❤️ for Enterprise Application Integration_  
_Semester 5 - TUBES-EAI_
