const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

mongoose.connect('mongodb://localhost:27017/auth_db').then(async () => {
    const Admin = require('./src/models/Admin');
    const admin = await Admin.findOne({username: 'admin'});
    
    console.log('Username:', admin.username);
    console.log('Password hash:', admin.password);
    console.log('Password length:', admin.password.length);
    console.log('Is bcrypt hash:', admin.password.startsWith('$2'));
    
    // Test password comparison
    const isMatch = await bcrypt.compare('admin123', admin.password);
    console.log('\nPassword comparison result:', isMatch);
    
    // Test using model method
    const isMatch2 = await admin.comparePassword('admin123');
    console.log('Model method result:', isMatch2);
    
    process.exit(0);
}).catch(e => {
    console.error(e);
    process.exit(1);
});
