# GraphQL API Examples

Kumpulan contoh query dan mutation untuk semua microservices Sistem B: Hospital Billing & Pharmacy Management.

## 📂 File-File Contoh

### 1. **login-queries.graphql**

- **Service**: Login Service
- **Port**: 4003
- **URL**: `http://localhost:4003/graphql`
- **Fungsi**: Autentikasi, manajemen admin, JWT tokens
- **Contoh**: Login, register, change password

### 2. **billing-queries.graphql**

- **Service**: Billing Service
- **Port**: 4001
- **URL**: `http://localhost:4001/graphql`
- **Fungsi**: Manajemen tagihan pasien
- **Contoh**: Create bill, update payment, get bills
- **Integrasi**: Terhubung dengan HIS (Sistem A) untuk validasi visit

### 3. **pharmacy-queries.graphql**

- **Service**: Pharmacy Service
- **Port**: 4002
- **URL**: `http://localhost:4002/graphql`
- **Fungsi**: Manajemen obat (medicines)
- **Contoh**: Add medicine, update stock, search medicines

### 4. **prescription-queries.graphql** ✨ (Service Terpisah)

- **Service**: Prescription Service
- **Port**: 4004
- **URL**: `http://localhost:4004/graphql`
- **Fungsi**: Manajemen resep dokter (prescriptions)
- **Contoh**: Create prescription, dispense, cancel
- **Integrasi**: Terhubung dengan Pharmacy Service untuk validasi obat & update stok

### 5. **integration-examples.graphql**

- **Fungsi**: Contoh integrasi antar service
- **Mencakup**: Skenario lengkap dari registrasi pasien hingga pembayaran
- **Integrasi**: HIS → Billing → Prescription → Pharmacy

## 🚀 Cara Menggunakan

### Menggunakan GraphQL Playground / Apollo Studio

1. **Buka GraphQL Playground** di browser:

   ```
   Login:        http://localhost:4003/graphql
   Billing:      http://localhost:4001/graphql
   Pharmacy:     http://localhost:4002/graphql
   Prescription: http://localhost:4004/graphql
   ```

2. **Copy-paste query** dari file `.graphql` ke playground

3. **Ganti placeholder**:

   - `MEDICINE_ID` → ID obat sebenarnya
   - `PRESCRIPTION_ID` → ID resep sebenarnya
   - `BILL_ID` → ID tagihan sebenarnya
   - `ADMIN_ID` → ID admin sebenarnya

4. **Untuk query yang memerlukan authentication**, tambahkan header:
   ```json
   {
     "Authorization": "Bearer YOUR_JWT_TOKEN"
   }
   ```

### Menggunakan cURL

```bash
# Login
curl -X POST http://localhost:4003/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"mutation { login(input: {username: \"admin\", password: \"admin123\"}) { success token } }"}'

# Get Medicines
curl -X POST http://localhost:4002/graphql \
  -H "Content-Type: application/json" \
  -d '{"query":"query { getMedicines { id name price stock } }"}'
```

## 🔗 Integrasi Antar Service

### Prescription Service → Pharmacy Service

Saat membuat atau mendispense resep:

```
Prescription Service (4004) → Pharmacy Service (4002)
- Validasi medicineId
- Cek stok obat
- Ambil harga obat
- Update stok (saat dispense)
```

### Billing Service → HIS (Sistem A)

Saat membuat tagihan:

```
Billing Service (4001) → HIS Service (4000)
- Validasi visitId dan patientId
- Pastikan visit exists di HIS
```

## 📊 Arsitektur Microservices

```
┌─────────────────────────────────────────┐
│         MongoDB (Port 27017)            │
│  • auth_db         (Login)              │
│  • billing_db      (Billing)            │
│  • pharmacy_db     (Pharmacy - Obat)    │
│  • prescription_db (Prescription)       │
└─────────────────────────────────────────┘
           ↑
    ┌──────┼──────┬──────┬──────┐
    │      │      │      │      │
┌───┴───┐ │  ┌───┴───┐ │  ┌───┴──────┐
│Login  │ │  │Billing│ │  │Pharmacy  │
│4003   │ │  │4001   │ │  │4002      │
└───────┘ │  └───────┘ │  └──────────┘
          │            │
     ┌────┴────────┐   │
     │Prescription │───┘
     │4004         │
     └─────────────┘
```

## 🔐 Autentikasi

### Mendapatkan Token

```graphql
mutation {
  login(input: { username: "admin", password: "admin123" }) {
    success
    token
  }
}
```

### Menggunakan Token

Tambahkan di HTTP Header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Kredensial Default

| Role           | Username     | Password      |
| -------------- | ------------ | ------------- |
| Super Admin    | `superadmin` | `admin123`    |
| Admin          | `admin`      | `admin123`    |
| Billing Staff  | `billing`    | `billing123`  |
| Pharmacy Staff | `pharmacy`   | `pharmacy123` |

## 💡 Tips

1. **Selalu cek ID yang valid** sebelum menjalankan query
2. **Gunakan GraphQL Playground** untuk auto-completion
3. **Untuk production**, ganti semua password default
4. **Token JWT berlaku 24 jam** - login ulang jika expired
5. **Prescription Service** otomatis validasi ke Pharmacy Service

## 📝 Contoh Alur Lengkap

1. **Login** (Login Service - 4003)
2. **Cek obat tersedia** (Pharmacy Service - 4002)
3. **Buat resep** (Prescription Service - 4004)
4. **Buat tagihan** (Billing Service - 4001)
5. **Serahkan obat** (Prescription Service - 4004)
6. **Update pembayaran** (Billing Service - 4001)

Lihat `integration-examples.graphql` untuk contoh lengkap!

## 🐛 Troubleshooting

### Error: "Medicine not found"

- Pastikan `medicineId` valid
- Cek dengan query `getMedicines` di Pharmacy Service

### Error: "Unauthorized"

- Login terlebih dahulu untuk mendapatkan token
- Pastikan token belum expired (24 jam)

### Error: "Insufficient stock"

- Cek stok obat dengan `getMedicine`
- Update stok dengan `updateMedicineStock`

### Error: "Visit not found"

- Pastikan HIS System (Sistem A) running di port 4000
- Pastikan visitId valid di HIS
