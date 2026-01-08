# 🚀 Quick Start Guide

## Hospital Billing & Pharmacy System

### 1️⃣ Prerequisites

- Node.js 18+ installed
- MongoDB installed and running
- Git (optional)

### 2️⃣ Installation Steps

#### Option A: Manual Setup (Development)

1. **Install root dependencies**

   ```bash
   npm install
   ```

2. **Setup Billing Service**

   ```bash
   cd billing-service
   npm install
   cp .env.example .env
   # Edit .env file with your database URL
   ```

3. **Setup Pharmacy Service**

   ```bash
   cd ../pharmacy-service
   npm install
   cp .env.example .env
   # Edit .env file with your database URL
   ```

4. **Start MongoDB** (if not running)

   ```bash
   # Windows
   net start MongoDB

   # Linux/Mac
   sudo systemctl start mongodb

   # Or using Docker
   docker run -d -p 27017:27017 --name mongodb mongo:7.0
   ```

5. **Run Services**

   ```bash
   # From root directory
   npm run dev

   # Or run individually
   npm run billing   # Terminal 1
   npm run pharmacy  # Terminal 2
   ```

#### Option B: Docker Setup (Recommended)

1. **Start all services with Docker**

   ```bash
   npm run docker-up
   ```

2. **Check services are running**

   ```bash
   docker ps
   ```

3. **View logs**

   ```bash
   docker logs billing-service
   docker logs pharmacy-service
   ```

4. **Stop services**
   ```bash
   npm run docker-down
   ```

### 3️⃣ Verify Installation

**Billing Service**: http://localhost:4001/graphql  
**Pharmacy Service**: http://localhost:4002/graphql

**Health Checks**:

- http://localhost:4001/health
- http://localhost:4002/health

### 4️⃣ Test the System

#### Using GraphQL Playground

1. Open http://localhost:4001/graphql
2. Try this query:
   ```graphql
   query {
     getAllBills {
       id
       totalCost
       paymentStatus
     }
   }
   ```

#### Using PowerShell Scripts (Windows)

```powershell
# Test Billing Service
.\scripts\test-billing.ps1

# Test Pharmacy Service
.\scripts\test-pharmacy.ps1
```

#### Using Bash Scripts (Linux/Mac)

```bash
# Make scripts executable
chmod +x scripts/*.sh

# Test Billing Service
./scripts/test-billing.sh

# Test Pharmacy Service
./scripts/test-pharmacy.sh
```

### 5️⃣ Example Usage Flow

#### Scenario: Create a patient bill with prescription

1. **Add Medicine** (Pharmacy Service)

   ```graphql
   mutation {
     addMedicine(
       input: {
         name: "Paracetamol 500mg"
         category: "PAINKILLER"
         price: 5000
         stock: 500
         unit: "tablet"
       }
     ) {
       id
       name
     }
   }
   ```

2. **Create Prescription**

   ```graphql
   mutation {
     createPrescription(
       input: {
         visitId: "V001"
         patientId: "P001"
         doctorId: "D001"
         medicines: [
           { medicineId: "MEDICINE_ID", quantity: 10, dosage: "3x1 sehari" }
         ]
       }
     ) {
       id
       totalCost
     }
   }
   ```

3. **Create Bill** (Billing Service)

   ```graphql
   mutation {
     createBill(
       input: {
         visitId: "V001"
         patientId: "P001"
         items: [
           { description: "Konsultasi Dokter", cost: 200000, quantity: 1 }
           { description: "Obat", cost: 50000, quantity: 1 }
         ]
       }
     ) {
       id
       totalCost
       paymentStatus
     }
   }
   ```

4. **Get Bill** (For HIS Integration)
   ```graphql
   query {
     getBillByVisit(visitId: "V001") {
       totalCost
       paymentStatus
     }
   }
   ```

### 6️⃣ Troubleshooting

**Problem**: Cannot connect to MongoDB  
**Solution**:

```bash
# Check if MongoDB is running
mongosh
# Or start MongoDB
net start MongoDB  # Windows
```

**Problem**: Port already in use  
**Solution**: Change PORT in .env file

```env
PORT=4003  # Change to available port
```

**Problem**: Module not found  
**Solution**: Reinstall dependencies

```bash
npm run install-all
```

### 7️⃣ Next Steps

- ✅ Review GraphQL schemas in `src/schema/typeDefs.js`
- ✅ Check example queries in `examples/` folder
- ✅ Test integration with HIS system
- ✅ Configure production environment variables
- ✅ Set up monitoring and logging

### 8️⃣ Useful Commands

```bash
# Development
npm run dev              # Run both services
npm run billing          # Run billing service only
npm run pharmacy         # Run pharmacy service only

# Docker
npm run docker-up        # Start all services
npm run docker-down      # Stop all services
docker logs billing-service -f    # View logs

# Database
mongosh                  # Connect to MongoDB
use billing_db          # Switch to billing database
db.bills.find()         # Query bills
```

### 📚 Additional Resources

- GraphQL Playground: http://localhost:4001/graphql
- Example Queries: `/examples` folder
- API Documentation: See README.md
- Integration Guide: `/examples/integration-examples.graphql`

---

**Need Help?** Check the full README.md or examples folder for more detailed documentation.
