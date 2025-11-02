document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    const userRole = localStorage.getItem('role');
    const logoutButton = document.getElementById('logout-button');
    const uploadForm = document.getElementById('uploadForm');
    const uploadStatus = document.getElementById('uploadStatus');

    // API URL
    const API_URL = 'http://localhost:3000';

    // --- 1. Authentication & Role Check ---
    // If the user is not logged in, redirect them.
    if (!token) {
        window.location.href = '/login';
        return; // Stop script execution
    }

    // --- 2. Logout Functionality ---
    logoutButton.addEventListener('click', () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        window.location.href = '/login';
    });

    // --- 3. Handle File Upload Form Submission ---
    uploadForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        uploadStatus.textContent = 'Uploading...';
        uploadStatus.style.color = '#0095f6';

        // Use FormData to handle file uploads
        const formData = new FormData();
        formData.append('mediaFile', event.target.mediaFile.files[0]);
        formData.append('title', event.target.title.value);
        formData.append('caption', event.target.caption.value);
        formData.append('location', event.target.location.value);
        formData.append('people', event.target.people.value);

        try {
            const response = await fetch(`${API_URL}/api/media/upload`, {
                method: 'POST',
                headers: {
                    // Note: 'Content-Type' is NOT set here.
                    // The browser will automatically set it to 'multipart/form-data'
                    // and include the boundary, which is required for file uploads.
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Upload failed.');
            }

            // --- Upload Successful ---
            uploadStatus.textContent = 'Upload successful! Redirecting to feed...';
            uploadStatus.style.color = 'green';
            
            // Reset the form
            uploadForm.reset();

            // Redirect to the main feed after a short delay
            setTimeout(() => {
                window.location.href = '/';
            }, 2000);

        } catch (error) {
            uploadStatus.textContent = `Error: ${error.message}`;
            uploadStatus.style.color = '#ed4956';
        }
    });
});