document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (token) {
        const role = localStorage.getItem('role');
        if (role === 'creator') {
            window.location.href = '/creator';
        } else {
            window.location.href = '/';
        }
    }

    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    // Use LAN IP instead of localhost
    // This is the CORRECT line
    const API_URL = 'http://localhost:3000';

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();

        const username = event.target.username.value.trim();
        const password = event.target.password.value.trim();

        try {
            const response = await fetch(`${API_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Login failed.');
            }

            // Store auth data
            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.role);
            localStorage.setItem('username', username);
            localStorage.setItem('userId', data.userId);

            // Redirect
            window.location.href = '/';
        } catch (error) {
            errorMessage.textContent = error.message;
            errorMessage.style.color = '#ed4956';
        }
    });
});
