let globalSearchTimeout;

document.addEventListener('DOMContentLoaded', () => {
    const globalSearchInput = document.getElementById('globalSearch');
    const searchResults = document.getElementById('searchResults');

    if (globalSearchInput) {
        globalSearchInput.addEventListener('input', (e) => {
            const query = e.target.value.trim();
            clearTimeout(globalSearchTimeout);

            if (query.length < 2) {
                hideSearchResults();
                return;
            }

            globalSearchTimeout = setTimeout(() => {
                performGlobalSearch(query);
            }, 300);
        });

        // Close search results when clicking outside
        document.addEventListener('click', (e) => {
            if (!globalSearchInput.contains(e.target) && !searchResults.contains(e.target)) {
                hideSearchResults();
            }
        });
    }
});

async function performGlobalSearch(query) {
    const searchResults = document.getElementById('searchResults');
    if (!searchResults) return;

    try {
        // We might want a dedicated global search endpoint, or just search both and combine
        // For now, let's assume there is a /search endpoint that returns { users: [], licenses: [] }
        const data = await api.get(`/search?q=${encodeURIComponent(query)}`);
        
        searchResults.innerHTML = '';
        searchResults.classList.remove('hidden');

        let hasResults = false;

        if (data.users && data.users.length > 0) {
            hasResults = true;
            const header = document.createElement('div');
            header.className = 'search-section-header';
            header.textContent = 'Users';
            searchResults.appendChild(header);

            data.users.forEach(user => {
                const div = document.createElement('div');
                div.className = 'search-result-item';
                div.innerHTML = `
                    <div class="search-result-title">${user.username}</div>
                    <div class="search-result-meta">ID: ${user.id} | HWID: ${user.hwid || 'N/A'}</div>
                `;
                div.onclick = () => {
                    window.location.href = `users.html?search=${encodeURIComponent(user.username)}`;
                };
                searchResults.appendChild(div);
            });
        }

        if (data.licenses && data.licenses.length > 0) {
            hasResults = true;
            const header = document.createElement('div');
            header.className = 'search-section-header';
            header.textContent = 'Licenses';
            searchResults.appendChild(header);

            data.licenses.forEach(lic => {
                const div = document.createElement('div');
                div.className = 'search-result-item';
                div.innerHTML = `
                    <div class="search-result-title">${lic.license_key}</div>
                    <div class="search-result-meta">${lic.product} | ${lic.duration}</div>
                `;
                div.onclick = () => {
                    window.location.href = `licenses.html?search=${encodeURIComponent(lic.license_key)}`;
                };
                searchResults.appendChild(div);
            });
        }

        if (!hasResults) {
            searchResults.innerHTML = '<div style="padding: 1rem; color: var(--text-muted);">No results found</div>';
        }

    } catch (err) {
        console.error('Global search failed', err);
    }
}

function hideSearchResults() {
    const searchResults = document.getElementById('searchResults');
    if (searchResults) {
        searchResults.classList.add('hidden');
    }
}

// Add styles for search results to style.css or append here
const style = document.createElement('style');
style.textContent = `
    .search-results {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        margin-top: 0.5rem;
        box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
        max-height: 400px;
        overflow-y: auto;
        z-index: 100;
    }
    .search-section-header {
        padding: 0.5rem 1rem;
        background: #f8fafc;
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--text-muted);
        border-bottom: 1px solid var(--border-color);
    }
    .search-result-item {
        padding: 0.75rem 1rem;
        cursor: pointer;
        border-bottom: 1px solid var(--border-color);
    }
    .search-result-item:hover {
        background: #f1f5f9;
    }
    .search-result-title {
        font-weight: 600;
        font-size: 0.875rem;
    }
    .search-result-meta {
        font-size: 0.75rem;
        color: var(--text-muted);
    }
`;
document.head.appendChild(style);
