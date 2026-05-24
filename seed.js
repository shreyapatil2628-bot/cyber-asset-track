const mongoose = require('mongoose');
require('dotenv').config();

// Define schemas
const userSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    full_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, default: 'user' },
    department: { type: String },
    created_at: { type: Date, default: Date.now }
});

const assetSchema = new mongoose.Schema({
    asset_tag: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    category: { type: String, required: true },
    type: { type: String },
    status: { type: String, default: 'Active' },
    assigned_to: { type: String },
    department: { type: String },
    location: { type: String },
    description: { type: String },
    received_qty: { type: Number, default: 0 },
    remaining_qty: { type: Number, default: 0 },
    used_qty: { type: Number, default: 0 },
    priority: { type: String, default: 'Medium' },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Asset = mongoose.model('Asset', assetSchema);

async function seed() {
    try {
        console.log('Connecting to MongoDB...');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Asset.deleteMany({});
        console.log('Cleared existing data');

        // Insert users
        const users = await User.create([
            { username: 'admin', password: 'admin123', full_name: 'Admin User', email: 'admin@company.com', role: 'admin', department: 'IT' },
            { username: 'employee', password: 'employee123', full_name: 'Employee User', email: 'employee@company.com', role: 'user', department: 'HR' }
        ]);
        console.log(`✅ Created ${users.length} users`);

        // Insert assets
        const assets = await Asset.create([
            { asset_tag: 'LAP-001', name: 'Dell Latitude 5540', category: 'Hardware', type: 'Laptop', status: 'Active', received_qty: 10, remaining_qty: 6, used_qty: 4, priority: 'High', assigned_to: 'John Smith', department: 'IT', location: 'Floor 2 - Room 201' },
            { asset_tag: 'LAP-002', name: 'HP EliteBook 840', category: 'Hardware', type: 'Laptop', status: 'Active', received_qty: 5, remaining_qty: 3, used_qty: 2, priority: 'Medium', assigned_to: 'Sarah Johnson', department: 'Engineering', location: 'Floor 1 - Room 102' },
            { asset_tag: 'CPU-001', name: 'Intel i7 Desktop', category: 'Hardware', type: 'CPU', status: 'Active', received_qty: 15, remaining_qty: 10, used_qty: 5, priority: 'Low', assigned_to: 'Mike Brown', department: 'IT', location: 'Floor 3 - Server Room' },
            { asset_tag: 'MON-001', name: 'Dell 27" 4K Monitor', category: 'Hardware', type: 'Monitor', status: 'Active', received_qty: 20, remaining_qty: 12, used_qty: 8, priority: 'Medium', assigned_to: 'Various', department: 'IT', location: 'Floor 2' },
            { asset_tag: 'MOU-001', name: 'Logitech MX Master 3', category: 'Hardware', type: 'Mouse', status: 'Active', received_qty: 30, remaining_qty: 20, used_qty: 10, priority: 'Low', assigned_to: 'Various', department: 'IT', location: 'Storage Room' },
            { asset_tag: 'KEY-001', name: 'Dell Wireless Keyboard', category: 'Hardware', type: 'Keyboard', status: 'Active', received_qty: 25, remaining_qty: 15, used_qty: 10, priority: 'Low', assigned_to: 'Various', department: 'IT', location: 'Storage Room' }
        ]);
        console.log(`✅ Created ${assets.length} assets`);

        console.log('🎉 Data seeding completed successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding:', error);
        process.exit(1);
    }
}

seed();