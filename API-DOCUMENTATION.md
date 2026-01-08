# API Documentation

## System B: Hospital Billing & Pharmacy System

## Table of Contents

- [Billing Service API](#billing-service-api)
- [Pharmacy Service API](#pharmacy-service-api)
- [Integration Scenarios](#integration-scenarios)

---

## Billing Service API

**Base URL**: `http://localhost:4001/graphql`

### Queries

#### 1. getBillByVisit (Main Integration Query)

Get bill information by visit ID. This is the primary query used by HIS.

```graphql
query {
  getBillByVisit(visitId: "V001") {
    id
    visitId
    patientId
    totalCost
    paymentStatus
    items {
      description
      cost
      quantity
    }
    paymentDate
    createdAt
  }
}
```

**Response**:

```json
{
  "data": {
    "getBillByVisit": {
      "id": "507f1f77bcf86cd799439011",
      "visitId": "V001",
      "patientId": "P001",
      "totalCost": 400000,
      "paymentStatus": "PENDING",
      "items": [
        {
          "description": "Konsultasi Dokter",
          "cost": 250000,
          "quantity": 1
        }
      ],
      "paymentDate": null,
      "createdAt": "2025-01-08T10:30:00.000Z"
    }
  }
}
```

#### 2. getBillsByPatient

Get all bills for a specific patient.

```graphql
query {
  getBillsByPatient(patientId: "P001") {
    id
    visitId
    totalCost
    paymentStatus
    createdAt
  }
}
```

#### 3. getAllBills

Get all bills in the system.

```graphql
query {
  getAllBills {
    id
    visitId
    patientId
    totalCost
    paymentStatus
    createdAt
  }
}
```

#### 4. getBillsByStatus

Filter bills by payment status.

```graphql
query {
  getBillsByStatus(paymentStatus: "PENDING") {
    id
    visitId
    totalCost
    paymentStatus
  }
}
```

**Payment Status Options**: `PENDING`, `PAID`, `CANCELLED`

### Mutations

#### 1. createBill

Create a new bill for a patient visit.

```graphql
mutation {
  createBill(
    input: {
      visitId: "V001"
      patientId: "P001"
      items: [
        {
          description: "Konsultasi Dokter Spesialis"
          cost: 250000
          quantity: 1
        }
        { description: "Pemeriksaan Lab", cost: 150000, quantity: 1 }
      ]
    }
  ) {
    id
    totalCost
    paymentStatus
  }
}
```

#### 2. updatePaymentStatus

Update the payment status of a bill.

```graphql
mutation {
  updatePaymentStatus(id: "507f1f77bcf86cd799439011", paymentStatus: "PAID") {
    id
    paymentStatus
    paymentDate
  }
}
```

#### 3. updateBill

Update bill items.

```graphql
mutation {
  updateBill(
    id: "507f1f77bcf86cd799439011"
    input: { items: [{ description: "New Item", cost: 100000, quantity: 1 }] }
  ) {
    id
    totalCost
  }
}
```

---

## Pharmacy Service API

**Base URL**: `http://localhost:4002/graphql`

### Medicine Queries

#### 1. getMedicines

Get all active medicines.

```graphql
query {
  getMedicines {
    id
    name
    genericName
    category
    price
    stock
    unit
  }
}
```

#### 2. getMedicine

Get a specific medicine by ID.

```graphql
query {
  getMedicine(id: "507f1f77bcf86cd799439011") {
    id
    name
    price
    stock
    description
  }
}
```

#### 3. searchMedicines

Search medicines by name or generic name.

```graphql
query {
  searchMedicines(query: "para") {
    id
    name
    genericName
    price
    stock
  }
}
```

#### 4. getMedicinesByCategory

Filter medicines by category.

```graphql
query {
  getMedicinesByCategory(category: "ANTIBIOTIC") {
    id
    name
    price
    stock
  }
}
```

**Categories**: `ANTIBIOTIC`, `PAINKILLER`, `VITAMIN`, `SUPPLEMENT`, `OTHER`

#### 5. getLowStockMedicines

Get medicines with low stock.

```graphql
query {
  getLowStockMedicines(threshold: 50) {
    id
    name
    stock
    unit
  }
}
```

### Prescription Queries

#### 1. getPrescriptionsByVisit

Get prescriptions for a specific visit.

```graphql
query {
  getPrescriptionsByVisit(visitId: "V001") {
    id
    medicines {
      medicineName
      quantity
      dosage
      price
    }
    totalCost
    status
  }
}
```

#### 2. getPrescriptionsByPatient

Get all prescriptions for a patient.

```graphql
query {
  getPrescriptionsByPatient(patientId: "P001") {
    id
    visitId
    totalCost
    status
    createdAt
  }
}
```

#### 3. getPrescriptionsByStatus

Filter prescriptions by status.

```graphql
query {
  getPrescriptionsByStatus(status: "PENDING") {
    id
    patientId
    totalCost
    status
  }
}
```

**Status Options**: `PENDING`, `DISPENSED`, `CANCELLED`

### Medicine Mutations

#### 1. addMedicine

Add a new medicine to the inventory.

```graphql
mutation {
  addMedicine(
    input: {
      name: "Paracetamol 500mg"
      genericName: "Acetaminophen"
      category: "PAINKILLER"
      price: 5000
      stock: 500
      unit: "tablet"
      description: "Pain reliever and fever reducer"
      manufacturer: "PT Kimia Farma"
    }
  ) {
    id
    name
    price
    stock
  }
}
```

#### 2. updateMedicine

Update medicine information.

```graphql
mutation {
  updateMedicine(
    id: "507f1f77bcf86cd799439011"
    input: { price: 6000, stock: 200 }
  ) {
    id
    name
    price
    stock
  }
}
```

#### 3. updateMedicineStock

Update medicine stock quantity.

```graphql
mutation {
  updateMedicineStock(
    id: "507f1f77bcf86cd799439011"
    quantity: 100 # Add 100 units (use negative to subtract)
  ) {
    id
    name
    stock
  }
}
```

### Prescription Mutations

#### 1. createPrescription

Create a new prescription.

```graphql
mutation {
  createPrescription(
    input: {
      visitId: "V001"
      patientId: "P001"
      doctorId: "D001"
      medicines: [
        {
          medicineId: "507f1f77bcf86cd799439011"
          quantity: 10
          dosage: "3x1 sehari setelah makan"
        }
      ]
      notes: "Konsumsi sampai habis"
    }
  ) {
    id
    totalCost
    status
  }
}
```

#### 2. dispensePrescription

Dispense a prescription (reduces medicine stock).

```graphql
mutation {
  dispensePrescription(id: "507f1f77bcf86cd799439011") {
    id
    status
    dispensedAt
  }
}
```

#### 3. cancelPrescription

Cancel a prescription.

```graphql
mutation {
  cancelPrescription(id: "507f1f77bcf86cd799439011") {
    id
    status
  }
}
```

---

## Integration Scenarios

### Scenario 1: Complete Patient Visit Flow

```graphql
# Step 1: Create prescription (Pharmacy)
mutation {
  createPrescription(
    input: {
      visitId: "V001"
      patientId: "P001"
      doctorId: "D001"
      medicines: [{ medicineId: "M001", quantity: 10, dosage: "3x1" }]
    }
  ) {
    id
    totalCost
  }
}

# Step 2: Create bill (Billing)
mutation {
  createBill(
    input: {
      visitId: "V001"
      patientId: "P001"
      items: [
        { description: "Konsultasi", cost: 200000, quantity: 1 }
        { description: "Obat", cost: 50000, quantity: 1 }
      ]
    }
  ) {
    id
    totalCost
  }
}

# Step 3: HIS queries bill status (Integration)
query {
  getBillByVisit(visitId: "V001") {
    totalCost
    paymentStatus
  }
}

# Step 4: Dispense medicines
mutation {
  dispensePrescription(id: "PRESCRIPTION_ID") {
    status
  }
}

# Step 5: Mark bill as paid
mutation {
  updatePaymentStatus(id: "BILL_ID", paymentStatus: "PAID") {
    paymentStatus
    paymentDate
  }
}
```

### Error Handling

All GraphQL operations return errors in this format:

```json
{
  "errors": [
    {
      "message": "Error description",
      "locations": [...],
      "path": [...]
    }
  ]
}
```

Common error scenarios:

- **Bill already exists**: Creating bill for existing visitId
- **Insufficient stock**: Dispensing prescription without enough medicine
- **Not found**: Querying non-existent ID
- **Invalid status**: Updating to invalid payment/prescription status

---

## Rate Limits & Performance

- No rate limiting in development mode
- Recommended: 100 requests per minute per client
- Database connection pool: 10 connections
- Query timeout: 30 seconds

## Authentication (Future Enhancement)

Currently no authentication is required. In production:

- Implement JWT tokens
- Role-based access control
- API key for service-to-service communication
