document.addEventListener('DOMContentLoaded', () => {
    // --- Page Elements ---
    const mediaFeed = document.getElementById('media-feed');
    
    // --- THIS IS THE CRITICAL FIX ---
    // If the 'media-feed' div does not exist on the current page,
    // stop executing this entire script. This prevents crashes on other pages.
    if (!mediaFeed) {
        return;
    }

    // --- Base Configuration (Code will only run if mediaFeed exists) ---
    const API_URL = 'http://localhost:3000';
    const token = localStorage.getItem('token');
    const logoutButton = document.getElementById('logout-button');

    // --- Comment Modal Elements ---
    const commentModal = document.getElementById('comment-modal');
    const closeModalBtn = document.getElementById('close-modal-btn');
    const commentList = document.getElementById('comment-list');
    const commentForm = document.getElementById('comment-form');
    const commentInput = document.getElementById('comment-input');

    // --- Authentication Check ---
    if (!token) {
        window.location.href = '/login';
        return;
    }

    // --- Helper Function ---
    function formatNumberWithCommas(number) {
        return number.toLocaleString('en-US');
    }

    // --- Main Event Listeners ---
    logoutButton.addEventListener('click', () => {
        localStorage.clear();
        window.location.href = '/login';
    });

    mediaFeed.addEventListener('click', handleFeedClick);
    closeModalBtn.addEventListener('click', () => commentModal.classList.add('hidden'));
    commentModal.addEventListener('click', (e) => {
        if (e.target === commentModal) {
            commentModal.classList.add('hidden');
        }
    });
    commentForm.addEventListener('submit', handleCommentFormSubmit);

    // --- Initial Load ---
    fetchMedia();

    // ==============================
    //      EVENT HANDLERS
    // ==============================

    function handleFeedClick(event) {
        const target = event.target;
        const likeButton = target.closest('.like-btn');
        const commentButton = target.closest('.comment-btn');
        const viewCommentsLink = target.closest('.view-comments');

        if (likeButton) {
            toggleLike(likeButton.dataset.postId, likeButton);
        }
        if (commentButton) {
            openCommentModal(commentButton.dataset.postId);
        }
        if (viewCommentsLink) {
            openCommentModal(viewCommentsLink.dataset.postId);
        }
    }

    async function handleCommentFormSubmit(event) {
        event.preventDefault();
        const postId = commentForm.dataset.postId;
        const text = commentInput.value.trim();

        if (!text || !postId) return;

        try {
            await fetch(`${API_URL}/api/media/${postId}/comment`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ text })
            });

            commentInput.value = '';
            commentModal.classList.add('hidden');
            fetchMedia(); // Refresh main feed to show updated comment count
        } catch (error) {
            console.error('❌ Failed to post comment:', error.message);
            alert('Failed to post comment.');
        }
    }

    // ==============================
    //      MODAL & API FUNCTIONS
    // ==============================

    async function openCommentModal(postId) {
        commentModal.classList.remove('hidden');
        commentList.innerHTML = '<p>Loading comments...</p>';
        commentForm.dataset.postId = postId; // Store postId on the form

        try {
            const response = await fetch(`${API_URL}/api/media/${postId}/comments`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('Could not fetch comments.');
            
            const comments = await response.json();
            
            commentList.innerHTML = ''; // Clear loading message
            if (comments.length > 0) {
                comments.forEach(comment => {
                    const commentEl = document.createElement('div');
                    commentEl.className = 'comment';

                    commentEl.innerHTML = `
                        <p>
                            <strong class="comment-author">${comment.username}</strong>
                            <span class="comment-text">${comment.text}</span>
                        </p>
                    `;
                    commentList.appendChild(commentEl);
                });
            } else {
                commentList.innerHTML = '<p>No comments yet.</p>';
            }
        } catch (error) {
            console.error('❌ Fetch Comments Error:', error.message);
            commentList.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
        }
    }
    
    async function fetchMedia() {
        try {
            const response = await fetch(`${API_URL}/api/media`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (!response.ok) throw new Error('Could not fetch media.');
            const mediaItems = await response.json();
            displayMedia(mediaItems);
        } catch (error) {
            console.error('❌ Fetch Media Error:', error.message);
            mediaFeed.innerHTML = `<p class="error-message">Error: ${error.message}</p>`;
        }
    }

    async function toggleLike(postId, button) {
        const hasLiked = button.classList.contains('liked');
        const method = hasLiked ? 'DELETE' : 'POST';
        const endpoint = `${API_URL}/api/media/${postId}/${hasLiked ? 'unlike' : 'like'}`;

        try {
            await fetch(endpoint, {
                method,
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const likeCountSpan = document.querySelector(`#like-count-${postId}`);
            let currentLikes = parseInt(likeCountSpan.textContent.replace(/,/g, ''));
            
            button.classList.toggle('liked');
            const newLikes = hasLiked ? currentLikes - 1 : currentLikes + 1;
            const formattedLikes = formatNumberWithCommas(newLikes);
            likeCountSpan.textContent = `${formattedLikes} ${newLikes === 1 ? 'like' : 'likes'}`;

        } catch (error) {
            console.error('❌ Like Toggle Error:', error.message);
        }
    }

    // ==============================
    //      RENDER MEDIA FEED
    // ==============================

    function displayMedia(mediaItems) {
        mediaFeed.innerHTML = '';
        if (mediaItems.length === 0) {
            mediaFeed.innerHTML = '<p>No media to display.</p>';
            return;
        }

        mediaItems.forEach(item => {
            const mediaCard = document.createElement('div');
            mediaCard.className = 'media-card';

            const mediaUrl = `${API_URL}${item.filePath}`;
            const userHasLikedClass = item.userHasLiked ? 'liked' : '';

            // ✅ Detect image vs video by extension
            let mediaElement = '';
            if (item.filePath.match(/\.(mp4|webm|ogg)$/i)) {
                mediaElement = `
                    <video class="card-video" controls playsinline preload="metadata">
                        <source src="${mediaUrl}" type="video/mp4">
                        Your browser does not support the video tag.
                    </video>
                `;
            } else {
                mediaElement = `
                    <img src="${mediaUrl}" 
                        alt="${item.title}" 
                        class="card-image" 
                        data-post-id="${item.id}" 
                        onerror="this.src='/static/images/placeholder.png';">
                `;
            }

            let viewCommentsHTML = '';
            if (item.commentCount > 0) {
                viewCommentsHTML = `<p class="view-comments" data-post-id="${item.id}">
                    View all ${item.commentCount} comments
                </p>`;
            }

            mediaCard.innerHTML = `
                <div class="card-header">
                    <strong>${item.creatorUsername}</strong>
                </div>

                ${mediaElement}

                <div class="card-actions">
                    <div class="left-actions">
                        <button class="action-btn like-btn ${userHasLikedClass}" data-post-id="${item.id}">
                            <svg aria-label="Like" fill="currentColor" height="24" role="img" viewBox="0 0 48 48" width="24">
                                <path d="M34.6 3.9c-4.8 0-8.2 3.2-10.6 6.3-2.4-3.1-5.8-6.3-10.6-6.3C4.6 3.9 0 8.5 0 14.8 
                                0 21.4 6.4 27.8 11.4 32.8L24 45.3l12.6-12.5c5-5 11.4-11.4 11.4-18 
                                0-6.3-4.6-10.9-13.4-10.9z"></path>
                            </svg>
                        </button>
                        
                        <button class="action-btn comment-btn" data-post-id="${item.id}">
                            <svg aria-label="Comment" fill="currentColor" height="24" role="img" viewBox="0 0 48 48" width="24">
                                <path clip-rule="evenodd" 
                                    d="M47.5 46.1l-2.8-11c1.8-3.3 2.8-7.1 2.8-11.1C47.5 11 
                                    37 .5 24 .5S.5 11 .5 24 11 47.5 24 47.5c4 0 7.8-1 11.1-2.8l11 
                                    2.8c.8.2 1.6-.6 1.4-1.4zm-3-22.1C44.5 12.7 35.3 3.5 24 3.5S3.5 
                                    12.7 3.5 24 12.7 44.5 24 44.5c4.6 0 8.8-1.5 12.4-4.2l.9-.7-.7.9
                                    c-4.3 4.3-10.8 7-18.1 7-12.4 0-22.5-10.1-22.5-22.5S11.6 1.5 
                                    24 1.5 46.5 11.6 46.5 24c0 3.7-1 7.2-2.7 10.3l-.9 1.6 
                                    1.6.9c3.2 1.8 6.6 2.7 10.3 2.7z" fill-rule="evenodd">
                                </path>
                            </svg>
                        </button>
                    </div>
                </div>

                <div class="like-count" id="like-count-${item.id}">
                    ${formatNumberWithCommas(item.likeCount)} ${item.likeCount === 1 ? 'like' : 'likes'}
                </div>

                <div class="card-content">
                    <p class="caption"><strong>${item.creatorUsername}</strong> ${item.caption || ''}</p>
                    ${viewCommentsHTML}
                </div>
            `;
            mediaFeed.appendChild(mediaCard);
        });
    }

});