const mongoose = require('mongoose');
require('dotenv').config();

async function addUsers() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('Connected to MongoDB');

        const userSchema = new mongoose.Schema({
            username: { type: String, required: true, unique: true },
            password: { type: String, required: true },
            full_name: { type: String, required: true },
            email: { type: String, required: true, unique: true },
            role: { type: String, default: 'user' },
            department: { type: String },
            created_at: { type: Date, default: Date.now }
        });

        const User = mongoose.model('User', userSchema);

        // Check if admin exists
        const existingAdmin = await User.findOne({ username: 'admin' });
        if (existingAdmin) {
            console.log('Admin already exists');
            process.exit(0);
        }

        // Insert admin
        await User.create({
            username: 'admin',
            password: 'admin123',
            full_name: 'Admin User',
            email: 'admin@company.com',
            role: 'admin',
            department: 'IT'
        });

        // Insert employee
        await User.create({
            username: 'employee',
            password: 'employee123',
            full_name: 'Employee User',
            email: 'employee@company.com',
            role: 'user',
            department: 'HR'
        });

        console.log('✅ Users added successfully!');
        console.log('Admin: admin / admin123');
        console.log('Employee: employee / employee123');
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

addUsers();