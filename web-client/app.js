// API Configuration
const BILLING_API = 'http://localhost:4001/graphql';
const PHARMACY_API = 'http://localhost:4002/graphql';
const PRESCRIPTION_API = 'http://localhost:4004/graphql';
const LOGIN_API = 'http://localhost:4003/graphql';
const HIS_GATEWAY_API = 'http://localhost:4000/graphql';

// Authentication Check
function checkAuth() {
    const token = localStorage.getItem('token');
    const admin = localStorage.getItem('admin');
    
    if (!token || !admin) {
        window.location.href = 'login.html';
        return false;
    }
    
    // Display admin info
    try {
        const adminData = JSON.parse(admin);
        document.getElementById('admin-name').textContent = adminData.fullName || adminData.username;
        document.getElementById('admin-role').textContent = adminData.role;
    } catch (error) {
        console.error('Error parsing admin data:', error);
    }
    
    return true;
}

// Logout function
function logout() {
    if (confirm('Yakin ingin keluar?')) {
        localStorage.removeItem('token');
        localStorage.removeItem('admin');
        localStorage.removeItem('remember');
        window.location.href = 'login.html';
    }
}

// Check authentication on page load
if (!checkAuth()) {
    throw new Error('Not authenticated');
}

// Tab Switching
function switchTab(tabName) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Remove active class from all buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('border-blue-600', 'text-blue-600');
        btn.classList.add('border-transparent', 'text-gray-600');
    });
    
    // Show selected tab
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to selected button
    const activeBtn = document.querySelector(`[data-tab="${tabName}"]`);
    activeBtn.classList.add('border-blue-600', 'text-blue-600');
    activeBtn.classList.remove('border-transparent', 'text-gray-600');
    
    // Load data for the tab
    if (tabName === 'dashboard') {
        loadDashboard();
    } else if (tabName === 'billing') {
        loadAllBills();
    } else if (tabName === 'pharmacy') {
        loadAllMedicines();
    } else if (tabName === 'prescriptions') {
        loadAllPrescriptions();
    }
}

// GraphQL Query Function
async function graphqlQuery(endpoint, query, variables = {}) {
    try {
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ query, variables })
        });
        
        const result = await response.json();
        
        if (result.errors) {
            throw new Error(result.errors[0].message);
        }
        
        return result.data;
    } catch (error) {
        console.error('GraphQL Error:', error);
        showNotification('Error: ' + error.message, 'error');
        throw error;
    }
}

// Notification System
function showNotification(message, type = 'success') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 px-6 py-4 rounded-lg shadow-lg text-white z-50 ${
        type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`;
    notification.innerHTML = `
        <div class="flex items-center space-x-2">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        </div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Dashboard Functions
async function loadDashboard() {
    try {
        // Load bills stats with full data
        const billsQuery = `query { getAllBills { id visitId patientId totalCost paymentStatus createdAt } }`;
        const billsData = await graphqlQuery(BILLING_API, billsQuery);
        let bills = billsData.getAllBills;
        
        document.getElementById('stat-bills').textContent = bills.length;
        document.getElementById('stat-pending').textContent = 
            bills.filter(b => b.paymentStatus === 'PENDING').length;
        
        // Load medicines stats
        const medicinesQuery = `query { getMedicines { id } }`;
        const medicinesData = await graphqlQuery(PHARMACY_API, medicinesQuery);
        document.getElementById('stat-medicines').textContent = medicinesData.getMedicines.length;
        
        // Load prescriptions stats
        const prescriptionsQuery = `query { getAllPrescriptions { id } }`;
        const prescriptionsData = await graphqlQuery(PRESCRIPTION_API, prescriptionsQuery);
        document.getElementById('stat-prescriptions').textContent = prescriptionsData.getAllPrescriptions.length;
        
        // Enrich recent bills with patient and visit info
        const recentBills = bills.slice(0, 5);
        const enrichedRecentBills = await Promise.all(recentBills.map(async (bill) => {
            try {
                // Fetch patient details
                const patientQuery = `query { pasiens { id nama nik } }`;
                const patientData = await graphqlQuery(HIS_GATEWAY_API, patientQuery);
                const patient = patientData.pasiens.find(p => p.id === bill.patientId);
                
                // Fetch visit details
                const visitQuery = `query { visitById(id: "${bill.visitId}") { id keluhan } }`;
                const visitData = await graphqlQuery(HIS_GATEWAY_API, visitQuery);
                const visit = visitData.visitById;
                
                return {
                    ...bill,
                    patientName: patient?.nama || 'Unknown',
                    visitPurpose: visit?.keluhan || 'Unknown'
                };
            } catch (error) {
                return {
                    ...bill,
                    patientName: 'Error loading',
                    visitPurpose: 'Error loading'
                };
            }
        }));
        
        // Load recent bills
        loadRecentBills(enrichedRecentBills);
        
        // Load recent prescriptions
        loadRecentPrescriptions(prescriptionsData.getAllPrescriptions.slice(0, 5));
        
    } catch (error) {
        console.error('Dashboard loading error:', error);
    }
}

function loadRecentBills(bills) {
    const container = document.getElementById('recent-bills');
    
    if (bills.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">Tidak ada tagihan</p>';
        return;
    }
    
    container.innerHTML = bills.map(bill => `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
                <p class="font-semibold text-gray-800">Keluhan: ${bill.visitPurpose || 'N/A'}</p>
                <p class="text-sm text-gray-500">Pasien: ${bill.patientName || 'Unknown'}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-sm ${
                bill.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 
                bill.paymentStatus === 'PENDING' ? 'bg-orange-100 text-orange-800' : 
                'bg-red-100 text-red-800'
            }">
                ${bill.paymentStatus}
            </span>
        </div>
    `).join('');
}

function loadRecentPrescriptions(prescriptions) {
    const container = document.getElementById('recent-prescriptions');
    
    if (prescriptions.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-4">Tidak ada resep</p>';
        return;
    }
    
    container.innerHTML = prescriptions.map(rx => `
        <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div>
                <p class="font-semibold text-gray-800">Kunjungan: ${rx.visitId}</p>
                <p class="text-sm text-gray-500">Pasien: ${rx.patientId}</p>
            </div>
            <span class="px-3 py-1 rounded-full text-sm ${
                rx.status === 'DISERAHKAN' ? 'bg-green-100 text-green-800' : 
                rx.status === 'PENDING' ? 'bg-orange-100 text-orange-800' : 
                'bg-red-100 text-red-800'
            }">
                ${rx.status === 'DISERAHKAN' ? 'DISERAHKAN' : rx.status === 'PENDING' ? 'TERTUNDA' : rx.status === 'CANCELLED' ? 'DIBATALKAN' : rx.status}
            </span>
        </div>
    `).join('');
}

// Billing Functions
let currentBills = [];
let currentSortField = 'visitId';
let currentSortOrder = 'asc';

async function loadAllBills() {
    const query = `
        query {
            getAllBills {
                id
                visitId
                patientId
                totalCost
                paymentStatus
                createdAt
                items {
                    description
                    cost
                    quantity
                }
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(BILLING_API, query);
        let bills = data.getAllBills;
        
        // Fetch patient and visit details from HIS for each bill
        const enrichedBills = await Promise.all(bills.map(async (bill) => {
            try {
                // Fetch patient details
                const patientQuery = `query { pasiens { id nama nik } }`;
                const patientData = await graphqlQuery(HIS_GATEWAY_API, patientQuery);
                const patient = patientData.pasiens.find(p => p.id === bill.patientId);
                
                // Fetch visit details
                const visitQuery = `query { visitById(id: "${bill.visitId}") { id keluhan statusBayar createdAt } }`;
                const visitData = await graphqlQuery(HIS_GATEWAY_API, visitQuery);
                const visit = visitData.visitById;
                
                return {
                    ...bill,
                    patientName: patient?.nama || 'Unknown',
                    patientNik: patient?.nik || '-',
                    visitPurpose: visit?.keluhan || 'Unknown',
                    visitDate: visit?.createdAt || bill.createdAt
                };
            } catch (error) {
                console.error('Error fetching details for bill:', bill.id, error);
                return {
                    ...bill,
                    patientName: 'Error loading',
                    patientNik: '-',
                    visitPurpose: 'Error loading',
                    visitDate: bill.createdAt
                };
            }
        }));
        
        currentBills = enrichedBills;
        displayBills(currentBills);
    } catch (error) {
        document.getElementById('bills-list').innerHTML = 
            '<p class="text-red-500 text-center py-8">Error memuat tagihan</p>';
    }
}

function sortBills(field) {
    if (currentSortField === field) {
        currentSortOrder = currentSortOrder === 'asc' ? 'desc' : 'asc';
    } else {
        currentSortField = field;
        currentSortOrder = 'asc';
    }
    
    const sorted = [...currentBills].sort((a, b) => {
        let valueA = a[field];
        let valueB = b[field];
        
        if (field === 'totalCost') {
            valueA = parseFloat(valueA);
            valueB = parseFloat(valueB);
        } else if (typeof valueA === 'string') {
            valueA = valueA.toLowerCase();
            valueB = valueB.toLowerCase();
        }
        
        if (currentSortOrder === 'asc') {
            return valueA > valueB ? 1 : valueA < valueB ? -1 : 0;
        } else {
            return valueA < valueB ? 1 : valueA > valueB ? -1 : 0;
        }
    });
    
    displayBills(sorted);
}

function getSortIcon(field) {
    if (currentSortField !== field) {
        return '<i class="fas fa-sort text-gray-400 ml-1"></i>';
    }
    return currentSortOrder === 'asc' 
        ? '<i class="fas fa-sort-up text-blue-600 ml-1"></i>'
        : '<i class="fas fa-sort-down text-blue-600 ml-1"></i>';
}

function displayBills(bills) {
    const container = document.getElementById('bills-list');
    
    if (bills.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">Tidak ada tagihan</p>';
        return;
    }
    
    container.innerHTML = `
        <table class="w-full">
            <thead class="bg-gray-50">
                <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onclick="sortBills('patientName')">
                        Nama Pasien ${getSortIcon('patientName')}
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onclick="sortBills('visitPurpose')">
                        Keluhan ${getSortIcon('visitPurpose')}
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onclick="sortBills('totalCost')">
                        Total Biaya ${getSortIcon('totalCost')}
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100" onclick="sortBills('paymentStatus')">
                        Status ${getSortIcon('paymentStatus')}
                    </th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Aksi</th>
                </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
                ${bills.map(bill => `
                    <tr class="hover:bg-gray-50">
                        <td class="px-6 py-4 whitespace-nowrap">
                            <div class="font-medium">${bill.patientName || bill.patientId}</div>
                            <div class="text-xs text-gray-500">NIK: ${bill.patientNik || '-'}</div>
                        </td>
                        <td class="px-6 py-4">
                            <div>${bill.visitPurpose || bill.visitId}</div>
                            <div class="text-xs text-gray-500">${new Date(bill.visitDate).toLocaleDateString('id-ID')}</div>
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap">Rp ${bill.totalCost.toLocaleString('id-ID')}</td>
                        <td class="px-6 py-4 whitespace-nowrap">
                            <span class="px-3 py-1 rounded-full text-sm ${
                                bill.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 
                                bill.paymentStatus === 'PENDING' ? 'bg-orange-100 text-orange-800' : 
                                'bg-red-100 text-red-800'
                            }">
                                ${bill.paymentStatus}
                            </span>
                        </td>
                        <td class="px-6 py-4 whitespace-nowrap space-x-2">
                            <button onclick='viewBillDetails(${JSON.stringify(bill)})' class="text-blue-600 hover:text-blue-800">
                                <i class="fas fa-eye"></i> Lihat
                            </button>
                            ${bill.paymentStatus === 'PENDING' ? `
                                <button onclick="markBillAsPaid('${bill.id}')" class="text-green-600 hover:text-green-800">
                                    <i class="fas fa-check"></i> Tandai Lunas
                                </button>
                            ` : ''}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

async function searchBill() {
    const visitId = document.getElementById('search-bill-visit').value.trim();
    
    if (!visitId) {
        showNotification('Masukkan ID Kunjungan', 'error');
        return;
    }
    
    const query = `
        query {
            getBillByVisit(visitId: "${visitId}") {
                id
                visitId
                patientId
                totalCost
                paymentStatus
                createdAt
                items {
                    description
                    cost
                    quantity
                }
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(BILLING_API, query);
        const bill = data.getBillByVisit;
        
        // Enrich with patient and visit details
        try {
            // Fetch patient details
            const patientQuery = `query { pasiens { id nama nik } }`;
            const patientData = await graphqlQuery(HIS_GATEWAY_API, patientQuery);
            const patient = patientData.pasiens.find(p => p.id === bill.patientId);
            
            // Fetch visit details
            const visitQuery = `query { visitById(id: "${bill.visitId}") { id keluhan statusBayar createdAt } }`;
            const visitData = await graphqlQuery(HIS_GATEWAY_API, visitQuery);
            const visit = visitData.visitById;
            
            const enrichedBill = {
                ...bill,
                patientName: patient?.nama || 'Unknown',
                patientNik: patient?.nik || '-',
                visitPurpose: visit?.keluhan || 'Unknown',
                visitDate: visit?.createdAt || bill.createdAt
            };
            
            displayBills([enrichedBill]);
        } catch (error) {
            console.error('Error enriching bill data:', error);
            displayBills([{
                ...bill,
                patientName: 'Error loading',
                patientNik: '-',
                visitPurpose: 'Error loading',
                visitDate: bill.createdAt
            }]);
        }
    } catch (error) {
        showNotification('Tagihan tidak ditemukan', 'error');
    }
}

// Auto-generate next ID functions
function getNextId(currentIds, prefix) {
    if (!currentIds || currentIds.length === 0) {
        return `${prefix}001`;
    }
    
    // Filter IDs with the same prefix and extract numbers
    const numbers = currentIds
        .filter(id => id && id.startsWith(prefix))
        .map(id => parseInt(id.replace(prefix, '')))
        .filter(num => !isNaN(num));
    
    if (numbers.length === 0) {
        return `${prefix}001`;
    }
    
    const maxNumber = Math.max(...numbers);
    const nextNumber = maxNumber + 1;
    return `${prefix}${String(nextNumber).padStart(3, '0')}`;
}

async function fetchPatientsAndNextVisitId() {
    try {
        // Fetch patients from HIS Gateway
        const patientsQuery = `query { pasiens { id nik nama } }`;
        const patientsData = await graphqlQuery(HIS_GATEWAY_API, patientsQuery);
        
        // Fetch existing bills to generate next visit ID
        const billsQuery = `query { getAllBills { visitId } }`;
        const billsData = await graphqlQuery(BILLING_API, billsQuery);
        
        const visitIds = billsData.getAllBills.map(b => b.visitId);
        const nextVisitId = getNextId(visitIds, 'V');
        
        return { 
            nextVisitId, 
            patients: patientsData.pasiens || []
        };
    } catch (error) {
        console.error('Error fetching patients:', error);
        showNotification('Error mengambil data pasien dari HIS. Pastikan HIS Gateway berjalan.', 'error');
        return { nextVisitId: 'V001', patients: [] };
    }
}

// Keep the old function for backward compatibility if needed elsewhere
async function generateNextVisitAndPatientId() {
    try {
        const query = `query { getAllBills { visitId patientId } }`;
        const data = await graphqlQuery(BILLING_API, query);
        const bills = data.getAllBills;
        
        const visitIds = bills.map(b => b.visitId);
        const patientIds = bills.map(b => b.patientId);
        
        const nextVisitId = getNextId(visitIds, 'V');
        const nextPatientId = getNextId(patientIds, 'P');
        
        return { nextVisitId, nextPatientId };
    } catch (error) {
        console.error('Error generating IDs:', error);
        return { nextVisitId: 'V001', nextPatientId: 'P001' };
    }
}

// Load visits for selected patient
async function loadPatientVisits(patientId) {
    const visitDropdown = document.getElementById('bill-visit-id');
    
    if (!patientId) {
        visitDropdown.innerHTML = '<option value="">-- Pilih pasien dahulu --</option>';
        visitDropdown.disabled = true;
        visitDropdown.classList.add('bg-gray-100');
        visitDropdown.classList.remove('bg-white');
        return;
    }
    
    try {
        // Show loading state
        visitDropdown.innerHTML = '<option value="">Loading...</option>';
        visitDropdown.disabled = true;
        
        // Fetch visits from HIS Gateway
        const query = `query { visitByPatientId(pasienId: "${patientId}") { id keluhan statusBayar createdAt } }`;
        const data = await graphqlQuery(HIS_GATEWAY_API, query);
        const visits = data.visitByPatientId || [];
        
        if (visits.length === 0) {
            visitDropdown.innerHTML = '<option value="">Tidak ada kunjungan</option>';
            visitDropdown.disabled = true;
            visitDropdown.classList.add('bg-gray-100');
            visitDropdown.classList.remove('bg-white');
            showNotification('Pasien ini belum memiliki riwayat kunjungan', 'info');
            return;
        }
        
        // Populate dropdown with visits
        const visitOptions = visits.map(v => {
            const date = new Date(v.createdAt).toLocaleDateString('id-ID');
            const status = v.statusBayar || 'PENDING';
            return `<option value="${v.id}">${v.keluhan} - ${date} [${status}]</option>`;
        }).join('');
        
        visitDropdown.innerHTML = `<option value="">-- Pilih Kunjungan --</option>${visitOptions}`;
        visitDropdown.disabled = false;
        visitDropdown.classList.remove('bg-gray-100');
        visitDropdown.classList.add('bg-white');
        
    } catch (error) {
        console.error('Error loading visits:', error);
        visitDropdown.innerHTML = '<option value="">Error loading visits</option>';
        visitDropdown.disabled = true;
        showNotification('Error mengambil data kunjungan dari HIS', 'error');
    }
}

async function showCreateBillModal() {
    // Fetch patients from HIS
    try {
        const { patients } = await fetchPatientsAndNextVisitId();
        
        const patientOptions = patients.map(p => 
            `<option value="${p.id}">${p.nama} (NIK: ${p.nik})</option>`
        ).join('');
        
        const modal = `
            <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
                <div class="bg-white rounded-lg p-8 max-w-3xl w-full mx-4 max-h-screen overflow-y-auto" onclick="event.stopPropagation()">
                    <h3 class="text-2xl font-bold mb-6">Buat Tagihan Baru</h3>
                    <form onsubmit="createBill(event)">
                        <div class="space-y-4">
                            <div class="grid grid-cols-2 gap-4">
                                <div>
                                    <label class="block text-sm font-semibold mb-2">Pilih Pasien dari HIS *</label>
                                    <select id="bill-patient-id" onchange="loadPatientVisits(this.value)" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white">
                                        <option value="">-- Pilih Pasien --</option>
                                        ${patientOptions}
                                    </select>
                                    <p class="text-xs text-gray-500 mt-1">Pilih pasien terlebih dahulu</p>
                                </div>
                                <div>
                                    <label class="block text-sm font-semibold mb-2">Pilih Kunjungan Pasien *</label>
                                    <select id="bill-visit-id" required disabled class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-100">
                                        <option value="">-- Pilih pasien dahulu --</option>
                                    </select>
                                    <p class="text-xs text-gray-500 mt-1">Kunjungan dari pasien terpilih</p>
                                </div>
                            </div>
                            
                            <div id="bill-items">
                                <label class="block text-sm font-semibold mb-2">Item Tagihan</label>
                                <div class="bill-item space-y-2 mb-4 p-4 bg-gray-50 rounded-lg relative">
                                    <input type="text" placeholder="Deskripsi" class="item-description w-full px-4 py-2 border rounded-lg" required>
                                    <div class="flex space-x-2">
                                        <input type="number" placeholder="Biaya" class="item-cost flex-1 px-4 py-2 border rounded-lg" required>
                                        <input type="number" placeholder="Jumlah" class="item-quantity flex-1 px-4 py-2 border rounded-lg" value="1" required>
                                    </div>
                                </div>
                            </div>
                            <button type="button" onclick="addBillItem()" class="text-blue-600 hover:text-blue-800">
                                <i class="fas fa-plus mr-2"></i> Tambah Item Lain
                            </button>
                        </div>
                        <div class="flex space-x-4 mt-6">
                            <button type="submit" class="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700">
                                Buat Tagihan
                            </button>
                            <button type="button" onclick="closeModal()" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400">
                                Batal
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.getElementById('modal-container').innerHTML = modal;
    } catch (error) {
        showNotification('Error membuat form', 'error');
    }
}

function addBillItem() {
    const itemHtml = `
        <div class="bill-item space-y-2 mb-4 p-4 bg-gray-50 rounded-lg relative">
            <button type="button" onclick="this.parentElement.remove()" class="absolute top-2 right-2 text-red-600 hover:text-red-800">
                <i class="fas fa-times"></i>
            </button>
            <input type="text" placeholder="Deskripsi" class="item-description w-full px-4 py-2 border rounded-lg" required>
            <div class="flex space-x-2">
                <input type="number" placeholder="Biaya" class="item-cost flex-1 px-4 py-2 border rounded-lg" required>
                <input type="number" placeholder="Jumlah" class="item-quantity flex-1 px-4 py-2 border rounded-lg" value="1" required>
            </div>
        </div>
    `;
    document.getElementById('bill-items').insertAdjacentHTML('beforeend', itemHtml);
}

async function createBill(event) {
    event.preventDefault();
    
    const visitId = document.getElementById('bill-visit-id').value;
    const patientId = document.getElementById('bill-patient-id').value;
    
    const items = Array.from(document.querySelectorAll('.bill-item')).map(item => ({
        description: item.querySelector('.item-description').value,
        cost: parseFloat(item.querySelector('.item-cost').value),
        quantity: parseInt(item.querySelector('.item-quantity').value)
    }));
    
    const mutation = `
        mutation {
            createBill(input: {
                visitId: "${visitId}"
                patientId: "${patientId}"
                items: ${JSON.stringify(items).replace(/"([^"]+)":/g, '$1:')}
            }) {
                id
                visitId
                totalCost
                paymentStatus
            }
        }
    `;
    
    try {
        await graphqlQuery(BILLING_API, mutation);
        showNotification('Tagihan berhasil dibuat!');
        closeModal();
        loadAllBills();
    } catch (error) {
        showNotification('Error membuat tagihan', 'error');
    }
}

async function markBillAsPaid(billId) {
    if (!confirm('Tandai tagihan ini sebagai LUNAS?')) return;
    
    const mutation = `
        mutation {
            updatePaymentStatus(id: "${billId}", paymentStatus: "PAID") {
                id
                paymentStatus
            }
        }
    `;
    
    try {
        await graphqlQuery(BILLING_API, mutation);
        showNotification('Tagihan ditandai lunas!');
        loadAllBills();
        loadDashboard();
    } catch (error) {
        showNotification('Error memperbarui tagihan', 'error');
    }
}

function viewBillDetails(bill) {
    const modal = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
            <div class="bg-white rounded-lg p-8 max-w-3xl w-full mx-4 max-h-screen overflow-y-auto" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">Detail Tagihan</h3>
                <div class="space-y-4">
                    <div class="border-b pb-4">
                        <h4 class="font-semibold mb-3 text-gray-700">Informasi Pasien</h4>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <p class="text-sm text-gray-500">Nama Pasien</p>
                                <p class="font-semibold">${bill.patientName || 'N/A'}</p>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">NIK</p>
                                <p class="font-semibold">${bill.patientNik || '-'}</p>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">ID Pasien</p>
                                <p class="font-mono text-sm">${bill.patientId}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="border-b pb-4">
                        <h4 class="font-semibold mb-3 text-gray-700">Informasi Kunjungan</h4>
                        <div class="grid grid-cols-2 gap-4">
                            <div>
                                <p class="text-sm text-gray-500">Keluhan</p>
                                <p class="font-semibold">${bill.visitPurpose || 'N/A'}</p>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">Tanggal Kunjungan</p>
                                <p class="font-semibold">${new Date(bill.visitDate || bill.createdAt).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            </div>
                            <div>
                                <p class="text-sm text-gray-500">ID Kunjungan</p>
                                <p class="font-mono text-sm">${bill.visitId}</p>
                            </div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 border-b pb-4">
                        <div>
                            <p class="text-sm text-gray-500">Status Pembayaran</p>
                            <span class="inline-block px-3 py-1 rounded-full text-sm ${
                                bill.paymentStatus === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                            }">
                                ${bill.paymentStatus}
                            </span>
                        </div>
                        <div>
                            <p class="text-sm text-gray-500">Total Biaya</p>
                            <p class="font-semibold text-2xl text-blue-600">Rp ${bill.totalCost.toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                    
                    <div class="border-t pt-4">
                        <h4 class="font-semibold mb-3">Item</h4>
                        <table class="w-full">
                            <thead class="bg-gray-50">
                                <tr>
                                    <th class="px-4 py-2 text-left">Deskripsi</th>
                                    <th class="px-4 py-2 text-right">Jml</th>
                                    <th class="px-4 py-2 text-right">Biaya</th>
                                    <th class="px-4 py-2 text-right">Total</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${bill.items.map(item => `
                                    <tr class="border-b">
                                        <td class="px-4 py-2">${item.description}</td>
                                        <td class="px-4 py-2 text-right">${item.quantity}</td>
                                        <td class="px-4 py-2 text-right">Rp ${item.cost.toLocaleString('id-ID')}</td>
                                        <td class="px-4 py-2 text-right font-semibold">Rp ${(item.cost * item.quantity).toLocaleString('id-ID')}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>
                </div>
                <button onclick="closeModal()" class="w-full mt-6 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400">
                    Tutup
                </button>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
}

// Pharmacy Functions
async function loadAllMedicines() {
    const query = `
        query {
            getMedicines {
                id
                name
                genericName
                category
                price
                stock
                unit
                manufacturer
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(PHARMACY_API, query);
        displayMedicines(data.getMedicines);
    } catch (error) {
        document.getElementById('medicines-list').innerHTML = 
            '<p class="text-red-500 text-center py-8 col-span-3">Error memuat obat</p>';
    }
}

function displayMedicines(medicines) {
    const container = document.getElementById('medicines-list');
    
    if (medicines.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8 col-span-3">Tidak ada obat</p>';
        return;
    }
    
    container.innerHTML = medicines.map(med => `
        <div class="bg-white border rounded-lg p-6 hover:shadow-lg transition">
            <div class="flex justify-between items-start mb-3">
                <h3 class="font-bold text-lg text-gray-800">${med.name}</h3>
                <span class="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">${med.category}</span>
            </div>
            ${med.genericName ? `<p class="text-sm text-gray-500 mb-2">${med.genericName}</p>` : ''}
            <div class="space-y-2 mb-4">
                <div class="flex justify-between">
                    <span class="text-gray-600">Harga:</span>
                    <span class="font-semibold">Rp ${med.price.toLocaleString('id-ID')}</span>
                </div>
                <div class="flex justify-between">
                    <span class="text-gray-600">Stok:</span>
                    <span class="font-semibold ${med.stock < 50 ? 'text-red-600' : 'text-green-600'}">
                        ${med.stock} ${med.unit}
                    </span>
                </div>
            </div>
            ${med.manufacturer ? `<p class="text-xs text-gray-500">${med.manufacturer}</p>` : ''}
        </div>
    `).join('');
}

async function searchMedicines() {
    const query = document.getElementById('search-medicine').value.trim();
    
    if (!query) {
        loadAllMedicines();
        return;
    }
    
    const gqlQuery = `
        query {
            searchMedicines(query: "${query}") {
                id
                name
                genericName
                category
                price
                stock
                unit
                manufacturer
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(PHARMACY_API, gqlQuery);
        displayMedicines(data.searchMedicines);
    } catch (error) {
        showNotification('Error mencari obat', 'error');
    }
}

function showAddMedicineModal() {
    const modal = `
        <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
            <div class="bg-white rounded-lg p-8 max-w-2xl w-full mx-4" onclick="event.stopPropagation()">
                <h3 class="text-2xl font-bold mb-6">Tambah Obat Baru</h3>
                <form onsubmit="addMedicine(event)">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-semibold mb-2">Nama Obat *</label>
                            <input type="text" id="med-name" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-2">Nama Generik</label>
                            <input type="text" id="med-generic" class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-2">Kategori *</label>
                            <select id="med-category" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                                <option value="ANTIBIOTIC">Antibiotik</option>
                                <option value="PAINKILLER">Pereda Nyeri</option>
                                <option value="VITAMIN">Vitamin</option>
                                <option value="SUPPLEMENT">Suplemen</option>
                                <option value="OTHER">Lainnya</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-2">Harga (Rp) *</label>
                            <input type="number" id="med-price" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-2">Stok *</label>
                            <input type="number" id="med-stock" required class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-semibold mb-2">Satuan *</label>
                            <input type="text" id="med-unit" required placeholder="tablet, kapsul, ml, dll" class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div class="col-span-2">
                            <label class="block text-sm font-semibold mb-2">Produsen</label>
                            <input type="text" id="med-manufacturer" class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div class="col-span-2">
                            <label class="block text-sm font-semibold mb-2">Deskripsi</label>
                            <textarea id="med-description" rows="3" class="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"></textarea>
                        </div>
                    </div>
                    <div class="flex space-x-4 mt-6">
                        <button type="submit" class="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700">
                            Tambah Obat
                        </button>
                        <button type="button" onclick="closeModal()" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400">
                            Batal
                        </button>
                    </div>
                </form>
            </div>
        </div>
    `;
    
    document.getElementById('modal-container').innerHTML = modal;
}

async function addMedicine(event) {
    event.preventDefault();
    
    const input = {
        name: document.getElementById('med-name').value,
        genericName: document.getElementById('med-generic').value || null,
        category: document.getElementById('med-category').value,
        price: parseFloat(document.getElementById('med-price').value),
        stock: parseInt(document.getElementById('med-stock').value),
        unit: document.getElementById('med-unit').value,
        manufacturer: document.getElementById('med-manufacturer').value || null,
        description: document.getElementById('med-description').value || null
    };
    
    const mutation = `
        mutation {
            addMedicine(input: {
                name: "${input.name}"
                ${input.genericName ? `genericName: "${input.genericName}"` : ''}
                category: "${input.category}"
                price: ${input.price}
                stock: ${input.stock}
                unit: "${input.unit}"
                ${input.manufacturer ? `manufacturer: "${input.manufacturer}"` : ''}
                ${input.description ? `description: "${input.description}"` : ''}
            }) {
                id
                name
            }
        }
    `;
    
    try {
        await graphqlQuery(PHARMACY_API, mutation);
        showNotification('Obat berhasil ditambahkan!');
        closeModal();
        loadAllMedicines();
    } catch (error) {
        showNotification('Error menambah obat', 'error');
    }
}

// Prescription Functions
async function loadAllPrescriptions() {
    const query = `
        query {
            getAllPrescriptions {
                id
                visitId
                patientId
                doctorId
                totalCost
                status
                medicines {
                    medicineName
                    quantity
                    dosage
                }
                createdAt
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(PRESCRIPTION_API, query);
        displayPrescriptions(data.getAllPrescriptions);
    } catch (error) {
        document.getElementById('prescriptions-list').innerHTML = 
            '<p class="text-red-500 text-center py-8">Error memuat resep</p>';
    }
}

function displayPrescriptions(prescriptions) {
    const container = document.getElementById('prescriptions-list');
    
    if (prescriptions.length === 0) {
        container.innerHTML = '<p class="text-gray-500 text-center py-8">Tidak ada resep</p>';
        return;
    }
    
    container.innerHTML = prescriptions.map(rx => `
        <div class="bg-white border rounded-lg p-6 hover:shadow-md transition">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <h3 class="font-bold text-lg">Resep #${rx.id.slice(-8)}</h3>
                    <p class="text-sm text-gray-500">Kunjungan: ${rx.visitId} | Pasien: ${rx.patientId}</p>
                </div>
                <span class="px-3 py-1 rounded-full text-sm ${
                    rx.status === 'DISERAHKAN' ? 'bg-green-100 text-green-800' : 
                    rx.status === 'PENDING' ? 'bg-orange-100 text-orange-800' : 
                    'bg-red-100 text-red-800'
                }">
                    ${rx.status === 'DISERAHKAN' ? 'DISERAHKAN' : rx.status === 'PENDING' ? 'TERTUNDA' : rx.status === 'CANCELLED' ? 'DIBATALKAN' : rx.status}
                </span>
            </div>
            
            <div class="mb-4">
                <h4 class="font-semibold mb-2">Obat:</h4>
                <ul class="space-y-1">
                    ${rx.medicines.map(med => `
                        <li class="text-sm">
                            <span class="font-medium">${med.medicineName}</span> - 
                            ${med.quantity} pcs (${med.dosage})
                        </li>
                    `).join('')}
                </ul>
            </div>
            
            <div class="flex justify-between items-center pt-4 border-t">
                <span class="text-lg font-bold">Total: Rp ${rx.totalCost.toLocaleString('id-ID')}</span>
                ${rx.status === 'PENDING' ? `
                    <button onclick="dispensePrescription('${rx.id}')" class="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                        <i class="fas fa-check mr-2"></i> Serahkan
                    </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

async function filterPrescriptions(status) {
    // Update button styles
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('bg-purple-600', 'text-white');
        btn.classList.add('bg-gray-200', 'text-gray-700');
    });
    event.target.classList.remove('bg-gray-200', 'text-gray-700');
    event.target.classList.add('bg-purple-600', 'text-white');
    
    if (status === 'all') {
        loadAllPrescriptions();
        return;
    }
    
    const query = `
        query {
            getPrescriptionsByStatus(status: "${status}") {
                id
                visitId
                patientId
                doctorId
                totalCost
                status
                medicines {
                    medicineName
                    quantity
                    dosage
                }
                createdAt
            }
        }
    `;
    
    try {
        const data = await graphqlQuery(PRESCRIPTION_API, query);
        displayPrescriptions(data.getPrescriptionsByStatus);
    } catch (error) {
        showNotification('Error memfilter resep', 'error');
    }
}

function showCreatePrescriptionModal() {
    // First, load medicines to populate the selector
    loadMedicinesForPrescription();
}

async function loadMedicinesForPrescription() {
    const query = `query { getMedicines { id name price stock unit } }`;
    
    try {
        const data = await graphqlQuery(PHARMACY_API, query);
        const medicines = data.getMedicines;
        
        const modal = `
            <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50" onclick="closeModal(event)">
                <div class="bg-white rounded-lg p-8 max-w-2xl w-full mx-4 max-h-screen overflow-y-auto" onclick="event.stopPropagation()">
                    <h3 class="text-2xl font-bold mb-6">Buat Resep</h3>
                    <form onsubmit="createPrescription(event)">
                        <div class="space-y-4">
                            <div class="grid grid-cols-3 gap-4">
                                <div>
                                    <label class="block text-sm font-semibold mb-2">ID Kunjungan *</label>
                                    <input type="text" id="rx-visit-id" required class="w-full px-4 py-2 border rounded-lg">
                                </div>
                                <div>
                                    <label class="block text-sm font-semibold mb-2">ID Pasien *</label>
                                    <input type="text" id="rx-patient-id" required class="w-full px-4 py-2 border rounded-lg">
                                </div>
                                <div>
                                    <label class="block text-sm font-semibold mb-2">ID Dokter *</label>
                                    <input type="text" id="rx-doctor-id" required class="w-full px-4 py-2 border rounded-lg">
                                </div>
                            </div>
                            
                            <div id="rx-medicines-container">
                                <label class="block text-sm font-semibold mb-2">Obat</label>
                                <div class="rx-medicine-item space-y-2 mb-4 p-4 bg-gray-50 rounded-lg">
                                    <select class="rx-medicine-select w-full px-4 py-2 border rounded-lg" required>
                                        <option value="">Pilih Obat</option>
                                        ${medicines.map(med => `
                                            <option value="${med.id}" data-price="${med.price}">
                                                ${med.name} (Stok: ${med.stock}) - Rp ${med.price.toLocaleString('id-ID')}
                                            </option>
                                        `).join('')}
                                    </select>
                                    <div class="flex space-x-2">
                                        <input type="number" placeholder="Jumlah" class="rx-quantity flex-1 px-4 py-2 border rounded-lg" required min="1">
                                        <input type="text" placeholder="Dosis (cth: 3x1 sehari)" class="rx-dosage flex-1 px-4 py-2 border rounded-lg" required>
                                    </div>
                                </div>
                            </div>
                            
                            <button type="button" onclick="addPrescriptionMedicine()" class="text-purple-600 hover:text-purple-800">
                                <i class="fas fa-plus mr-2"></i> Tambah Obat Lain
                            </button>
                            
                            <div>
                                <label class="block text-sm font-semibold mb-2">Catatan</label>
                                <textarea id="rx-notes" rows="3" class="w-full px-4 py-2 border rounded-lg" placeholder="Catatan tambahan..."></textarea>
                            </div>
                        </div>
                        
                        <div class="flex space-x-4 mt-6">
                            <button type="submit" class="flex-1 bg-purple-600 text-white py-3 rounded-lg hover:bg-purple-700">
                                Buat Resep
                            </button>
                            <button type="button" onclick="closeModal()" class="flex-1 bg-gray-300 text-gray-700 py-3 rounded-lg hover:bg-gray-400">
                                Batal
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
        
        document.getElementById('modal-container').innerHTML = modal;
    } catch (error) {
        showNotification('Error memuat obat', 'error');
    }
}

function addPrescriptionMedicine() {
    const container = document.getElementById('rx-medicines-container');
    const firstItem = container.querySelector('.rx-medicine-item');
    const clone = firstItem.cloneNode(true);
    
    // Reset values
    clone.querySelectorAll('input, select').forEach(input => input.value = '');
    
    // Add remove button
    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'absolute top-2 right-2 text-red-600 hover:text-red-800';
    removeBtn.innerHTML = '<i class="fas fa-times"></i>';
    removeBtn.onclick = function() { clone.remove(); };
    
    clone.style.position = 'relative';
    clone.appendChild(removeBtn);
    
    container.appendChild(clone);
}

async function createPrescription(event) {
    event.preventDefault();
    
    const visitId = document.getElementById('rx-visit-id').value;
    const patientId = document.getElementById('rx-patient-id').value;
    const doctorId = document.getElementById('rx-doctor-id').value;
    const notes = document.getElementById('rx-notes').value;
    
    const medicines = Array.from(document.querySelectorAll('.rx-medicine-item')).map(item => ({
        medicineId: item.querySelector('.rx-medicine-select').value,
        quantity: parseInt(item.querySelector('.rx-quantity').value),
        dosage: item.querySelector('.rx-dosage').value
    }));
    
    const mutation = `
        mutation {
            createPrescription(input: {
                visitId: "${visitId}"
                patientId: "${patientId}"
                doctorId: "${doctorId}"
                medicines: ${JSON.stringify(medicines).replace(/"([^"]+)":/g, '$1:')}
                ${notes ? `notes: "${notes}"` : ''}
            }) {
                id
                totalCost
            }
        }
    `;
    
    try {
        await graphqlQuery(PRESCRIPTION_API, mutation);
        showNotification('Resep berhasil dibuat!');
        closeModal();
        loadAllPrescriptions();
    } catch (error) {
        showNotification('Error membuat resep: ' + error.message, 'error');
    }
}

async function dispensePrescription(prescriptionId) {
    if (!confirm('Serahkan resep ini? Ini akan mengurangi stok obat.')) return;
    
    const mutation = `
        mutation {
            dispensePrescription(id: "${prescriptionId}") {
                id
                status
            }
        }
    `;
    
    try {
        await graphqlQuery(PRESCRIPTION_API, mutation);
        showNotification('Resep berhasil diserahkan!');
        loadAllPrescriptions();
        loadDashboard();
    } catch (error) {
        showNotification('Error menyerahkan resep: ' + error.message, 'error');
    }
}

// Utility Functions
function closeModal(event) {
    if (!event || event.target === event.currentTarget) {
        document.getElementById('modal-container').innerHTML = '';
    }
}

// Initialize Dashboard on Load
document.addEventListener('DOMContentLoaded', () => {
    loadDashboard();
});
