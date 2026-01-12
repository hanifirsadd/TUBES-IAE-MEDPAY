const mongoose = require('mongoose');

// MongoDB Connection
const DATABASE_URL = process.env.DATABASE_URL || 'mongodb://localhost:27017/prescription_db';

// Prescription Item Schema
const prescriptionItemSchema = new mongoose.Schema({
  medicineId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true
  },
  medicineName: {
    type: String,
    required: true
  },
  quantity: {
    type: Number,
    required: true,
    min: 1
  },
  dosage: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  }
});

// Prescription Schema
const prescriptionSchema = new mongoose.Schema({
  visitId: {
    type: String,
    required: true,
    index: true
  },
  patientId: {
    type: String,
    required: true,
    index: true
  },
  doctorId: {
    type: String,
    required: true
  },
  medicines: [prescriptionItemSchema],
  totalCost: {
    type: Number,
    required: true,
    default: 0
  },
  status: {
    type: String,
    enum: ['PENDING', 'DISERAHKAN', 'CANCELLED'],
    default: 'PENDING'
  },
  notes: {
    type: String
  },
  dispensedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Calculate total cost before saving
prescriptionSchema.pre('save', function(next) {
  if (this.medicines && this.medicines.length > 0) {
    this.totalCost = this.medicines.reduce((total, item) => {
      return total + (item.price * item.quantity);
    }, 0);
  }
  next();
});

const Prescription = mongoose.model('Prescription', prescriptionSchema);

// Sample Prescriptions Data (menggunakan ID dummy untuk medicineId)
const samplePrescriptions = [
    {
        visitId: 'V001',
        patientId: 'P001',
        doctorId: 'D001',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Paracetamol 500mg',
                quantity: 10,
                dosage: '3x1 sehari setelah makan',
                price: 5000
            },
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Amoxicillin 500mg',
                quantity: 6,
                dosage: '2x1 sehari setelah makan',
                price: 8000
            }
        ],
        status: 'PENDING',
        notes: 'Minum banyak air putih'
    },
    {
        visitId: 'V002',
        patientId: 'P002',
        doctorId: 'D002',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Ibuprofen 400mg',
                quantity: 10,
                dosage: '3x1 saat nyeri',
                price: 7000
            }
        ],
        status: 'DISERAHKAN',
        notes: 'Hindari konsumsi bersamaan dengan alkohol',
        dispensedAt: new Date('2024-01-07')
    },
    {
        visitId: 'V003',
        patientId: 'P003',
        doctorId: 'D001',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Omeprazole 20mg',
                quantity: 14,
                dosage: '1x1 sebelum makan pagi',
                price: 12000
            },
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Vitamin C 1000mg',
                quantity: 30,
                dosage: '1x1 sehari',
                price: 3500
            }
        ],
        status: 'PENDING',
        notes: 'Konsumsi 30 menit sebelum makan'
    },
    {
        visitId: 'V004',
        patientId: 'P001',
        doctorId: 'D003',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Cetirizine 10mg',
                quantity: 7,
                dosage: '1x1 sebelum tidur',
                price: 6000
            }
        ],
        status: 'DISERAHKAN',
        notes: 'Dapat menyebabkan kantuk',
        dispensedAt: new Date('2024-01-06')
    },
    {
        visitId: 'V005',
        patientId: 'P004',
        doctorId: 'D002',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Ciprofloxacin 500mg',
                quantity: 10,
                dosage: '2x1 sehari',
                price: 10000
            },
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Multivitamin',
                quantity: 30,
                dosage: '1x1 sehari setelah makan',
                price: 15000
            }
        ],
        status: 'PENDING',
        notes: 'Habiskan antibiotik sesuai resep'
    },
    {
        visitId: 'V006',
        patientId: 'P002',
        doctorId: 'D001',
        medicines: [
            {
                medicineId: new mongoose.Types.ObjectId(),
                medicineName: 'Metformin 500mg',
                quantity: 60,
                dosage: '2x1 sehari setelah makan',
                price: 8500
            }
        ],
        status: 'DISERAHKAN',
        notes: 'Kontrol gula darah secara rutin',
        dispensedAt: new Date('2024-01-05')
    }
];

// Seed Function
const seedDatabase = async () => {
    try {
        // Connect to MongoDB
        await mongoose.connect(DATABASE_URL, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });
        console.log('✅ Terhubung ke Prescription Database');

        // Clear existing data
        console.log('🗑️  Menghapus data resep yang ada...');
        try {
            await Prescription.deleteMany({});
            console.log('✅ Data lama berhasil dihapus');
        } catch (deleteError) {
            console.log('⚠️  Tidak dapat menghapus data lama, melanjutkan...');
        }

        // Insert prescriptions
        console.log('📝 Membuat data resep contoh...');
        const prescriptions = await Prescription.create(samplePrescriptions);
        console.log(`✅ Berhasil membuat ${prescriptions.length} resep`);

        // Display statistics
        const totalPrescriptions = await Prescription.countDocuments();
        const pendingCount = await Prescription.countDocuments({ status: 'PENDING' });
        const dispensedCount = await Prescription.countDocuments({ status: 'DISERAHKAN' });
        const cancelledCount = await Prescription.countDocuments({ status: 'CANCELLED' });

        console.log('\n📊 Statistik Database:');
        console.log(`   Total Resep: ${totalPrescriptions}`);
        console.log(`   Tertunda: ${pendingCount}`);
        console.log(`   Selesai: ${dispensedCount}`);
        console.log(`   Dibatalkan: ${cancelledCount}`);

        console.log('\n✨ Database resep berhasil di-seed!');

    } catch (error) {
        console.error('❌ Error Seeding:', error.message);
        process.exit(1);
    } finally {
        // Close connection
        console.log('🔌 Koneksi database ditutup');
        await mongoose.connection.close();
        process.exit(0);
    }
};

// Run seed
seedDatabase();
