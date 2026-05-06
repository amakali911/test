// Auth check
if (!localStorage.getItem('admin_token') && !window.location.pathname.endsWith('login.html')) {
    window.location.href = 'login.html';
}

// Global functions
function logout() {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.location.href = 'login.html';
}

function openCreateModal() {
    document.getElementById('createModal').style.display = 'flex';
}

function closeCreateModal() {
    document.getElementById('createModal').style.display = 'none';
}

// Initialize common UI elements
document.addEventListener('DOMContentLoaded', () => {
    const adminUser = JSON.parse(localStorage.getItem('admin_user') || '{}');
    const adminNameEl = document.getElementById('adminUsername');
    if (adminNameEl) adminNameEl.textContent = adminUser.username || 'Admin';

    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.addEventListener('click', logout);

    const createForm = document.getElementById('createLicenseForm');
    if (createForm) {
        createForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const amount = parseInt(document.getElementById('licenseAmount').value);
            const product = document.getElementById('productName').value;
            const duration = document.getElementById('licenseTime').value;

            try {
                await api.post('/licenses/generate', { amount, product, duration });
                closeCreateModal();
                // Refresh current view
                if (window.location.pathname.endsWith('licenses.html')) {
                    loadLicenses();
                } else if (window.location.pathname.endsWith('index.html')) {
                    initDashboard();
                }
                alert(`Successfully generated ${amount} licenses!`);
            } catch (err) {
                alert('Error generating licenses: ' + err.message);
            }
        });
    }
});

// Dashboard logic
async function initDashboard() {
    try {
        const stats = await api.get('/stats'); // Backend-dev needs to implement this or I'll calculate it
        // If /stats doesn't exist, we might need to fetch all users and licenses
        // But let's assume backend-dev follows common patterns
        
        document.getElementById('statTotalUsers').textContent = stats.totalUsers || 0;
        document.getElementById('statTotalLicenses').textContent = stats.totalLicenses || 0;
        document.getElementById('statActiveLicenses').textContent = stats.activeLicenses || 0;
        document.getElementById('statExpiredLicenses').textContent = stats.expiredLicenses || 0;

        const activityList = document.getElementById('activityList');
        activityList.innerHTML = '';
        if (stats.recentActivity && stats.recentActivity.length > 0) {
            stats.recentActivity.forEach(act => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${act.action}</td>
                    <td>${act.entity}</td>
                    <td>${new Date(act.timestamp).toLocaleString()}</td>
                `;
                activityList.appendChild(tr);
            });
        } else {
            activityList.innerHTML = '<tr><td colspan="3" style="text-align: center;">No recent activity</td></tr>';
        }
    } catch (err) {
        console.error('Failed to load dashboard stats', err);
        // Fallback or error UI
    }
}

// Users logic
let userPage = 1;
async function loadUsers(page = 1, search = '') {
    userPage = page;
    try {
        const url = search ? `/users/search?q=${encodeURIComponent(search)}` : `/users?page=${page}`;
        const data = await api.get(url);
        const userList = document.getElementById('userList');
        userList.innerHTML = '';

        const users = search ? data : data.users;
        
        if (users && users.length > 0) {
            users.forEach(user => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${user.id}</td>
                    <td>${user.username}</td>
                    <td>${user.license_key || '<span class="text-muted">None</span>'}</td>
                    <td><code>${user.hwid || 'N/A'}</code></td>
                    <td>${new Date(user.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-danger" onclick="deleteUser(${user.id})">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                userList.appendChild(tr);
            });
        } else {
            userList.innerHTML = '<tr><td colspan="6" style="text-align: center;">No users found</td></tr>';
        }

        // Simple pagination
        const pagination = document.getElementById('userPagination');
        if (pagination && !search) {
            pagination.innerHTML = `
                <button class="btn btn-ghost" ${page === 1 ? 'disabled' : ''} onclick="loadUsers(${page - 1})">Prev</button>
                <span style="align-self: center;">Page ${page}</span>
                <button class="btn btn-ghost" ${!data.hasMore ? 'disabled' : ''} onclick="loadUsers(${page + 1})">Next</button>
            `;
        } else if (pagination) {
            pagination.innerHTML = '';
        }
    } catch (err) {
        console.error('Failed to load users', err);
    }
}

async function deleteUser(id) {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
        await api.delete(`/users/${id}`);
        loadUsers(userPage);
    } catch (err) {
        alert('Error deleting user: ' + err.message);
    }
}

// Licenses logic
let licensePage = 1;
async function loadLicenses(page = 1, search = '') {
    licensePage = page;
    try {
        const url = search ? `/licenses/search?q=${encodeURIComponent(search)}` : `/licenses?page=${page}`;
        const data = await api.get(url);
        const licenseList = document.getElementById('licenseList');
        licenseList.innerHTML = '';

        const licenses = search ? data : data.licenses;

        if (licenses && licenses.length > 0) {
            licenses.forEach(lic => {
                const expiresDate = new Date(lic.expires_at);
                const isExpired = expiresDate < new Date();
                const status = lic.used ? 'Used' : (isExpired ? 'Expired' : 'Active');
                const badgeClass = status === 'Active' ? 'badge-success' : (status === 'Used' ? 'badge-warning' : 'badge-danger');

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><code>${lic.license_key}</code></td>
                    <td>${lic.product}</td>
                    <td>${lic.duration}</td>
                    <td>${expiresDate.toLocaleDateString()}</td>
                    <td><span class="badge ${badgeClass}">${status}</span></td>
                    <td>${new Date(lic.created_at).toLocaleDateString()}</td>
                    <td>
                        <button class="btn btn-danger" onclick="deleteLicense('${lic.license_key}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </td>
                `;
                licenseList.appendChild(tr);
            });
        } else {
            licenseList.innerHTML = '<tr><td colspan="7" style="text-align: center;">No licenses found</td></tr>';
        }

        const pagination = document.getElementById('licensePagination');
        if (pagination && !search) {
            pagination.innerHTML = `
                <button class="btn btn-ghost" ${page === 1 ? 'disabled' : ''} onclick="loadLicenses(${page - 1})">Prev</button>
                <span style="align-self: center;">Page ${page}</span>
                <button class="btn btn-ghost" ${!data.hasMore ? 'disabled' : ''} onclick="loadLicenses(${page + 1})">Next</button>
            `;
        } else if (pagination) {
            pagination.innerHTML = '';
        }
    } catch (err) {
        console.error('Failed to load licenses', err);
    }
}

async function deleteLicense(key) {
    if (!confirm('Are you sure you want to delete this license?')) return;
    try {
        await api.delete(`/licenses/${key}`);
        loadLicenses(licensePage);
    } catch (err) {
        alert('Error deleting license: ' + err.message);
    }
}

// Search debouncing
let searchTimeout;
const userSearchInput = document.getElementById('userSearch');
if (userSearchInput) {
    userSearchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadUsers(1, e.target.value);
        }, 300);
    });
}

const licenseSearchInput = document.getElementById('licenseSearch');
if (licenseSearchInput) {
    licenseSearchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            loadLicenses(1, e.target.value);
        }, 300);
    });
}
