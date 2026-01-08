#!/bin/bash

# Test Pharmacy Service GraphQL Queries

echo "======================================"
echo "Testing Pharmacy Service"
echo "======================================"
echo ""

# 1. Add Medicine
echo "1. Adding a new medicine..."
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { addMedicine(input: { name: \"Paracetamol 500mg\", genericName: \"Acetaminophen\", category: \"PAINKILLER\", price: 5000, stock: 500, unit: \"tablet\", manufacturer: \"PT Kimia Farma\" }) { id name price stock } }"
  }' | jq .
echo ""

# 2. Get All Medicines
echo "2. Getting all medicines..."
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { getMedicines { id name price stock unit } }"
  }' | jq .
echo ""

# 3. Search Medicines
echo "3. Searching medicines..."
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { searchMedicines(query: \"para\") { id name price stock } }"
  }' | jq .
echo ""

# 4. Get Low Stock Medicines
echo "4. Getting low stock medicines..."
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "query { getLowStockMedicines(threshold: 100) { id name stock unit } }"
  }' | jq .
echo ""

echo "======================================"
echo "Pharmacy Service tests completed!"
echo "======================================"
