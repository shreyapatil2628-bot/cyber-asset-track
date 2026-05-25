require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ==================== MongoDB Connection ====================
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/cyber-asset-track';

mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ MongoDB Connected'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err));

// ==================== User Model ====================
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

// ==================== Asset Model ====================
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
    total_qty: { type: Number, default: 0 },
    used_qty: { type: Number, default: 0 },
    received: { type: String, default: 'Yes' },
    priority: { type: String, default: 'Medium' },
    purchase_date: { type: Date },
    cost: { type: Number },
    notes: { type: String },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now }
});

const Asset = mongoose.model('Asset', assetSchema);

// ==================== TEST ROUTE ====================
app.get('/api/test', (req, res) => {
    res.json({ 
        message: '🚀 Cyber Asset Track Backend is Running!',
        status: 'Online',
        timestamp: new Date().toISOString()
    });
});

// ==================== AUTH ROUTES ====================
app.post('/api/auth/login', async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Username and password are required'
            });
        }

        const user = await User.findOne({ username });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        if (user.password !== password) {
            return res.status(401).json({
                success: false,
                message: 'Invalid credentials'
            });
        }

        const userData = user.toObject();
        delete userData.password;

        res.json({
            success: true,
            message: 'Login successful',
            user: userData
        });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error during login'
        });
    }
});

// ==================== ASSET ROUTES ====================
app.get('/api/assets', async (req, res) => {
    try {
        let query = {};

        if (req.query.search) {
            query.$or = [
                { name: { $regex: req.query.search, $options: 'i' } },
                { asset_tag: { $regex: req.query.search, $options: 'i' } }
            ];
        }

        if (req.query.category) {
            query.category = req.query.category;
        }

        if (req.query.status) {
            query.status = req.query.status;
        }

        const assets = await Asset.find(query).sort({ created_at: -1 });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });

    } catch (error) {
        console.error('Error fetching assets:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets'
        });
    }
});

app.get('/api/assets/:id', async (req, res) => {
    try {
        const asset = await Asset.findById(req.params.id);

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            data: asset
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching asset'
        });
    }
});

app.post('/api/assets', async (req, res) => {
    try {
        const asset = new Asset(req.body);
        await asset.save();

        res.status(201).json({
            success: true,
            message: 'Asset added successfully!',
            data: asset
        });

    } catch (error) {
        console.error('Error adding asset:', error);
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: 'Asset tag already exists! Please use a different tag.'
            });
        }
        res.status(500).json({
            success: false,
            message: 'Error adding asset'
        });
    }
});

app.put('/api/assets/:id', async (req, res) => {
    try {
        const asset = await Asset.findByIdAndUpdate(
            req.params.id,
            { ...req.body, updated_at: Date.now() },
            { new: true }
        );

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            message: 'Asset updated successfully!',
            data: asset
        });

    } catch (error) {
        console.error('Error updating asset:', error);
        res.status(500).json({
            success: false,
            message: 'Error updating asset'
        });
    }
});

app.delete('/api/assets/:id', async (req, res) => {
    try {
        const id = req.params.id;
        console.log('Deleting asset with ID:', id);
        
        const asset = await Asset.findByIdAndDelete(id);
        
        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }
        
        res.json({
            success: true,
            message: 'Asset deleted successfully!'
        });
        
    } catch (error) {
        console.error('Error deleting asset:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting asset: ' + error.message
        });
    }
});

// ==================== STATS ROUTE ====================
app.get('/api/stats', async (req, res) => {
    try {
        const assets = await Asset.find();
        
        const stats = {
            totalAssets: assets.length,
            hardwareAssets: assets.filter(a => a.category === 'Hardware').length,
            softwareAssets: assets.filter(a => a.category === 'Software').length,
            activeAssets: assets.filter(a => a.status === 'Active').length,
            criticalAssets: assets.filter(a => a.priority === 'High').length,
            totalReceived: assets.reduce((sum, a) => sum + (a.received_qty || 0), 0),
            totalRemaining: assets.reduce((sum, a) => sum + (a.remaining_qty || 0), 0),
            totalUsed: assets.reduce((sum, a) => sum + (a.used_qty || 0), 0)
        };

        res.json({
            success: true,
            data: stats
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching stats'
        });
    }
});

// ==================== SERVER START ====================
const PORT = process.env.PORT || 5500;

app.listen(PORT, () => {
    console.log(`🚀 Cyber Asset Track Server Running`);
    console.log(`📍 http://localhost:${PORT}`);
    console.log(`📝 Test API: http://localhost:${PORT}/api/test`);
});

module.exports = app;