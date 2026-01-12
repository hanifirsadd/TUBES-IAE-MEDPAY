const mongoose = require('mongoose');
const Admin = require('./src/models/Admin');
require('dotenv').config();

// Connect to MongoDB
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL || 'mongodb://admin:admin123@localhost:27018/auth_db?authSource=admin');
        console.log('✅ Terhubung ke Auth Database');
    } catch (error) {
        console.error('❌ Error Koneksi:', error.message);
        process.exit(1);
    }
};

// Sample Admins Data
const sampleAdmins = [
    {
        username: 'superadmin',
        email: 'superadmin@hospital.com',
        password: 'admin123',
        fullName: 'Super Administrator',
        role: 'SUPER_ADMIN',
        isActive: true
    },
    {
        username: 'admin',
        email: 'admin@hospital.com',
        password: 'admin123',
        fullName: 'Administrator',
        role: 'ADMIN',
        isActive: true
    },
    {
        username: 'billing',
        email: 'billing@hospital.com',
        password: 'billing123',
        fullName: 'Staff Billing',
        role: 'BILLING_STAFF',
        isActive: true
    },
    {
        username: 'pharmacy',
        email: 'pharmacy@hospital.com',
        password: 'pharmacy123',
        fullName: 'Staff Farmasi',
        role: 'PHARMACY_STAFF',
        isActive: true
    }
];

// Seed Database
async function seedAuthDB() {
    try {
        await connectDB();
        
        console.log('🗑️  Menghapus admin yang ada...');
        try {
            await Admin.deleteMany({});
            console.log('✅ Data lama berhasil dihapus');
        } catch (deleteError) {
            console.log('⚠️  Tidak dapat menghapus data lama, melanjutkan...');
        }
        
        console.log('👥 Membuat akun admin contoh...');
        // Use create() instead of insertMany() to trigger pre-save hooks (password hashing)
        const createdAdmins = await Admin.create(sampleAdmins);
        
        console.log(`✅ Berhasil membuat ${createdAdmins.length} akun admin`);
        
        console.log('\n📊 Daftar Akun Admin:');
        console.log('┌────────────────┬──────────────────────────┬─────────────────┐');
        console.log('│ Username       │ Email                    │ Role            │');
        console.log('├────────────────┼──────────────────────────┼─────────────────┤');
        createdAdmins.forEach(admin => {
            console.log(`│ ${admin.username.padEnd(14)} │ ${admin.email.padEnd(24)} │ ${admin.role.padEnd(15)} │`);
        });
        console.log('└────────────────┴──────────────────────────┴─────────────────┘');
        
        console.log('\n🔑 Kredensial Login:');
        console.log('   Super Admin:');
        console.log('   - Username: superadmin');
        console.log('   - Password: admin123');
        console.log('');
        console.log('   Admin:');
        console.log('   - Username: admin');
        console.log('   - Password: admin123');
        console.log('');
        console.log('   Billing Staff:');
        console.log('   - Username: billing');
        console.log('   - Password: billing123');
        console.log('');
        console.log('   Pharmacy Staff:');
        console.log('   - Username: pharmacy');
        console.log('   - Password: pharmacy123');
        
        console.log('\n✨ Database auth berhasil di-seed!');
        
    } catch (error) {
        console.error('❌ Error Seeding:', error.message);
    } finally {
        await mongoose.connection.close();
        console.log('🔌 Koneksi database ditutup');
    }
}

// Run seeder
seedAuthDB();
