#!/bin/bash

# Test Billing Service GraphQL Queries

echo "======================================"
echo "Testing Billing Service"
echo "======================================"
echo ""

# 1. Create Bill
echo "1. Creating a new bill..."
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { createBill(input: { visitId: \"V001\", patientId: \"P001\", items: [{ description: \"Konsultasi Dokter\", cost: 200000, quantity: 1 }, { description: \"Obat\", cost: 50000, quantity: 1 }] }) { id visitId totalCost paymentStatus } }"
  }' | jq .
echo ""

# 2. Get Bill by Visit
echo "2. Getting bill by visit ID..."
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { getBillByVisit(visitId: \"V001\") { id visitId totalCost paymentStatus items { description cost } } }"
  }' | jq .
echo ""

# 3. Get All Bills
echo "3. Getting all bills..."
curl -X POST http://localhost:4001/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { getAllBills { id visitId patientId totalCost paymentStatus } }"
  }' | jq .
echo ""

echo "======================================"
echo "Billing Service tests completed!"
echo "======================================"
