const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL || 'mongodb://admin:admin123@localhost:27018/billing_db?authSource=admin');
        console.log('✅ Connected to Billing Database');
    } catch (error) {
        console.error('❌ Connection Error:', error.message);
        process.exit(1);
    }
};

// Bill Model
const billItemSchema = new mongoose.Schema({
    description: String,
    cost: Number,
    quantity: { type: Number, default: 1 }
});

const billSchema = new mongoose.Schema({
    visitId: { type: String, required: true, unique: true },
    patientId: { type: String, required: true },
    items: [billItemSchema],
    totalCost: { type: Number, default: 0 },
    paymentStatus: { 
        type: String, 
        enum: ['PENDING', 'PAID', 'CANCELLED'],
        default: 'PENDING'
    },
    paymentDate: Date,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

billSchema.pre('save', function(next) {
    if (this.items && this.items.length > 0) {
        this.totalCost = this.items.reduce((total, item) => {
            return total + (item.cost * item.quantity);
        }, 0);
    }
    next();
});

const Bill = mongoose.model('Bill', billSchema);

// Sample Bills Data
const sampleBills = [
    {
        visitId: 'V001',
        patientId: 'P001',
        items: [
            { description: 'Konsultasi Dokter Umum', cost: 150000, quantity: 1 },
            { description: 'Pemeriksaan Tekanan Darah', cost: 50000, quantity: 1 },
            { description: 'Obat-obatan', cost: 75000, quantity: 1 }
        ],
        paymentStatus: 'PAID',
        paymentDate: new Date('2026-01-07')
    },
    {
        visitId: 'V002',
        patientId: 'P002',
        items: [
            { description: 'Konsultasi Dokter Spesialis', cost: 300000, quantity: 1 },
            { description: 'Pemeriksaan Lab Darah Lengkap', cost: 200000, quantity: 1 },
            { description: 'Obat Antibiotik', cost: 120000, quantity: 1 }
        ],
        paymentStatus: 'PENDING'
    },
    {
        visitId: 'V003',
        patientId: 'P003',
        items: [
            { description: 'Konsultasi Dokter Gigi', cost: 200000, quantity: 1 },
            { description: 'Scaling Gigi', cost: 350000, quantity: 1 },
            { description: 'Obat Kumur', cost: 45000, quantity: 1 }
        ],
        paymentStatus: 'PAID',
        paymentDate: new Date('2026-01-06')
    },
    {
        visitId: 'V004',
        patientId: 'P001',
        items: [
            { description: 'Konsultasi Dokter Mata', cost: 250000, quantity: 1 },
            { description: 'Pemeriksaan Mata', cost: 100000, quantity: 1 },
            { description: 'Obat Tetes Mata', cost: 85000, quantity: 1 }
        ],
        paymentStatus: 'PENDING'
    },
    {
        visitId: 'V005',
        patientId: 'P004',
        items: [
            { description: 'Konsultasi Dokter Anak', cost: 180000, quantity: 1 },
            { description: 'Pemeriksaan Fisik', cost: 80000, quantity: 1 },
            { description: 'Vitamin Anak', cost: 65000, quantity: 1 }
        ],
        paymentStatus: 'PAID',
        paymentDate: new Date('2026-01-08')
    },
    {
        visitId: 'V006',
        patientId: 'P005',
        items: [
            { description: 'Konsultasi Dokter Kulit', cost: 220000, quantity: 1 },
            { description: 'Perawatan Kulit', cost: 150000, quantity: 1 }
        ],
        paymentStatus: 'PENDING'
    },
    {
        visitId: 'V007',
        patientId: 'P002',
        items: [
            { description: 'Check-up Rutin', cost: 250000, quantity: 1 },
            { description: 'Tes Kolesterol', cost: 180000, quantity: 1 },
            { description: 'Tes Gula Darah', cost: 150000, quantity: 1 }
        ],
        paymentStatus: 'PAID',
        paymentDate: new Date('2026-01-05')
    },
    {
        visitId: 'V008',
        patientId: 'P003',
        items: [
            { description: 'Konsultasi Dokter THT', cost: 200000, quantity: 1 },
            { description: 'Obat Batuk', cost: 55000, quantity: 1 }
        ],
        paymentStatus: 'PENDING'
    }
];

// Seed Database
async function seedBillingDB() {
    try {
        await connectDB();
        
        console.log('🗑️  Menghapus tagihan yang ada...');
        try {
            await Bill.deleteMany({});
            console.log('✅ Tagihan lama berhasil dihapus');
        } catch (deleteError) {
            console.log('⚠️  Tidak dapat menghapus data lama (mungkin collection belum ada), melanjutkan...');
        }
        
        console.log('📝 Membuat data tagihan contoh...');
        const createdBills = await Bill.insertMany(sampleBills);
        
        console.log(`✅ Berhasil membuat ${createdBills.length} tagihan`);
        
        // Statistics
        const totalBills = await Bill.countDocuments();
        const paidBills = await Bill.countDocuments({ paymentStatus: 'PAID' });
        const pendingBills = await Bill.countDocuments({ paymentStatus: 'PENDING' });
        const totalRevenue = await Bill.aggregate([
            { $match: { paymentStatus: 'PAID' } },
            { $group: { _id: null, total: { $sum: '$totalCost' } } }
        ]);
        
        console.log('\n📊 Statistik Database:');
        console.log(`   Total Tagihan: ${totalBills}`);
        console.log(`   Lunas: ${paidBills}`);
        console.log(`   Tertunda: ${pendingBills}`);
        console.log(`   Total Pendapatan: Rp ${totalRevenue[0]?.total.toLocaleString('id-ID') || 0}`);
        
        console.log('\n✨ Database billing berhasil di-seed!');
        
    } catch (error) {
        console.error('❌ Error Seeding:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Koneksi database ditutup');
    }
}

// Run seeder
seedBillingDB();
