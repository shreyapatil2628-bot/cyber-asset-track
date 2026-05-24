// ==================== CONFIG ====================
const API_URL = 'http://localhost:5500/api';
let currentUser = null;
let isAdmin = false;

// ==================== AUTH ====================
function login(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorEl = document.getElementById('errorMsg');
    
    fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            localStorage.setItem('user', JSON.stringify(data.user));
            window.location.href = '/dashboard.html';
        } else {
            errorEl.textContent = data.message || 'Invalid credentials';
            errorEl.style.display = 'block';
        }
    })
    .catch(err => {
        errorEl.textContent = 'Login failed. Please try again.';
        errorEl.style.display = 'block';
    });
}

function togglePassword() {
    const password = document.getElementById('password');
    const icon = document.querySelector('.password-toggle i');
    if (password.type === 'password') {
        password.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        password.type = 'password';
        icon.className = 'fas fa-eye';
    }
}

function logout() {
    localStorage.removeItem('user');
    window.location.href = '/index.html';
}

function checkAuth() {
    const userData = localStorage.getItem('user');
    if (!userData) {
        window.location.href = '/index.html';
        return null;
    }
    currentUser = JSON.parse(userData);
    isAdmin = currentUser.role === 'admin';
    
    // Update UI
    const nameEl = document.getElementById('userName');
    const avatarEl = document.getElementById('userAvatar');
    if (nameEl) nameEl.textContent = currentUser.full_name || currentUser.username;
    if (avatarEl) avatarEl.textContent = (currentUser.full_name || currentUser.username).charAt(0).toUpperCase();
    
    return currentUser;
}

// ==================== ASSETS ====================
function loadAssets() {
    fetch(`${API_URL}/assets`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                displayAssets(data.data);
                if (typeof updateStats === 'function') updateStats(data.data);
            }
        })
        .catch(err => console.error('Error loading assets:', err));
}

function displayAssets(assets) {
    const tbody = document.getElementById('assetsTableBody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (assets.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:#64748b;">No assets found</td></tr>';
        return;
    }
    
    // Show only first 10 items
    const displayItems = assets.slice(0, 10);
    
    displayItems.forEach(asset => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><strong>${asset.asset_tag || '-'}</strong></td>
            <td>${asset.name || '-'}</td>
            <td>${asset.type || '-'}</td>
            <td>${asset.remaining_qty || 0}</td>
            <td><span class="badge badge-${(asset.priority || 'Medium').toLowerCase()}">${asset.priority || 'Medium'}</span></td>
            <td><span class="badge badge-${(asset.status || 'Active').toLowerCase()}">${asset.status || 'Active'}</span></td>
            <td>
                <div class="action-btns">
                    <button onclick="viewAsset(${asset.id})" title="View"><i class="fas fa-eye"></i></button>
                    ${isAdmin ? `
                        <button onclick="editAsset(${asset.id})" title="Edit"><i class="fas fa-edit"></i></button>
                        <button class="delete-btn" onclick="deleteAsset(${asset.id})" title="Delete"><i class="fas fa-trash"></i></button>
                    ` : ''}
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function searchAssets() {
    const search = document.getElementById('searchInput').value;
    fetch(`${API_URL}/assets?search=${encodeURIComponent(search)}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                displayAssets(data.data);
                if (typeof updateStats === 'function') updateStats(data.data);
            }
        });
}

function viewAsset(id) {
    fetch(`${API_URL}/assets/${id}`)
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                const asset = data.data;
                alert(`Asset Details:\n\nTag: ${asset.asset_tag}\nName: ${asset.name}\nType: ${asset.type}\nStatus: ${asset.status}\nPriority: ${asset.priority}\nReceived: ${asset.received_qty}\nRemaining: ${asset.remaining_qty}\nUsed: ${asset.used_qty}\nLocation: ${asset.location || 'N/A'}\nAssigned To: ${asset.assigned_to || 'N/A'}`);
            }
        });
}

function editAsset(id) {
    // Redirect to add-item page with edit mode
    window.location.href = `/add-item.html?id=${id}`;
}

function deleteAsset(id) {
    if (!isAdmin) {
        showToast('Only admins can delete items', 'error');
        return;
    }
    
    if (confirm('Are you sure you want to delete this asset?')) {
        fetch(`${API_URL}/assets/${id}`, { method: 'DELETE' })
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    loadAssets();
                    showToast('Asset deleted successfully!', 'success');
                } else {
                    showToast(data.message || 'Error deleting asset', 'error');
                }
            });
    }
}

// ==================== TOAST ====================
function showToast(message, type) {
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

// ==================== INIT ====================
document.addEventListener('DOMContentLoaded', () => {
    // Check if on dashboard or other protected pages
    if (window.location.pathname.includes('dashboard') || 
        window.location.pathname.includes('add-item') ||
        window.location.pathname.includes('assets') ||
        window.location.pathname.includes('reports')) {
        checkAuth();
    }
});