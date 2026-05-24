const fetch = require('node-fetch');

async function testLogin() {
    try {
        console.log('Testing login...');
        const response = await fetch('http://localhost:5500/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: 'admin', password: 'admin123' })
        });
        
        const data = await response.json();
        console.log('Login Response:', data);
    } catch (err) {
        console.log('Error:', err.message);
    }
}

testLogin();