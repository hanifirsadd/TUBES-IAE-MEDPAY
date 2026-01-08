# Test Pharmacy Service GraphQL Queries (PowerShell)

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Testing Pharmacy Service" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# 1. Add Medicine
Write-Host "1. Adding a new medicine..." -ForegroundColor Yellow
$addMedicineQuery = @{
    query = 'mutation { addMedicine(input: { name: "Paracetamol 500mg", genericName: "Acetaminophen", category: "PAINKILLER", price: 5000, stock: 500, unit: "tablet", manufacturer: "PT Kimia Farma" }) { id name price stock } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4002/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $addMedicineQuery | ConvertTo-Json -Depth 10
Write-Host ""

# 2. Get All Medicines
Write-Host "2. Getting all medicines..." -ForegroundColor Yellow
$getMedicinesQuery = @{
    query = 'query { getMedicines { id name price stock unit } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4002/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $getMedicinesQuery | ConvertTo-Json -Depth 10
Write-Host ""

# 3. Search Medicines
Write-Host "3. Searching medicines..." -ForegroundColor Yellow
$searchQuery = @{
    query = 'query { searchMedicines(query: "para") { id name price stock } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4002/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $searchQuery | ConvertTo-Json -Depth 10
Write-Host ""

# 4. Get Low Stock Medicines
Write-Host "4. Getting low stock medicines..." -ForegroundColor Yellow
$lowStockQuery = @{
    query = 'query { getLowStockMedicines(threshold: 100) { id name stock unit } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4002/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $lowStockQuery | ConvertTo-Json -Depth 10
Write-Host ""

Write-Host "======================================" -ForegroundColor Green
Write-Host "Pharmacy Service tests completed!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
