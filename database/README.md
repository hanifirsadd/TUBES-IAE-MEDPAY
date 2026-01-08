# 🗄️ Database Seeder

Scripts untuk mengisi database dengan sample data untuk testing dan demo.

## 📦 Sample Data

### Billing Service

- **8 Bills** dengan berbagai status payment
- **5 Patients** (P001 - P005)
- **8 Visits** (V001 - V008)
- Mix antara PAID dan PENDING status
- Total revenue tracking

### Pharmacy Service

- **15 Medicines** dari berbagai kategori:
  - Painkillers (Paracetamol, Ibuprofen)
  - Antibiotics (Amoxicillin, Ciprofloxacin)
  - Vitamins & Supplements
  - Other medicines
- **6 Prescriptions** dengan status PENDING dan DISPENSED

## 🚀 Cara Menggunakan

### Option 1: Run Individual Seeders

#### Seed Billing Database

```bash
cd billing-service
node seed.js
```

#### Seed Pharmacy Database

```bash
cd pharmacy-service
node seed.js
```

### Option 2: Run Both at Once

```bash
# From root directory
npm run seed
```

## ⚠️ Important Notes

1. **Database akan di-clear** - Semua data existing akan dihapus
2. **Pastikan services tidak running** - Stop services dulu sebelum seed
3. **MongoDB harus running** - Pastikan MongoDB sudah jalan
4. **Environment variables** - Pastikan .env sudah di-setup

## 📊 Sample Data Details

### Bills Sample

```
V001 - P001 - Rp 275,000 (PAID)
V002 - P002 - Rp 620,000 (PENDING)
V003 - P003 - Rp 595,000 (PAID)
V004 - P001 - Rp 435,000 (PENDING)
V005 - P004 - Rp 325,000 (PAID)
V006 - P005 - Rp 370,000 (PENDING)
V007 - P002 - Rp 580,000 (PAID)
V008 - P003 - Rp 255,000 (PENDING)
```

### Medicines Sample

```
Paracetamol 500mg    - Rp 5,000   (Stock: 500)
Amoxicillin 500mg    - Rp 8,000   (Stock: 300)
Vitamin C 1000mg     - Rp 3,500   (Stock: 800)
Omeprazole 20mg      - Rp 12,000  (Stock: 200)
Cetirizine 10mg      - Rp 6,000   (Stock: 400)
Ibuprofen 400mg      - Rp 7,000   (Stock: 350)
... and 9 more medicines
```

### Prescriptions Sample

```
V001 - P001 - Paracetamol + Vitamin C (DISPENSED)
V002 - P002 - Amoxicillin (PENDING)
V003 - P003 - Ibuprofen (DISPENSED)
V004 - P001 - Cetirizine (PENDING)
V005 - P004 - Paracetamol + Vitamin C (DISPENSED)
V006 - P005 - Omeprazole (PENDING)
```

## 🎯 After Seeding

### Check Results

#### Via MongoDB Shell

```bash
mongosh

use billing_db
db.bills.find()
db.bills.countDocuments()

use pharmacy_db
db.medicines.find()
db.prescriptions.find()
```

#### Via Web Interface

1. Start services: `npm run dev`
2. Start web client: `cd web-client && npm start`
3. Open: http://localhost:3000
4. Check Dashboard for statistics

#### Via GraphQL Playground

```
Billing: http://localhost:4001/graphql
Pharmacy: http://localhost:4002/graphql
```

## 🔄 Re-seeding

Untuk reset dan re-seed database:

```bash
# Stop services
# Run seeders
cd billing-service && node seed.js
cd ../pharmacy-service && node seed.js
# Start services
cd .. && npm run dev
```

## 📝 Output Examples

### Billing Seeder Output

```
✅ Connected to Billing Database
🗑️  Clearing existing bills...
📝 Creating sample bills...
✅ Successfully created 8 bills

📊 Database Statistics:
   Total Bills: 8
   Paid: 4
   Pending: 4
   Total Revenue: Rp 1,975,000

✨ Billing database seeded successfully!
🔌 Database connection closed
```

### Pharmacy Seeder Output

```
✅ Connected to Pharmacy Database
🗑️  Clearing existing data...
💊 Creating sample medicines...
✅ Successfully created 15 medicines
📝 Creating sample prescriptions...
✅ Successfully created 6 prescriptions

📊 Database Statistics:
   Total Medicines: 15
   Low Stock (<100): 2
   Total Prescriptions: 6
   Pending: 3
   Dispensed: 3

✨ Pharmacy database seeded successfully!
🔌 Database connection closed
```

## 🛠️ Troubleshooting

**Problem**: Connection refused  
**Solution**: Start MongoDB first

```bash
docker run -d -p 27017:27017 --name mongodb-billing-pharmacy mongo:7.0
```

**Problem**: MODULE_NOT_FOUND  
**Solution**: Install dependencies

```bash
cd billing-service && npm install
cd ../pharmacy-service && npm install
```

**Problem**: Database not cleared  
**Solution**: Manually drop collections

```bash
mongosh
use billing_db
db.bills.drop()
use pharmacy_db
db.medicines.drop()
db.prescriptions.drop()
```

## 🎨 Customizing Data

Edit the seeder files to add your own data:

- `billing-service/seed.js` - Line 29 (`sampleBills`)
- `pharmacy-service/seed.js` - Line 60 (`sampleMedicines`)

---

**Happy Seeding! 🌱**
