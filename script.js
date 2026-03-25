/**
 * Kanban Board Application
 *
 * Features:
 * - Drag and drop cards between columns
 * - Category filtering
 * - LocalStorage persistence
 * - Responsive CSS Grid layout
 */

// ===============================
// State Management
// ===============================
let cards = [];
let currentFilter = 'all';

// ===============================
// DOM Elements
// ===============================
const cardsContainers = document.querySelectorAll('.cards-container');
const categoryFilter = document.getElementById('category-filter');
const clearFilterBtn = document.getElementById('clear-filter');
const addCardBtn = document.getElementById('add-card-btn');
const darkModeToggle = document.getElementById('dark-mode-toggle');
const modal = document.getElementById('add-card-modal');
const closeModalBtn = document.getElementById('close-modal');
const addCardForm = document.getElementById('add-card-form');

// ===============================
// LocalStorage Management
// ===============================
function saveToLocalStorage() {
    try {
        localStorage.setItem('kanban-cards', JSON.stringify(cards));
    } catch (error) {
        console.error('Failed to save to localStorage:', error);
    }
}

function loadFromLocalStorage() {
    try {
        const saved = localStorage.getItem('kanban-cards');
        if (saved) {
            cards = JSON.parse(saved);
            // Add default values for missing fields (for backwards compatibility)
            cards = cards.map(card => ({
                ...card,
                priority: card.priority || 'medium',
                category: card.category || 'development', // default category
                dueDate: card.dueDate || null
            }));
            renderAllCards();
        }
    } catch (error) {
        console.error('Failed to load from localStorage:', error);
    }
}

// ===============================
// Dark Mode Management
// ===============================
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('kanban-dark-mode', isDarkMode);
    updateDarkModeIcon(isDarkMode);
}

function loadDarkModePreference() {
    const isDarkMode = localStorage.getItem('kanban-dark-mode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
        updateDarkModeIcon(true);
    }
}

function updateDarkModeIcon(isDarkMode) {
    const moonIcon = darkModeToggle.querySelector('.icon-moon');
    const sunIcon = darkModeToggle.querySelector('.icon-sun');
    if (isDarkMode) {
        moonIcon.classList.add('hidden');
        sunIcon.classList.remove('hidden');
    } else {
        moonIcon.classList.remove('hidden');
        sunIcon.classList.add('hidden');
    }
}

// ===============================
// Card Management
// ===============================
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function createCardElement(card) {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.draggable = true;
    cardEl.dataset.cardId = card.id;
    cardEl.dataset.category = card.category;
    cardEl.dataset.priority = card.priority;

    const formattedDate = new Date(card.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
    });

    const dueDateElement = card.dueDate
        ? `<div class="card-due-date ${isOverdue(card.dueDate, card.status) ? 'overdue' : ''}">Due: ${formatDate(card.dueDate)}</div>`
        : '';

    cardEl.innerHTML = `
        <div class="card-header">
            <h3 class="card-title">${escapeHtml(card.title)}</h3>
            <div class="card-badges">
                <span class="card-category">${capitalizeFirst(card.category)}</span>
                <span class="card-priority">${capitalizeFirst(card.priority)}</span>
            </div>
        </div>
        ${card.description ? `<p class="card-description">${escapeHtml(card.description)}</p>` : ''}
        ${dueDateElement}
        <div class="card-footer">
            <span class="card-id">ID: ${card.id}</span>
            <button class="btn-delete" title="Delete card">&times;</button>
        </div>
    `;

    // Delete button event
    const deleteBtn = cardEl.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => deleteCard(card.id));

    // Drag events
    cardEl.addEventListener('dragstart', handleDragStart);
    cardEl.addEventListener('dragend', handleDragEnd);

    return cardEl;
}

function addCard(cardData) {
    const card = {
        id: generateId(),
        title: cardData.title.trim(),
        description: cardData.description.trim(),
        category: cardData.category,
        priority: cardData.priority,
        dueDate: cardData.dueDate || null,
        status: cardData.status,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };

    cards.push(card);
    saveToLocalStorage();
    renderAllCards();

    // Reset form and close modal
    addCardForm.reset();
    closeModal();

    return card;
}

function deleteCard(cardId) {
    if (confirm('Are you sure you want to delete this card?')) {
        cards = cards.filter(c => c.id !== cardId);
        saveToLocalStorage();
        renderAllCards();
    }
}

function updateCardStatus(cardId, newStatus) {
    const card = cards.find(c => c.id === cardId);
    if (card) {
        card.status = newStatus;
        card.updatedAt = new Date().toISOString();
        saveToLocalStorage();
    }
}

// ===============================
// Rendering
// ===============================
function renderAllCards() {
    // Clear all containers
    cardsContainers.forEach(container => {
        container.innerHTML = '';
    });

    // Filter cards based on current filter
    const filteredCards = currentFilter === 'all'
        ? cards
        : cards.filter(card => card.category === currentFilter);

    // Render cards into appropriate columns
    filteredCards.forEach(card => {
        const container = document.querySelector(`[data-column="${card.status}"]`);
        if (container) {
            const cardEl = createCardElement(card);
            container.appendChild(cardEl);
        }
    });

    // Show empty state for columns with no cards
    cardsContainers.forEach(container => {
        const status = container.dataset.column;
        const cardsInColumn = filteredCards.filter(card => card.status === status);

        if (cardsInColumn.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.innerHTML = `
                <div class="empty-state-icon">📋</div>
                <div class="empty-state-text">No tasks here yet</div>
                <div class="empty-state-hint">Drag cards here or add a new one</div>
            `;
            container.appendChild(emptyState);
        }
    });

    updateCardCounts();
}

function updateCardCounts() {
    document.querySelectorAll('.column').forEach(column => {
        const status = column.dataset.status;
        const filteredCards = currentFilter === 'all'
            ? cards
            : cards.filter(card => card.category === currentFilter);
        const count = filteredCards.filter(c => c.status === status).length;
        column.querySelector('.card-count').textContent = count;
    });
}

// ===============================
// Filtering
// ===============================
function setFilter(category) {
    currentFilter = category;
    categoryFilter.value = category;
    renderAllCards();
}

function clearFilter() {
    setFilter('all');
}

// ===============================
// Drag and Drop
// ===============================
let draggedCard = null;

function handleDragStart(e) {
    draggedCard = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    // Set drag image
    setTimeout(() => this.style.opacity = '0.5', 0);
}

function handleDragEnd() {
    this.classList.remove('dragging');
    this.style.opacity = '1';
    draggedCard = null;

    // Remove drag-over class from all containers
    cardsContainers.forEach(container => {
        container.classList.remove('drag-over');
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';

    const container = e.currentTarget;
    container.classList.add('drag-over');

    // Find the card we're hovering over
    const afterElement = getDragAfterElement(container, e.clientY, e.clientX);
    const draggable = document.querySelector('.dragging');

    if (afterElement == null) {
        container.appendChild(draggable);
    } else {
        container.insertBefore(draggable, afterElement);
    }
}

function handleDragLeave(e) {
    const container = e.currentTarget;
    container.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const container = e.currentTarget;
    container.classList.remove('drag-over');

    if (draggedCard) {
        const newStatus = container.dataset.column;
        const cardId = draggedCard.dataset.cardId;
        updateCardStatus(cardId, newStatus);

        // Animate the card to its new position
        const draggable = document.querySelector('.dragging');
        if (draggable) {
            container.appendChild(draggable);
        }

        updateCardCounts();
    }
}

function getDragAfterElement(container, y, x) {
    const draggableElements = [...container.querySelectorAll('.card:not(.dragging)')];

    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.y - box.height / 2;
        const offsetX = x - box.x - box.width / 2;

        // Prioritize vertical alignment over horizontal
        if (offset < 0 && offset > closest.offset) {
            return { offset: offset, element: child };
        }
        return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

// ===============================
// Modal Management
// ===============================
function openModal() {
    modal.classList.remove('hidden');
    document.getElementById('card-title').focus();
}

function closeModal() {
    modal.classList.add('hidden');
    addCardForm.reset();
}

// ===============================
// Utility Functions
// ===============================
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function capitalizeFirst(string) {
    if (!string) return '';
    return string.charAt(0).toUpperCase() + string.slice(1);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

function isOverdue(dueDate, status) {
    if (status === 'done') return false;
    const due = new Date(dueDate);
    const today = new Date();
    // Reset time for accurate date comparison
    due.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return due < today;
}

// ===============================
// Event Listeners
// ===============================
document.addEventListener('DOMContentLoaded', () => {
    // Load saved data
    loadFromLocalStorage();

    // Filter events
    categoryFilter.addEventListener('change', (e) => setFilter(e.target.value));
    clearFilterBtn.addEventListener('click', clearFilter);

    // Dark mode toggle
    darkModeToggle.addEventListener('click', toggleDarkMode);
    loadDarkModePreference();

    // Modal events
    addCardBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Form submission
    addCardForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const dueDateInput = document.getElementById('card-due-date');
        const formData = {
            title: document.getElementById('card-title').value,
            description: document.getElementById('card-description').value,
            category: document.getElementById('card-category').value,
            priority: document.getElementById('card-priority').value,
            dueDate: dueDateInput.value || null,
            status: document.getElementById('card-status').value
        };

        addCard(formData);
        dueDateInput.value = ''; // Reset date input
    });

    // Drag and drop events on containers
    cardsContainers.forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('dragleave', handleDragLeave);
        container.addEventListener('drop', handleDrop);
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal) {
            closeModal();
        }
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault();
            openModal();
        }
    });
});

// ===============================
// Export for testing (if needed)
// ===============================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        cards,
        addCard,
        deleteCard,
        updateCardStatus,
        setFilter,
        clearFilter,
        escapeHtml,
        capitalizeFirst
    };
}
