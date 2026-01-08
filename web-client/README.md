# 🌐 Web Client - Quick Start

## Hospital Billing & Pharmacy Web Application

Website frontend yang terintegrasi langsung dengan Billing dan Pharmacy Services.

## 🚀 Cara Menjalankan

### 1. Install Dependencies

```bash
cd web-client
npm install
```

### 2. Pastikan Services Berjalan

Sebelum menjalankan web client, pastikan kedua services sudah berjalan:

```bash
# Di terminal lain, jalankan services
cd ..
npm run dev
```

### 3. Jalankan Web Client

```bash
npm start
```

Web client akan berjalan di: **http://localhost:3000**

### Atau Jalankan Semua Sekaligus

Dari root directory:

```bash
npm run dev-all
```

## ✨ Fitur Website

### 📊 Dashboard

- Overview statistik sistem
- Total bills, pending payments
- Total medicines dan prescriptions
- Recent activity

### 💰 Billing Management

- Lihat semua tagihan
- Buat tagihan baru
- Cari tagihan berdasarkan Visit ID
- Update status pembayaran
- Detail tagihan lengkap

### 💊 Pharmacy (Medicine Inventory)

- Lihat katalog obat
- Tambah obat baru
- Search medicines
- Info stok dan harga
- Warning untuk stok rendah

### 📝 Prescriptions

- Buat resep baru
- Lihat semua resep
- Filter berdasarkan status (Pending/Diserahkan)
- Dispense prescription (serahkan obat)
- Otomatis kurangi stok

## 🔌 Konfigurasi API

File: `app.js` (line 1-2)

```javascript
const BILLING_API = "http://localhost:4001/graphql";
const PHARMACY_API = "http://localhost:4002/graphql";
```

Ubah jika services berjalan di port lain.

## 🎨 Teknologi

- **Frontend**: HTML5, JavaScript (Vanilla)
- **Styling**: TailwindCSS
- **Icons**: Font Awesome
- **Backend**: Node.js + Express (static server)
- **API Communication**: GraphQL

## 📱 Screenshots & Usage

### Dashboard

Tampilan overview dengan 4 stat cards dan recent activity.

### Create Bill

1. Klik "Create New Bill"
2. Isi Visit ID dan Patient ID
3. Tambah items (deskripsi, harga, quantity)
4. Klik "Create Bill"

### Add Medicine

1. Klik "Add Medicine"
2. Isi detail obat (nama, kategori, harga, stok)
3. Klik "Add Medicine"

### Create Prescription

1. Klik "Create Prescription"
2. Isi Visit ID, Patient ID, Doctor ID
3. Pilih medicine dari dropdown
4. Isi quantity dan dosage
5. Tambah obat lain jika perlu
6. Klik "Create Prescription"

## 🔧 Development

### Structure

```
web-client/
├── index.html      # Main HTML file
├── app.js          # JavaScript logic
├── server.js       # Express server
└── package.json    # Dependencies
```

### Customize

- **Colors**: Edit TailwindCSS classes in `index.html`
- **API Endpoints**: Edit constants in `app.js`
- **Features**: Add functions in `app.js`

## 🐛 Troubleshooting

**Problem**: API connection error  
**Solution**: Pastikan billing & pharmacy services berjalan di port 4001 & 4002

**Problem**: CORS error  
**Solution**: Services sudah include CORS middleware, pastikan services di-restart

**Problem**: Port 3000 sudah dipakai  
**Solution**: Set environment variable

```bash
PORT=3001 npm start
```

## 📦 Dependencies

```json
{
  "express": "^4.18.2",
  "cors": "^2.8.5"
}
```

## 🌟 Tips

- Gunakan browser modern (Chrome, Firefox, Edge)
- Buka Developer Tools (F12) untuk debug
- Check Console untuk error messages
- Network tab untuk monitor GraphQL requests

---

**Happy Coding!** 🚀
