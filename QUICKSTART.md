# 🚀 Quick Start Guide - MedPay System

> Get the Hospital Billing & Pharmacy System running in 5 minutes

## 📋 Prerequisites

Before starting, ensure you have:

- ✅ **Node.js 18+** installed
- ✅ **MongoDB** installed (or Docker for database)
- ✅ **Windows 11** (for local mode setup)

---

## ⚡ Fast Setup (Recommended)

### Step 1: Install Dependencies

```bash
cd billing-pharmacy
npm run install-all
```

⏱️ Takes ~2-3 minutes

### Step 2: Start MongoDB

```bash
# Using Docker (recommended)
docker run -d -p 27018:27017 --name medpay-mongodb mongo:7.0

# Or use existing MongoDB
# Make sure it's running on port 27017 or 27018
```

### Step 3: Seed Databases

```bash
# From billing-pharmacy folder
cd login-service
node seed.js
cd ..

cd pharmacy-service
node seed.js
cd ..
```

✅ **Creates**:

- 4 admin accounts
- 15 medicines
- Sample data

### Step 4: Start All Services

```bash
# Start all services at once
npm run dev-all
```

✅ **Services starting**:

- Login Service → Port 4003
- Billing Service → Port 4001
- Pharmacy Service → Port 4002
- Web Client → Port 3000

### Step 5: Login & Use System

**Open browser**: http://localhost:3000/login.html

**Login with**:

- Username: `admin`
- Password: `admin123`

🎉 **You're ready!** The dashboard will open automatically.

---

## 🔐 Default User Accounts

| Username   | Password      | Role           | Access             |
| ---------- | ------------- | -------------- | ------------------ |
| `admin`    | `admin123`    | Administrator  | Full system access |
| `billing`  | `billing123`  | Billing Staff  | Billing management |
| `pharmacy` | `pharmacy123` | Pharmacy Staff | Pharmacy inventory |

---

## 🌐 Service URLs

| Service             | URL                              | Description            |
| ------------------- | -------------------------------- | ---------------------- |
| 🔐 **Web Login**    | http://localhost:3000/login.html | Login page             |
| 🌐 **Dashboard**    | http://localhost:3000            | Main application       |
| 🔑 **Auth API**     | http://localhost:4003/graphql    | Authentication GraphQL |
| 💰 **Billing API**  | http://localhost:4001/graphql    | Billing GraphQL        |
| 💊 **Pharmacy API** | http://localhost:4002/graphql    | Pharmacy GraphQL       |

---

## 📱 Using the Web Interface

### Dashboard Overview

After login, you'll see:

- 📊 Total bills and pending payments
- 💊 Medicine inventory count
- 📝 Recent bills and prescriptions
- 🔔 Low stock alerts

### Create a New Bill

1. Click **"Billing"** tab
2. Click **"Create New Bill"** button
3. Select patient from HIS (auto-populated)
4. Select visit from patient's visits
5. Add bill items:
   - Description: "Konsultasi Dokter"
   - Cost: 200000
   - Quantity: 1
6. Click **"Create Bill"**

✅ Bill created with automatic total calculation!

### Add Medicine to Inventory

1. Click **"Pharmacy"** tab
2. Click **"Add Medicine"** button
3. Fill in:
   - Name: "Paracetamol 500mg"
   - Category: "Painkiller"
   - Price: 5000
   - Stock: 500
   - Unit: "tablet"
4. Click **"Add Medicine"**

✅ Medicine added to inventory!

### Create Prescription

1. Click **"Prescriptions"** tab
2. Click **"Create Prescription"** button
3. Enter:
   - Visit ID: V001
   - Patient ID: P001
   - Doctor ID: D001
4. Select medicine from dropdown
5. Enter quantity and dosage
6. Click **"Create Prescription"**

✅ Prescription created with cost calculation!

---

## 🔗 HIS Integration Setup

### For Complete Integration with HIS

1. **Ensure HIS Gateway is running** at `http://localhost:4000/graphql`
2. **MedPay will automatically**:
   - Fetch patient list from HIS
   - Load patient visits for bill creation
   - Validate payments for visit creation

### Test Integration

```graphql
# Query MedPay from HIS
query {
  checkPayment(patientId: "P001") {
    status
    message
    totalUnpaid
  }
}
```

---

## 🧪 Testing via GraphQL Playground

### Test Billing Service

1. Open http://localhost:4001/graphql
2. Try this query:

```graphql
query {
  getAllBills {
    id
    visitId
    totalCost
    paymentStatus
  }
}
```

### Test Pharmacy Service

1. Open http://localhost:4002/graphql
2. Try this query:

```graphql
query {
  getMedicines {
    id
    name
    price
    stock
  }
}
```

### Test Login Service

1. Open http://localhost:4003/graphql
2. Try this mutation:

```graphql
mutation {
  login(input: { username: "admin", password: "admin123" }) {
    success
    token
    admin {
      username
      fullName
      role
    }
  }
}
```

---

## 🐛 Troubleshooting

### Problem: Cannot connect to MongoDB

**Solution**:

```bash
# Check if MongoDB container is running
docker ps

# Restart MongoDB
docker restart medpay-mongodb

# Or start new one
docker run -d -p 27018:27017 --name medpay-mongodb mongo:7.0
```

### Problem: Port already in use

**Solution**:

```powershell
# Check what's using the port
netstat -ano | findstr :4001
netstat -ano | findstr :4002
netstat -ano | findstr :4003
netstat -ano | findstr :3000

# Kill the process
taskkill /PID <PID> /F
```

### Problem: JWT "expiresIn" error

**Solution**:

```bash
# Check login-service/.env
# Make sure JWT_EXPIRES_IN is a string: "24h" not 24
JWT_EXPIRES_IN=24h
```

### Problem: Services won't start

**Solution**:

```bash
# Reinstall dependencies
cd billing-pharmacy
rm -rf node_modules
rm -rf */node_modules
npm run install-all

# Try again
npm run dev-all
```

### Problem: Web client shows no data

**Solution**:

```bash
# Make sure all services are running
# Check browser console (F12) for errors
# Verify MongoDB has data

# Re-seed databases
cd login-service && node seed.js && cd ..
cd pharmacy-service && node seed.js && cd ..
```

### Problem: Cannot see HIS patients in dropdown

**Solution**:

- Make sure HIS Gateway is running at http://localhost:4000/graphql
- Check browser console for CORS errors
- Verify HIS has patient data (run HIS seed script)

---

## 🔄 Starting Fresh

### Reset All Data

```bash
# Stop all services (Ctrl+C in terminal)

# Remove MongoDB container
docker stop medpay-mongodb
docker rm medpay-mongodb

# Start fresh MongoDB
docker run -d -p 27018:27017 --name medpay-mongodb mongo:7.0

# Re-seed databases
cd login-service && node seed.js && cd ..
cd pharmacy-service && node seed.js && cd ..

# Start services
npm run dev-all
```

---

## 📊 Available NPM Scripts

```bash
# Installation
npm run install-all        # Install all dependencies

# Development
npm run dev-all           # Start ALL services + web
npm run dev               # Start backend services only
npm run login             # Start login service only
npm run billing           # Start billing service only
npm run pharmacy          # Start pharmacy service only
npm run web               # Start web client only

# Docker (Alternative)
npm run docker-up         # Start with Docker
npm run docker-down       # Stop Docker containers
```

---

## 🎯 Next Steps

After getting the system running:

1. ✅ **Explore the Dashboard** - Familiarize yourself with the UI
2. ✅ **Create Test Data** - Add medicines, create bills, make prescriptions
3. ✅ **Test HIS Integration** - Try creating visits with unpaid bills
4. ✅ **Read API Docs** - Check [API-DOCUMENTATION.md](./API-DOCUMENTATION.md)
5. ✅ **Review Examples** - See `/examples` folder for GraphQL queries

---

## 📚 Additional Documentation

- **[README.md](./README.md)** - System overview and architecture
- **[API-DOCUMENTATION.md](./API-DOCUMENTATION.md)** - Complete API reference
- **[INTEGRATION-TEST-GUIDE.md](../INTEGRATION-TEST-GUIDE.md)** - Full integration testing guide

---

## 💡 Tips & Best Practices

### For Development

- 🔍 Keep browser console open (F12) to catch errors
- 📝 Use GraphQL Playground to test API calls
- 🔄 Refresh page if data doesn't load immediately
- 💾 Remember to save tokens after login

### For Testing

- 👤 Use different user roles to test permissions
- 📊 Check dashboard statistics after creating data
- 🔗 Test HIS integration with payment validation
- 🧪 Use example GraphQL queries from `/examples` folder

### For Production

- 🔒 Change default passwords
- 🔑 Use strong JWT_SECRET
- 🌐 Configure proper CORS origins
- 📦 Use environment variables for sensitive data

---

**✨ You're all set! Happy coding!** 🚀

For help, check [INTEGRATION-TEST-GUIDE.md](../INTEGRATION-TEST-GUIDE.md) or the troubleshooting section above.
