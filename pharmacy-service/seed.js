const mongoose = require('mongoose');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL || 'mongodb://admin:admin123@localhost:27018/pharmacy_db?authSource=admin');
        console.log('✅ Connected to Pharmacy Database');
    } catch (error) {
        console.error('❌ Connection Error:', error.message);
        process.exit(1);
    }
};

// Medicine Model
const medicineSchema = new mongoose.Schema({
    name: { type: String, required: true },
    genericName: String,
    category: {
        type: String,
        enum: ['ANTIBIOTIC', 'PAINKILLER', 'VITAMIN', 'SUPPLEMENT', 'OTHER'],
        default: 'OTHER'
    },
    price: { type: Number, required: true },
    stock: { type: Number, required: true, default: 0 },
    unit: { type: String, required: true },
    description: String,
    manufacturer: String,
    expiryDate: Date,
    isActive: { type: Boolean, default: true },
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const Medicine = mongoose.model('Medicine', medicineSchema);

// Prescription Model
const prescriptionItemSchema = new mongoose.Schema({
    medicineId: { type: mongoose.Schema.Types.ObjectId, ref: 'Medicine', required: true },
    medicineName: { type: String, required: true },
    quantity: { type: Number, required: true },
    dosage: { type: String, required: true },
    price: { type: Number, required: true }
});

const prescriptionSchema = new mongoose.Schema({
    visitId: { type: String, required: true },
    patientId: { type: String, required: true },
    doctorId: { type: String, required: true },
    medicines: [prescriptionItemSchema],
    totalCost: { type: Number, default: 0 },
    status: {
        type: String,
        enum: ['PENDING', 'DISERAHKAN', 'CANCELLED'],
        default: 'PENDING'
    },
    notes: String,
    dispensedAt: Date,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

prescriptionSchema.pre('save', function(next) {
    if (this.medicines && this.medicines.length > 0) {
        this.totalCost = this.medicines.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    }
    next();
});

const Prescription = mongoose.model('Prescription', prescriptionSchema);

// Sample Medicines Data
const sampleMedicines = [
    {
        name: 'Paracetamol 500mg',
        genericName: 'Acetaminophen',
        category: 'PAINKILLER',
        price: 5000,
        stock: 500,
        unit: 'tablet',
        description: 'Obat pereda nyeri dan penurun demam',
        manufacturer: 'PT Kimia Farma'
    },
    {
        name: 'Amoxicillin 500mg',
        genericName: 'Amoxicillin',
        category: 'ANTIBIOTIC',
        price: 8000,
        stock: 300,
        unit: 'capsule',
        description: 'Antibiotik untuk infeksi bakteri',
        manufacturer: 'PT Sanbe Farma'
    },
    {
        name: 'Vitamin C 1000mg',
        genericName: 'Ascorbic Acid',
        category: 'VITAMIN',
        price: 3500,
        stock: 800,
        unit: 'tablet',
        description: 'Suplemen vitamin C untuk daya tahan tubuh',
        manufacturer: 'PT Kalbe Farma'
    },
    {
        name: 'Omeprazole 20mg',
        genericName: 'Omeprazole',
        category: 'OTHER',
        price: 12000,
        stock: 200,
        unit: 'capsule',
        description: 'Obat untuk masalah lambung dan asam lambung',
        manufacturer: 'PT Dexa Medica'
    },
    {
        name: 'Cetirizine 10mg',
        genericName: 'Cetirizine HCl',
        category: 'OTHER',
        price: 6000,
        stock: 400,
        unit: 'tablet',
        description: 'Obat anti-alergi',
        manufacturer: 'PT Tempo Scan Pacific'
    },
    {
        name: 'Ibuprofen 400mg',
        genericName: 'Ibuprofen',
        category: 'PAINKILLER',
        price: 7000,
        stock: 350,
        unit: 'tablet',
        description: 'Pereda nyeri dan anti-inflamasi',
        manufacturer: 'PT Kimia Farma'
    },
    {
        name: 'Multivitamin',
        genericName: 'Multivitamin Complex',
        category: 'VITAMIN',
        price: 15000,
        stock: 250,
        unit: 'tablet',
        description: 'Vitamin dan mineral lengkap',
        manufacturer: 'PT Kalbe Farma'
    },
    {
        name: 'Ciprofloxacin 500mg',
        genericName: 'Ciprofloxacin',
        category: 'ANTIBIOTIC',
        price: 10000,
        stock: 150,
        unit: 'tablet',
        description: 'Antibiotik spektrum luas',
        manufacturer: 'PT Sanbe Farma'
    },
    {
        name: 'Dextromethorphan Syrup',
        genericName: 'Dextromethorphan',
        category: 'OTHER',
        price: 25000,
        stock: 100,
        unit: 'bottle',
        description: 'Obat batuk',
        manufacturer: 'PT Tempo Scan Pacific'
    },
    {
        name: 'Metformin 500mg',
        genericName: 'Metformin HCl',
        category: 'OTHER',
        price: 9000,
        stock: 180,
        unit: 'tablet',
        description: 'Obat diabetes',
        manufacturer: 'PT Dexa Medica'
    },
    {
        name: 'Antasida Tablet',
        genericName: 'Antacid',
        category: 'OTHER',
        price: 4000,
        stock: 600,
        unit: 'tablet',
        description: 'Obat maag',
        manufacturer: 'PT Kalbe Farma'
    },
    {
        name: 'Salbutamol Inhaler',
        genericName: 'Salbutamol',
        category: 'OTHER',
        price: 45000,
        stock: 50,
        unit: 'inhaler',
        description: 'Obat asma',
        manufacturer: 'PT Glaxo'
    },
    {
        name: 'Zinc 20mg',
        genericName: 'Zinc Sulfate',
        category: 'SUPPLEMENT',
        price: 5500,
        stock: 300,
        unit: 'tablet',
        description: 'Suplemen zinc',
        manufacturer: 'PT Kalbe Farma'
    },
    {
        name: 'Loperamide 2mg',
        genericName: 'Loperamide',
        category: 'OTHER',
        price: 3000,
        stock: 400,
        unit: 'capsule',
        description: 'Obat diare',
        manufacturer: 'PT Kimia Farma'
    },
    {
        name: 'Betadine Solution',
        genericName: 'Povidone Iodine',
        category: 'OTHER',
        price: 18000,
        stock: 120,
        unit: 'bottle',
        description: 'Antiseptik luka',
        manufacturer: 'PT Mahakam Beta Farma'
    }
];

// Sample Prescriptions Data (will be created after medicines)
const createSamplePrescriptions = async (medicines) => {
    const paracetamol = medicines.find(m => m.name.includes('Paracetamol'));
    const amoxicillin = medicines.find(m => m.name.includes('Amoxicillin'));
    const vitaminC = medicines.find(m => m.name.includes('Vitamin C'));
    const ibuprofen = medicines.find(m => m.name.includes('Ibuprofen'));
    const omeprazole = medicines.find(m => m.name.includes('Omeprazole'));
    const cetirizine = medicines.find(m => m.name.includes('Cetirizine'));

    return [
        {
            visitId: 'V001',
            patientId: 'P001',
            doctorId: 'D001',
            medicines: [
                {
                    medicineId: paracetamol._id,
                    medicineName: paracetamol.name,
                    quantity: 10,
                    dosage: '3x1 sehari setelah makan',
                    price: paracetamol.price
                },
                {
                    medicineId: vitaminC._id,
                    medicineName: vitaminC.name,
                    quantity: 15,
                    dosage: '1x1 sehari',
                    price: vitaminC.price
                }
            ],
            status: 'DISERAHKAN',
            dispensedAt: new Date('2026-01-07'),
            notes: 'Konsumsi sampai habis'
        },
        {
            visitId: 'V002',
            patientId: 'P002',
            doctorId: 'D002',
            medicines: [
                {
                    medicineId: amoxicillin._id,
                    medicineName: amoxicillin.name,
                    quantity: 15,
                    dosage: '3x1 sehari setelah makan',
                    price: amoxicillin.price
                }
            ],
            status: 'PENDING',
            notes: 'Habiskan antibiotik sesuai anjuran'
        },
        {
            visitId: 'V003',
            patientId: 'P003',
            doctorId: 'D003',
            medicines: [
                {
                    medicineId: ibuprofen._id,
                    medicineName: ibuprofen.name,
                    quantity: 10,
                    dosage: '3x1 bila perlu',
                    price: ibuprofen.price
                }
            ],
            status: 'DISERAHKAN',
            dispensedAt: new Date('2026-01-06')
        },
        {
            visitId: 'V004',
            patientId: 'P001',
            doctorId: 'D004',
            medicines: [
                {
                    medicineId: cetirizine._id,
                    medicineName: cetirizine.name,
                    quantity: 7,
                    dosage: '1x1 sehari malam sebelum tidur',
                    price: cetirizine.price
                }
            ],
            status: 'PENDING',
            notes: 'Untuk alergi'
        },
        {
            visitId: 'V005',
            patientId: 'P004',
            doctorId: 'D005',
            medicines: [
                {
                    medicineId: paracetamol._id,
                    medicineName: paracetamol.name,
                    quantity: 6,
                    dosage: '3x1 bila demam',
                    price: paracetamol.price
                },
                {
                    medicineId: vitaminC._id,
                    medicineName: vitaminC.name,
                    quantity: 10,
                    dosage: '1x1 sehari',
                    price: vitaminC.price
                }
            ],
            status: 'DISERAHKAN',
            dispensedAt: new Date('2026-01-08')
        },
        {
            visitId: 'V006',
            patientId: 'P005',
            doctorId: 'D006',
            medicines: [
                {
                    medicineId: omeprazole._id,
                    medicineName: omeprazole.name,
                    quantity: 14,
                    dosage: '2x1 sebelum makan',
                    price: omeprazole.price
                }
            ],
            status: 'PENDING'
        }
    ];
};

// Seed Database
async function seedPharmacyDB() {
    try {
        await connectDB();
        
        console.log('🗑️  Menghapus data yang ada...');
        try {
            await Medicine.deleteMany({});
            await Prescription.deleteMany({});
            console.log('✅ Data lama berhasil dihapus');
        } catch (deleteError) {
            console.log('⚠️  Tidak dapat menghapus data lama, melanjutkan...');
        }
        
        console.log('💊 Membuat data obat contoh...');
        const createdMedicines = await Medicine.insertMany(sampleMedicines);
        console.log(`✅ Berhasil membuat ${createdMedicines.length} obat`);
        
        console.log('📝 Membuat data resep contoh...');
        const samplePrescriptions = await createSamplePrescriptions(createdMedicines);
        const createdPrescriptions = await Prescription.insertMany(samplePrescriptions);
        console.log(`✅ Berhasil membuat ${createdPrescriptions.length} resep`);
        
        // Statistics
        const totalMedicines = await Medicine.countDocuments();
        const lowStock = await Medicine.countDocuments({ stock: { $lt: 100 } });
        const totalPrescriptions = await Prescription.countDocuments();
        const pendingPrescriptions = await Prescription.countDocuments({ status: 'PENDING' });
        const dispensedPrescriptions = await Prescription.countDocuments({ status: 'DISERAHKAN' });
        
        console.log('\n📊 Statistik Database:');
        console.log(`   Total Obat: ${totalMedicines}`);
        console.log(`   Stok Rendah (<100): ${lowStock}`);
        console.log(`   Total Resep: ${totalPrescriptions}`);
        console.log(`   Tertunda: ${pendingPrescriptions}`);
        console.log(`   Selesai: ${dispensedPrescriptions}`);
        
        console.log('\n✨ Database farmasi berhasil di-seed!');
        
    } catch (error) {
        console.error('❌ Error Seeding:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Koneksi database ditutup');
    }
}

// Run seeder
seedPharmacyDB();
