// Data storage (in real app, this would be a database)
let lostItems = [];
let foundItems = [];
let claims = [];
let currentClaimItem = null;

// Navigation
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    if (sectionId === 'browse') {
        displayItems();
    } else if (sectionId === 'admin') {
        updateAdminStats();
        displayAdminItems();
    } else if (sectionId === 'home') {
        updateStats();
    }
}

// Form Event Listeners
function initializeFormListeners() {
    // Lost Item Form
    document.getElementById('lostItemForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        const item = {
            id: Date.now() + Math.random(),
            type: 'lost',
            name: document.getElementById('lostItemName').value,
            category: document.getElementById('lostCategory').value,
            description: document.getElementById('lostDescription').value,
            location: document.getElementById('lostLocation').value,
            date: document.getElementById('lostDate').value,
            contactEmail: document.getElementById('lostContactEmail').value,
            contactPhone: document.getElementById('lostContactPhone').value,
            reward: document.getElementById('lostReward').value,
            status: 'active',
            dateReported: new Date().toISOString()
        };
        
        foundItems.push(item);
        document.getElementById('foundSuccess').style.display = 'block';
        this.reset();
        
        setTimeout(() => {
            document.getElementById('foundSuccess').style.display = 'none';
        }, 3000);
        
        updateStats();
    });

    // Claim Form
    document.getElementById('claimForm').addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (!currentClaimItem) return;
        
        const claim = {
            id: Date.now() + Math.random(),
            itemId: currentClaimItem.id,
            itemName: currentClaimItem.name,
            reason: document.getElementById('claimReason').value,
            claimerEmail: document.getElementById('claimEmail').value,
            claimerPhone: document.getElementById('claimPhone').value,
            status: 'pending',
            dateSubmitted: new Date().toISOString()
        };
        
        claims.push(claim);
        
        alert('Your claim has been submitted! The person who reported the item will be contacted.');
        closeClaimModal();
        this.reset();
        
        updateStats();
    });

    // Quick Search Enter Key Handler
    document.getElementById('quickSearch').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            quickSearch();
        }
    });
}

// Display items
function displayItems() {
    const grid = document.getElementById('itemsGrid');
    const allItems = [...lostItems, ...foundItems];
    
    if (allItems.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #718096; grid-column: 1/-1;">No items found. Be the first to report a lost or found item!</p>';
        return;
    }
    
    grid.innerHTML = allItems.map(item => 
        `<div class="item-card">
            <div class="item-image">
                ${getCategoryIcon(item.category)}
            </div>
            <div class="item-title">${item.name}</div>
            <div class="item-location">📍 ${item.location}</div>
            <div class="item-date">${formatDate(item.date)} • ${item.type === 'lost' ? 'Lost' : 'Found'}</div>
            <p style="color: #718096; margin-bottom: 1rem;">${item.description.substring(0, 100)}${item.description.length > 100 ? '...' : ''}</p>
            <button class="btn ${item.type === 'lost' ? '' : 'btn-secondary'}" onclick="openClaimModal('${item.id}')">
                ${item.type === 'lost' ? 'I Found This' : 'This Is Mine'}
            </button>
        </div>`
    ).join('');
}

// Filter items
function applyFilters() {
    const categoryFilter = document.getElementById('filterCategory').value;
    const typeFilter = document.getElementById('filterType').value;
    const locationFilter = document.getElementById('filterLocation').value.toLowerCase();
    const keywordFilter = document.getElementById('filterKeywords').value.toLowerCase();
    
    let filteredItems = [...lostItems, ...foundItems];
    
    if (categoryFilter) {
        filteredItems = filteredItems.filter(item => item.category === categoryFilter);
    }
    
    if (typeFilter) {
        filteredItems = filteredItems.filter(item => item.type === typeFilter);
    }
    
    if (locationFilter) {
        filteredItems = filteredItems.filter(item => 
            item.location.toLowerCase().includes(locationFilter)
        );
    }
    
    if (keywordFilter) {
        filteredItems = filteredItems.filter(item => 
            item.name.toLowerCase().includes(keywordFilter) ||
            item.description.toLowerCase().includes(keywordFilter)
        );
    }
    
    displayFilteredItems(filteredItems);
}

function displayFilteredItems(items) {
    const grid = document.getElementById('itemsGrid');
    
    if (items.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #718096; grid-column: 1/-1;">No items match your search criteria.</p>';
        return;
    }
    
    grid.innerHTML = items.map(item => 
        `<div class="item-card">
            <div class="item-image">
                ${getCategoryIcon(item.category)}
            </div>
            <div class="item-title">${item.name}</div>
            <div class="item-location">📍 ${item.location}</div>
            <div class="item-date">${formatDate(item.date)} • ${item.type === 'lost' ? 'Lost' : 'Found'}</div>
            <p style="color: #718096; margin-bottom: 1rem;">${item.description.substring(0, 100)}${item.description.length > 100 ? '...' : ''}</p>
            <button class="btn ${item.type === 'lost' ? '' : 'btn-secondary'}" onclick="openClaimModal('${item.id}')">
                ${item.type === 'lost' ? 'I Found This' : 'This Is Mine'}
            </button>
        </div>`
    ).join('');
}

// Quick search from home page
function quickSearch() {
    const searchTerm = document.getElementById('quickSearch').value.toLowerCase();
    if (!searchTerm) return;
    
    showSection('browse');
    document.getElementById('filterKeywords').value = searchTerm;
    applyFilters();
}

// Filter by category from home page
function filterByCategory(category) {
    showSection('browse');
    document.getElementById('filterCategory').value = category;
    applyFilters();
}

// Claim modal functions
function openClaimModal(itemId) {
    currentClaimItem = [...lostItems, ...foundItems].find(item => item.id == itemId);
    document.getElementById('claimModal').style.display = 'block';
}

function closeClaimModal() {
    document.getElementById('claimModal').style.display = 'none';
    currentClaimItem = null;
}

// Utility functions
function getCategoryIcon(category) {
    const icons = {
        'Electronics': '📱',
        'Clothing': '👕',
        'Documents': '📄',
        'Accessories': '👜',
        'Keys': '🔑',
        'Other': '❓'
    };
    return icons[category] || '❓';
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric' 
    });
}

function updateStats() {
    const totalItems = lostItems.length + foundItems.length;
    const itemsReturned = lostItems.filter(item => item.status === 'returned').length + 
                        foundItems.filter(item => item.status === 'returned').length;
    const activeSearches = lostItems.filter(item => item.status === 'active').length;
    
    document.getElementById('totalItems').textContent = totalItems;
    document.getElementById('itemsReturned').textContent = itemsReturned;
    document.getElementById('activeSearches').textContent = activeSearches;
}

// Admin functions
function updateAdminStats() {
    const totalLost = lostItems.length;
    const totalFound = foundItems.length;
    const totalReturned = lostItems.filter(item => item.status === 'returned').length + 
                        foundItems.filter(item => item.status === 'returned').length;
    const pendingClaims = claims.filter(claim => claim.status === 'pending').length;
    
    document.getElementById('adminTotalLost').textContent = totalLost;
    document.getElementById('adminTotalFound').textContent = totalFound;
    document.getElementById('adminTotalReturned').textContent = totalReturned;
    document.getElementById('adminPendingClaims').textContent = pendingClaims;
}

function displayAdminItems() {
    const grid = document.getElementById('adminItemsGrid');
    const allItems = [...lostItems, ...foundItems].sort((a, b) => 
        new Date(b.dateReported) - new Date(a.dateReported)
    );
    
    if (allItems.length === 0) {
        grid.innerHTML = '<p style="text-align: center; color: #718096; grid-column: 1/-1;">No items to display.</p>';
        return;
    }
    
    grid.innerHTML = allItems.slice(0, 12).map(item => 
        `<div class="item-card">
            <div class="item-image">
                ${getCategoryIcon(item.category)}
            </div>
            <div class="item-title">${item.name}</div>
            <div class="item-location">📍 ${item.location}</div>
            <div class="item-date">${formatDate(item.date)} • ${item.type === 'lost' ? 'Lost' : 'Found'}</div>
            <p style="color: #718096; margin-bottom: 1rem;">${item.description.substring(0, 80)}${item.description.length > 80 ? '...' : ''}</p>
            <div style="display: flex; gap: 0.5rem;">
                <button class="btn" onclick="markAsReturned('${item.id}')" style="font-size: 0.8rem; padding: 8px 12px;">
                    Mark Returned
                </button>
                <button class="btn btn-secondary" onclick="deleteItem('${item.id}')" style="font-size: 0.8rem; padding: 8px 12px; background: #e53e3e;">
                    Delete
                </button>
            </div>
        </div>`
    ).join('');
}

function markAsReturned(itemId) {
    const lostItem = lostItems.find(item => item.id == itemId);
    const foundItem = foundItems.find(item => item.id == itemId);
    
    if (lostItem) {
        lostItem.status = 'returned';
    } else if (foundItem) {
        foundItem.status = 'returned';
    }
    
    updateAdminStats();
    displayAdminItems();
    alert('Item marked as returned successfully!');
}

function deleteItem(itemId) {
    if (confirm('Are you sure you want to delete this item?')) {
        lostItems = lostItems.filter(item => item.id != itemId);
        foundItems = foundItems.filter(item => item.id != itemId);
        
        updateAdminStats();
        displayAdminItems();
        alert('Item deleted successfully!');
    }
}

function generateReport() {
    const report = {
        totalLostItems: lostItems.length,
        totalFoundItems: foundItems.length,
        totalClaims: claims.length,
        itemsByCategory: {},
        recentActivity: [...lostItems, ...foundItems].slice(-10)
    };
    
    // Count items by category
    [...lostItems, ...foundItems].forEach(item => {
        report.itemsByCategory[item.category] = (report.itemsByCategory[item.category] || 0) + 1;
    });
    
    console.log('Generated Report:', report);
    alert('Report generated! Check the browser console for details.');
}

function exportData() {
    const data = {
        lostItems: lostItems,
        foundItems: foundItems,
        claims: claims,
        exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], {type: 'application/json'});
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lost_found_data.json';
    link.click();
    
    URL.revokeObjectURL(url);
}

function clearOldItems() {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const initialCount = lostItems.length + foundItems.length;
    
    lostItems = lostItems.filter(item => new Date(item.dateReported) > thirtyDaysAgo);
    foundItems = foundItems.filter(item => new Date(item.dateReported) > thirtyDaysAgo);
    
    const finalCount = lostItems.length + foundItems.length;
    const removedCount = initialCount - finalCount;
    
    updateAdminStats();
    displayAdminItems();
    alert(`Removed ${removedCount} items older than 30 days.`);
}

// Initialize with sample data
function initializeSampleData() {
    const sampleLostItems = [
        {
            id: 1,
            type: 'lost',
            name: 'iPhone 13 Pro',
            category: 'Electronics',
            description: 'Blue iPhone 13 Pro with a clear case. Has a small crack on the top left corner.',
            location: 'Student Center',
            date: '2025-07-25',
            contactEmail: 'student@university.edu',
            contactPhone: '555-0123',
            reward: '$50 reward offered',
            status: 'active',
            dateReported: '2025-07-26T10:00:00Z'
        },
        {
            id: 2,
            type: 'lost',
            name: 'Black Leather Wallet',
            category: 'Accessories',
            description: 'Black leather wallet with university ID, driver license, and credit cards.',
            location: 'Library Parking Lot',
            date: '2025-07-20',
            contactEmail: 'john.doe@email.com',
            contactPhone: '555-0456',
            reward: '',
            status: 'active',
            dateReported: '2025-07-21T14:30:00Z'
        }
    ];
    
    const sampleFoundItems = [
        {
            id: 3,
            type: 'found',
            name: 'Red Backpack',
            category: 'Accessories',
            description: 'Red JanSport backpack with textbooks and notebooks inside. Found near the gym.',
            location: 'Recreation Center',
            date: '2025-07-28',
            contactEmail: 'finder@university.edu',
            contactPhone: '555-0789',
            status: 'active',
            dateReported: '2025-07-28T16:45:00Z'
        },
        {
            id: 4,
            type: 'found',
            name: 'Car Keys',
            category: 'Keys',
            description: 'Set of car keys with a Honda keychain and gym membership card attached.',
            location: 'Cafeteria',
            date: '2025-07-30',
            contactEmail: 'goodsamaritan@email.com',
            contactPhone: '',
            status: 'active',
            dateReported: '2025-07-30T12:15:00Z'
        }
    ];
    
    lostItems.push(...sampleLostItems);
    foundItems.push(...sampleFoundItems);
}

// Initialize the application
document.addEventListener('DOMContentLoaded', function() {
    initializeSampleData();
    initializeFormListeners();
    updateStats();
    
    // Set default dates to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('lostDate').value = today;
    document.getElementById('foundDate').value = today;
});

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('claimModal');
    if (event.target === modal) {
        closeClaimModal();
    }
}
    // (Remove this entire block, as it is a duplicate and incomplete.)
    // The correct lost and found item form event listeners are already defined inside initializeFormListeners().