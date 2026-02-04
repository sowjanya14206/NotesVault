// API_URL is defined in auth.js
let currentNoteId = null;

// Ensure auth check on load
document.addEventListener('DOMContentLoaded', () => {
    const token = localStorage.getItem('token');
    if (!token && !window.location.href.includes('login.html')) {
        window.location.href = '/static/login.html';
        return;
    }

    if (window.location.pathname === '/' || window.location.pathname.endsWith('index.html')) {
        fetchNotes();
        setupEventListeners();
    }
});

function getHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
}

async function fetchNotes(query = '') {
    try {
        const endpoint = query ? `/notes/search?q=${encodeURIComponent(query)}` : '/notes/';
        const response = await fetch(`${API_URL}${endpoint}`, {
            headers: getHeaders()
        });

        if (response.status === 401) {
            logout(); // Defined in auth.js, assuming it's loaded
            return;
        }

        const notes = await response.json();
        renderNotes(notes);
    } catch (error) {
        console.error('Error fetching notes:', error);
    }
}

function renderNotes(notes) {
    const grid = document.getElementById('notes-grid');
    const emptyState = document.getElementById('empty-state');

    grid.innerHTML = '';

    if (notes.length === 0) {
        emptyState.style.display = 'block';
        return;
    } else {
        emptyState.style.display = 'none';
    }

    notes.forEach((note, index) => {
        const card = document.createElement('div');
        card.className = 'note-card';
        // Staggered animation delay
        card.style.animationDelay = `${index * 0.05}s`;

        card.onclick = (e) => {
            openModal(note);
        };

        const title = document.createElement('div');
        title.className = 'note-title';
        title.textContent = note.title;

        const content = document.createElement('div');
        content.className = 'note-content';
        content.textContent = note.content;

        card.appendChild(title);
        card.appendChild(content);
        grid.appendChild(card);
    });
}

function setupEventListeners() {
    // Search
    const searchInput = document.getElementById('search-input');
    let timeoutId;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            fetchNotes(e.target.value);
        }, 300);
    });

    // FAB
    document.getElementById('add-note-btn').onclick = () => openModal();

    // Modal Close
    const closeBtn = document.querySelector('.close-modal');
    const cancelBtn = document.getElementById('cancel-note');
    if (closeBtn) closeBtn.onclick = closeModal;
    if (cancelBtn) cancelBtn.onclick = closeModal;

    // Form Submit
    document.getElementById('note-form').onsubmit = handleNoteSubmit;

    // Delete Button
    document.getElementById('delete-note').onclick = handleDeleteNote;

    // Logout
    document.getElementById('logout-btn').onclick = () => {
        localStorage.removeItem('token');
        window.location.href = '/static/login.html';
    };

    // Close modal on outside click
    window.onclick = (event) => {
        const modal = document.getElementById('note-modal');
        if (event.target === modal) {
            closeModal();
        }
    };
}

function openModal(note = null) {
    const modal = document.getElementById('note-modal');
    const form = document.getElementById('note-form');
    const deleteBtn = document.getElementById('delete-note');
    const modalTitle = document.getElementById('modal-title');

    modal.classList.add('active');

    if (note) {
        currentNoteId = note.id;
        modalTitle.textContent = 'Edit Note';
        form.title.value = note.title;
        form.content.value = note.content;
        deleteBtn.style.display = 'block';
    } else {
        currentNoteId = null;
        modalTitle.textContent = 'New Note';
        form.reset();
        deleteBtn.style.display = 'none';
    }
}

function closeModal() {
    const modal = document.getElementById('note-modal');
    modal.classList.remove('active');
    setTimeout(() => {
        currentNoteId = null;
    }, 300); // Wait for transition
}

async function handleNoteSubmit(e) {
    e.preventDefault();
    const title = e.target.title.value;
    const content = e.target.content.value;
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;

    submitBtn.textContent = 'Saving...';
    submitBtn.disabled = true;

    try {
        let response;
        if (currentNoteId) {
            response = await fetch(`${API_URL}/notes/${currentNoteId}`, {
                method: 'PUT',
                headers: getHeaders(),
                body: JSON.stringify({ title, content })
            });
        } else {
            response = await fetch(`${API_URL}/notes/`, {
                method: 'POST',
                headers: getHeaders(),
                body: JSON.stringify({ title, content })
            });
        }

        if (response.ok) {
            closeModal();
            fetchNotes();
        } else {
            alert('Failed to save note');
        }
    } catch (error) {
        console.error('Error saving note:', error);
    } finally {
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }
}

async function handleDeleteNote() {
    if (!currentNoteId || !confirm('Are you sure you want to delete this note?')) return;

    try {
        const response = await fetch(`${API_URL}/notes/${currentNoteId}`, {
            method: 'DELETE',
            headers: getHeaders()
        });

        if (response.ok) {
            closeModal();
            // Optimistic update could go here, but re-fetching is safer for now
            fetchNotes();
        } else {
            alert('Failed to delete note');
        }
    } catch (error) {
        console.error('Error deleting note:', error);
    }
}
