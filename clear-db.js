const mongoose = require('mongoose');
require('dotenv').config();

async function clearDB() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        const assetSchema = new mongoose.Schema({
            asset_tag: String,
            name: String
        });
        const Asset = mongoose.model('Asset', assetSchema);

        // Delete all assets
        const result = await Asset.deleteMany({});
        console.log(`✅ Deleted ${result.deletedCount} assets`);

        // Keep users (don't delete them)
        console.log('✅ Users preserved (admin/employee)');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error);
        process.exit(1);
    }
}

clearDB();