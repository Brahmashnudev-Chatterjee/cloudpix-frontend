document.addEventListener('DOMContentLoaded', () => {
    const signupForm = document.getElementById('signupForm');
    const statusMessage = document.getElementById('statusMessage');

    const API_URL = 'http://localhost:3000';

    signupForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        statusMessage.textContent = ''; // Clear previous messages

        const formData = new FormData(signupForm);
        const data = Object.fromEntries(formData.entries());

        try {
            const response = await fetch(`${API_URL}/api/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || 'Signup failed.');
            }

            // --- Signup Successful ---
            statusMessage.style.color = 'green';
            statusMessage.textContent = 'Signup successful! Redirecting to login...';

            // Redirect to the login page after a short delay
            setTimeout(() => {
                window.location.href = '/login';
            }, 2000);

        } catch (error) {
            statusMessage.style.color = '#ed4956'; // Error color
            statusMessage.textContent = error.message;
        }
    });
});