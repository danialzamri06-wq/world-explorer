// itinerary.js - Complete CRUD implementation with file system storage
const $ = s => document.querySelector(s);

// DOM elements
const countryInput = $('#countryInput');
const dateInput = $('#dateInput');
const planInput = $('#planInput');
const saveBtn = $('.save');
const newBtn = $('.new');
const viewBtn = $('.view');
const deleteBtn = $('.delete');
const itinerariesContainer = $('#itinerariesContainer');

const urlParams = new URLSearchParams(window.location.search);
const preCountry = urlParams.get('country') || '';

// Helper functions
const uid = () => 'i' + Date.now() + Math.floor(Math.random() * 999);

// Modal functions
function createModal() {
    const modalHTML = `
        <div id="itineraryModal" class="modal" style="display: none;">
            <div class="modal-content">
                <div class="modal-header">
                    <h3 id="modalTitle">Itinerary Details</h3>
                    <span class="close-btn">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="itinerary-details">
                        <div class="detail-section">
                            <h4>Travel Information</h4>
                            <div class="detail-grid">
                                <div class="detail-item">
                                    <strong>Country:</strong>
                                    <span id="modalCountry"></span>
                                </div>
                                <div class="detail-item">
                                    <strong>Travel Date:</strong>
                                    <span id="modalDate"></span>
                                </div>
                                <div class="detail-item">
                                    <strong>Created:</strong>
                                    <span id="modalCreated"></span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="detail-section">
                            <h4>Travel Plan</h4>
                            <div class="plan-content" id="modalPlan"></div>
                        </div>
                        
                        <div class="detail-section" id="countryInfoSection" style="display: none;">
                            <h4>Country Information</h4>
                            <div class="country-details" id="modalCountryInfo"></div>
                        </div>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="close-modal">Close</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    // Add event listeners for modal
    $('#itineraryModal .close-btn').addEventListener('click', closeModal);
    $('#itineraryModal .close-modal').addEventListener('click', closeModal);
    $('#itineraryModal').addEventListener('click', (e) => {
        if (e.target.id === 'itineraryModal') closeModal();
    });
}

function openModal() {
    const modal = $('#itineraryModal');
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = $('#itineraryModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

function formatCountryInfo(countryData) {
    if (!countryData) return '';
    
    return `
        <div class="country-grid">
            <div class="country-flag">
                <img src="${countryData.flag}" alt="${countryData.name} flag" style="max-width: 120px; border-radius: 6px;">
            </div>
            <div class="country-details-grid">
                <div class="country-detail-item">
                    <strong>Official Name:</strong>
                    <span>${countryData.official || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Capital:</strong>
                    <span>${countryData.capital || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Population:</strong>
                    <span>${countryData.population || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Area:</strong>
                    <span>${countryData.area ? countryData.area.toLocaleString() + ' km²' : 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Region:</strong>
                    <span>${countryData.region || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Subregion:</strong>
                    <span>${countryData.subregion || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Languages:</strong>
                    <span>${countryData.languages || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Timezones:</strong>
                    <span>${countryData.timezones || 'N/A'}</span>
                </div>
                <div class="country-detail-item">
                    <strong>Location:</strong>
                    <span>${countryData.latlng || 'N/A'}</span>
                </div>
            </div>
        </div>
        <div class="map-links" style="margin-top: 15px;">
            <a href="${countryData.googleMaps || '#'}" target="_blank" class="muted-link">View on Google Maps</a> • 
            <a href="${countryData.openStreet || '#'}" target="_blank" class="muted-link">OpenStreetMap</a>
        </div>
    `;
}

// Load itineraries from file system
async function loadItineraries() {
    try {
        if (window.electronAPI) {
            return await window.electronAPI.readItineraries();
        } else {
            // Fallback to localStorage for development
            const stored = localStorage.getItem('worldExplorer_itineraries');
            return stored ? JSON.parse(stored) : [];
        }
    } catch (error) {
        console.error('Error loading itineraries:', error);
        return [];
    }
}

// Save itineraries to file system
async function saveItineraries(itineraries) {
    try {
        if (window.electronAPI) {
            const result = await window.electronAPI.writeItineraries(itineraries);
            return result.success;
        } else {
            // Fallback to localStorage for development
            localStorage.setItem('worldExplorer_itineraries', JSON.stringify(itineraries));
            return true;
        }
    } catch (error) {
        console.error('Error saving itineraries:', error);
        return false;
    }
}

// Render itinerary list
async function renderItineraries() {
    const itineraries = await loadItineraries();
    const filtered = preCountry 
        ? itineraries.filter(i => i.country.toLowerCase().includes(preCountry.toLowerCase()))
        : itineraries;

    if (filtered.length === 0) {
        itinerariesContainer.innerHTML = `
            <div style="text-align: center; padding: 40px; color: var(--text-light);">
                No travel itineraries found. Create your first itinerary to start planning your adventures!
            </div>
        `;
        return;
    }

    itinerariesContainer.innerHTML = filtered.map(item => `
        <div class="itin" data-id="${item.id}">
            <div class="itin-content">
                <div>
                    <span class="itin-country">${item.country}</span>
                    <span class="itin-date">• ${formatDate(item.date)}</span>
                </div>
                <div class="itin-meta">${item.plan.slice(0, 120)}${item.plan.length > 120 ? '...' : ''}</div>
            </div>
            <div class="actions">
                <button class="view" data-id="${item.id}">View Details</button>
                <button class="edit" data-id="${item.id}">Edit</button>
                <button class="delete" data-id="${item.id}">Delete</button>
            </div>
        </div>
    `).join('');

    // Attach event listeners
    attachItineraryEventListeners();
}

// Format date for display
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric' 
    });
}

// Format creation date
function formatCreatedDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Attach event listeners to itinerary actions
function attachItineraryEventListeners() {
    // View button - Open modal with details
    itinerariesContainer.querySelectorAll('.view').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            const itineraries = await loadItineraries();
            const item = itineraries.find(x => x.id === id);
            
            if (!item) {
                showMessage('Itinerary not found', 'error');
                return;
            }

            // Populate modal with itinerary data
            $('#modalTitle').textContent = `Travel Itinerary - ${item.country}`;
            $('#modalCountry').textContent = item.country;
            $('#modalDate').textContent = formatDate(item.date);
            $('#modalCreated').textContent = item.createdAt ? formatCreatedDate(item.createdAt) : 'Unknown';
            $('#modalPlan').textContent = item.plan;

            // Load and display country information
            const countryInfo = localStorage.getItem(`countryInfo:${item.country}`);
            const countryInfoSection = $('#countryInfoSection');
            const modalCountryInfo = $('#modalCountryInfo');

            if (countryInfo) {
                try {
                    const countryData = JSON.parse(countryInfo);
                    modalCountryInfo.innerHTML = formatCountryInfo(countryData);
                    countryInfoSection.style.display = 'block';
                } catch (e) {
                    console.error('Error parsing country info:', e);
                    modalCountryInfo.innerHTML = '<p>Country information not available.</p>';
                    countryInfoSection.style.display = 'block';
                }
            } else {
                modalCountryInfo.innerHTML = '<p>No saved country information available. Search for this country first to see detailed information.</p>';
                countryInfoSection.style.display = 'block';
            }

            // Open the modal
            openModal();
        });
    });

    // Edit button
    itinerariesContainer.querySelectorAll('.edit').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            const itineraries = await loadItineraries();
            const item = itineraries.find(x => x.id === id);
            
            if (!item) {
                showMessage('Itinerary not found', 'error');
                return;
            }

            // Populate form for editing
            countryInput.value = item.country;
            dateInput.value = item.date;
            planInput.value = item.plan;
            saveBtn.dataset.editId = id;
            
            // Scroll to form
            window.scrollTo({ top: 0, behavior: 'smooth' });
            showMessage('Editing itinerary. Make your changes and click Save.', 'info');
        });
    });

    // Delete button
    itinerariesContainer.querySelectorAll('.delete').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = e.target.dataset.id;
            
            if (!confirm('Are you sure you want to delete this itinerary? This action cannot be undone.')) {
                return;
            }

            const itineraries = await loadItineraries();
            const updatedItineraries = itineraries.filter(x => x.id !== id);
            const success = await saveItineraries(updatedItineraries);
            
            if (success) {
                showMessage('Itinerary deleted successfully', 'success');
                await renderItineraries();
                clearForm();
            } else {
                showMessage('Failed to delete itinerary', 'error');
            }
        });
    });
}

// Show message to user
function showMessage(message, type = 'info') {
    // Remove existing message
    const existingMessage = document.querySelector('.user-message');
    if (existingMessage) {
        existingMessage.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `user-message ${type}`;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        max-width: 400px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: slideIn 0.3s ease;
    `;

    if (type === 'success') {
        messageDiv.style.background = '#2C5530';
    } else if (type === 'error') {
        messageDiv.style.background = '#E53E3E';
    } else if (type === 'info') {
        messageDiv.style.background = '#4A5568';
    }

    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);

    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (messageDiv.parentNode) {
            messageDiv.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => messageDiv.remove(), 300);
        }
    }, 5000);
}

// Clear form
function clearForm() {
    countryInput.value = '';
    dateInput.value = '';
    planInput.value = '';
    if (saveBtn.dataset.editId) {
        delete saveBtn.dataset.editId;
    }
}

// Initialize
async function init() {
    // Create modal first
    createModal();
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;

    // Pre-fill country if provided in URL
    if (preCountry) {
        countryInput.value = decodeURIComponent(preCountry);
    }

    // Load and render itineraries
    await renderItineraries();

    // Event listeners
    saveBtn.addEventListener('click', saveItinerary);
    newBtn.addEventListener('click', () => {
        clearForm();
        showMessage('Create a new itinerary', 'info');
    });

    viewBtn.addEventListener('click', () => {
        if (!countryInput.value.trim()) {
            showMessage('Please enter a country name to view information', 'error');
            return;
        }
        window.location.href = `index.html?focus=${encodeURIComponent(countryInput.value.trim())}`;
    });

    deleteBtn.addEventListener('click', async () => {
        if (!saveBtn.dataset.editId) {
            showMessage('No itinerary selected for deletion. Please edit an existing itinerary first.', 'error');
            return;
        }

        if (!confirm('Are you sure you want to delete the current itinerary?')) {
            return;
        }

        const itineraries = await loadItineraries();
        const updatedItineraries = itineraries.filter(x => x.id !== saveBtn.dataset.editId);
        const success = await saveItineraries(updatedItineraries);
        
        if (success) {
            showMessage('Itinerary deleted successfully', 'success');
            await renderItineraries();
            clearForm();
        } else {
            showMessage('Failed to delete itinerary', 'error');
        }
    });
}

// Save itinerary function
async function saveItinerary() {
    const country = countryInput.value.trim();
    const date = dateInput.value;
    const plan = planInput.value.trim();

    // Validation
    if (!country) {
        showMessage('Please enter a country name', 'error');
        return;
    }

    if (!date) {
        showMessage('Please select a travel date', 'error');
        return;
    }

    if (!plan) {
        showMessage('Please enter your travel plans', 'error');
        return;
    }

    const itineraries = await loadItineraries();
    const editId = saveBtn.dataset.editId;

    if (editId) {
        // Update existing itinerary
        const index = itineraries.findIndex(x => x.id === editId);
        if (index > -1) {
            itineraries[index] = { ...itineraries[index], country, date, plan };
            delete saveBtn.dataset.editId;
            showMessage('Itinerary updated successfully', 'success');
        }
    } else {
        // Create new itinerary
        const newItinerary = {
            id: uid(),
            country,
            date,
            plan,
            createdAt: new Date().toISOString()
        };
        itineraries.unshift(newItinerary);
        showMessage('New itinerary created successfully', 'success');
    }

    const success = await saveItineraries(itineraries);
    
    if (success) {
        await renderItineraries();
        if (!editId) {
            clearForm();
        }
    } else {
        showMessage('Failed to save itinerary', 'error');
    }
}

// Add only the necessary animations
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', init);