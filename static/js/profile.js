//
// --- The complete and final profile.js with a working Edit Modal ---
//
document.addEventListener('DOMContentLoaded', () => {
    const profileGrid = document.getElementById('profile-grid');
    if (!profileGrid) return;

    // --- Define constants and get elements ---
    const API_URL = 'http://localhost:3000';
    const token = localStorage.getItem('token');
    const logoutButton = document.getElementById('logout-button');

    // Get all elements related to the Edit Modal
    const editModal = document.getElementById('edit-modal');
    const editForm = document.getElementById('edit-form');
    const closeEditModalBtn = document.getElementById('close-edit-modal-btn');
    const editPostIdInput = document.getElementById('edit-post-id');
    const editTitleInput = document.getElementById('edit-title');
    const editCaptionInput = document.getElementById('edit-caption');
    const editLocationInput = document.getElementById('edit-location');
    const editPeopleInput = document.getElementById('edit-people');

    if (!token) {
        window.location.href = '/login';
        return;
    }

    // --- Main Event Listeners ---
    logoutButton.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = '/login';
    });
    profileGrid.addEventListener('click', handleGridClick);
    editForm.addEventListener('submit', handleEditSubmit);
    closeEditModalBtn.addEventListener('click', () => editModal.classList.add('hidden'));

    // --- Main function to fetch and display user's posts ---
    async function fetchAndDisplayUserPosts() {
        try {
            const response = await fetch(`${API_URL}/api/users/me/posts`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Could not fetch your posts.');
            const posts = await response.json();
            
            profileGrid.innerHTML = '';
            if (!posts || posts.length === 0) {
                profileGrid.innerHTML = '<h2>You have not uploaded any posts yet.</h2>';
                return;
            }

            posts.forEach(post => {
                const postElement = document.createElement('div');
                postElement.className = 'profile-post-item';
                
                const isVideo = /\.(mp4|webm|ogg)$/i.test(post.filePath);
                const mediaElement = isVideo
                    ? `<video src="${API_URL}${post.filePath}" class="profile-video-thumb"></video>`
                    : `<img src="${API_URL}${post.filePath}" alt="${post.title}">`;

                // ✅ **FIX 1: ADD ALL POST DATA TO THE EDIT BUTTON**
                postElement.innerHTML = `
                    ${mediaElement}
                    <div class="post-overlay">
                        <div class="post-actions">
                            <button class="edit-btn" 
                                    data-post-id="${post.id}" 
                                    data-title="${post.title}" 
                                    data-caption="${post.caption || ''}" 
                                    data-location="${post.location || ''}" 
                                    data-people="${post.people || ''}">Edit</button>
                            <button class="delete-btn" data-post-id="${post.id}">Delete</button>
                        </div>
                    </div>
                `;
                profileGrid.appendChild(postElement);
            });
        } catch (error) {
            console.error('Failed to fetch or display posts:', error);
            profileGrid.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
        }
    }
    
    // --- Event Handler Functions ---

    function handleGridClick(event) {
        if (event.target.classList.contains('delete-btn')) {
            const postId = event.target.dataset.postId;
            if (confirm('Are you sure you want to delete this post?')) {
                deletePost(postId);
            }
        }
        if (event.target.classList.contains('edit-btn')) {
            // ✅ **FIX 2: PASS THE ENTIRE BUTTON TO THE FUNCTION**
            openEditModal(event.target);
        }
    }

    // ✅ **FIX 3: REWRITE THE FUNCTION TO READ DATA FROM THE BUTTON**
    function openEditModal(button) {
        const postData = button.dataset;
        
        // Populate the modal form with the post's data from the button
        editPostIdInput.value = postData.postId;
        editTitleInput.value = postData.title;
        editCaptionInput.value = postData.caption;
        editLocationInput.value = postData.location;
        editPeopleInput.value = postData.people;
        
        // Show the modal
        editModal.classList.remove('hidden');
    }

    async function handleEditSubmit(event) {
        event.preventDefault();
        const postId = editPostIdInput.value;
        const updatedData = {
            title: editTitleInput.value,
            caption: editCaptionInput.value,
            location: editLocationInput.value,
            people: editPeopleInput.value,
        };

        try {
            const response = await fetch(`${API_URL}/api/media/${postId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(updatedData)
            });
            if (!response.ok) throw new Error('Failed to update post.');
            
            editModal.classList.add('hidden');
            fetchAndDisplayUserPosts();
        } catch (error) {
            alert('Error updating post.');
            console.error(error);
        }
    }

    async function deletePost(postId) {
        try {
            const response = await fetch(`${API_URL}/api/media/${postId}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Failed to delete post.');
            fetchAndDisplayUserPosts();
        } catch (error) {
            alert('Error deleting post.');
            console.error(error);
        }
    }

    // --- Initial Action ---
    fetchAndDisplayUserPosts();
});