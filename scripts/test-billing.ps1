# Test Billing Service GraphQL Queries (PowerShell)

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "Testing Billing Service" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# 1. Create Bill
Write-Host "1. Creating a new bill..." -ForegroundColor Yellow
$createBillQuery = @{
    query = 'mutation { createBill(input: { visitId: "V001", patientId: "P001", items: [{ description: "Konsultasi Dokter", cost: 200000, quantity: 1 }, { description: "Obat", cost: 50000, quantity: 1 }] }) { id visitId totalCost paymentStatus } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4001/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $createBillQuery | ConvertTo-Json -Depth 10
Write-Host ""

# 2. Get Bill by Visit
Write-Host "2. Getting bill by visit ID..." -ForegroundColor Yellow
$getBillQuery = @{
    query = 'query { getBillByVisit(visitId: "V001") { id visitId totalCost paymentStatus items { description cost } } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4001/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $getBillQuery | ConvertTo-Json -Depth 10
Write-Host ""

# 3. Get All Bills
Write-Host "3. Getting all bills..." -ForegroundColor Yellow
$getAllBillsQuery = @{
    query = 'query { getAllBills { id visitId patientId totalCost paymentStatus } }'
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4001/graphql" `
    -Method Post `
    -ContentType "application/json" `
    -Body $getAllBillsQuery | ConvertTo-Json -Depth 10
Write-Host ""

Write-Host "======================================" -ForegroundColor Green
Write-Host "Billing Service tests completed!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
