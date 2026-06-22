/**
 * StockGlobal - Core Application Logic
 * Implements Multi-Agency Stock Management, Real-time calculations,
 * Chart.js Integration, and Custom Import/Export features.
 */

// Application State
let state = {
    products: [],
    branches: Array.from({ length: 10 }, (_, i) => ({
        id: i,
        name: `Agence ${i + 1}`
    })),
    globalThreshold: 5,
    theme: 'dark',
    activeTab: 'tab-global',
    selectedBranch: 0
};

// Chart.js Instances
let charts = {
    branchDistribution: null,
    categoryShare: null,
    topProducts: null
};

// Demo Data Constants
const DEMO_PRODUCTS = [
    { code: "EL-LAP-01", name: "PC Portable Asus Zenbook 14", category: "Électronique", price: 1099.99, alertThreshold: 4, stocks: [10, 5, 0, 8, 3, 12, 1, 6, 9, 2] },
    { code: "EL-MON-02", name: "Écran 27\" Dell 4K U2723QE", category: "Électronique", price: 459.90, alertThreshold: 5, stocks: [4, 6, 8, 0, 10, 2, 5, 3, 7, 6] },
    { code: "EL-MOU-03", name: "Souris Logi MX Master 3S", category: "Électronique", price: 99.00, alertThreshold: 10, stocks: [25, 12, 8, 14, 0, 18, 9, 20, 15, 30] },
    { code: "EL-KEY-04", name: "Clavier Keychron K2 V2", category: "Électronique", price: 89.99, alertThreshold: 8, stocks: [15, 8, 3, 7, 12, 0, 6, 14, 11, 5] },
    { code: "OF-DES-01", name: "Bureau Assis-Debout Flexispot", category: "Mobilier", price: 349.99, alertThreshold: 3, stocks: [3, 2, 1, 4, 2, 5, 0, 3, 2, 4] },
    { code: "OF-CHA-02", name: "Chaise Ergonomique Steelcase Gesture", category: "Mobilier", price: 989.00, alertThreshold: 2, stocks: [1, 2, 0, 1, 3, 2, 1, 0, 2, 1] },
    { code: "OF-LAM-03", name: "Lampe LED BenQ ScreenBar", category: "Mobilier", price: 129.00, alertThreshold: 5, stocks: [8, 5, 12, 4, 6, 3, 7, 9, 0, 10] },
    { code: "NW-ROU-01", name: "Routeur WiFi 6 Netgear Orbi", category: "Réseau", price: 299.99, alertThreshold: 3, stocks: [5, 3, 2, 6, 4, 1, 8, 0, 3, 7] },
    { code: "NW-SWI-02", name: "Switch PoE Cisco 8 Ports", category: "Réseau", price: 189.50, alertThreshold: 4, stocks: [6, 4, 8, 3, 10, 2, 5, 7, 4, 0] },
    { code: "OF-CAB-01", name: "Armoire Métallique Classement", category: "Mobilier", price: 159.00, alertThreshold: 2, stocks: [2, 4, 3, 1, 0, 5, 6, 2, 3, 4] },
    { code: "NW-CAB-03", name: "Câble Ethernet Cat6 SSTP 10m", category: "Réseau", price: 14.99, alertThreshold: 15, stocks: [50, 40, 25, 60, 30, 80, 12, 45, 70, 90] },
    { code: "EL-WEB-05", name: "Webcam Logitech Brio 4K", category: "Électronique", price: 169.00, alertThreshold: 6, stocks: [12, 5, 8, 3, 10, 0, 7, 9, 14, 11] }
];

// Document Elements
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    demoDataBtn: document.getElementById('demoDataBtn'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    
    // Inputs & Filters
    globalSearch: document.getElementById('globalSearch'),
    categoryFilter: document.getElementById('categoryFilter'),
    statusFilter: document.getElementById('statusFilter'),
    
    // Tables & Bodies
    globalStockTable: document.getElementById('globalStockTable'),
    globalStockBody: document.getElementById('globalStockBody'),
    globalEmptyState: document.getElementById('globalEmptyState'),
    
    // Branch View Elements
    branchSelector: document.getElementById('branchSelector'),
    branchNameInput: document.getElementById('branchNameInput'),
    saveBranchNameBtn: document.getElementById('saveBranchNameBtn'),
    openAddProductModalBtn: document.getElementById('openAddProductModalBtn'),
    openGlobalThresholdModalBtn: document.getElementById('openGlobalThresholdModalBtn'),
    selectedBranchTitle: document.getElementById('selectedBranchTitle'),
    branchSearchInput: document.getElementById('branchSearchInput'),
    branchStockBody: document.getElementById('branchStockBody'),
    branchEmptyState: document.getElementById('branchEmptyState'),
    
    // Header Stats
    statTotalValue: document.getElementById('stat-total-value').querySelector('.stat-value'),
    statTotalItems: document.getElementById('stat-total-items').querySelector('.stat-value'),
    statLowStock: document.getElementById('stat-low-stock').querySelector('.stat-value'),
    
    // Analytics Stats
    analyticsAvgValue: document.getElementById('analytics-avg-value'),
    analyticsAvailability: document.getElementById('analytics-availability'),
    analyticsRuptures: document.getElementById('analytics-ruptures'),
    
    // Import / Export
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),
    exportTextarea: document.getElementById('exportTextarea'),
    copyExportBtn: document.getElementById('copyExportBtn'),
    runImportBtn: document.getElementById('runImportBtn'),
    importTextarea: document.getElementById('importTextarea'),
    fileInput: document.getElementById('fileInput'),
    
    // Modals
    productModal: document.getElementById('productModal'),
    productForm: document.getElementById('productForm'),
    modalProductTitle: document.getElementById('modalProductTitle'),
    closeProductModalBtn: document.getElementById('closeProductModalBtn'),
    cancelProductModalBtn: document.getElementById('cancelProductModalBtn'),
    initialStocksContainer: document.getElementById('initialStocksContainer'),
    
    settingsModal: document.getElementById('settingsModal'),
    globalThresholdInput: document.getElementById('globalThresholdInput'),
    closeSettingsModalBtn: document.getElementById('closeSettingsModalBtn'),
    cancelSettingsModalBtn: document.getElementById('cancelSettingsModalBtn'),
    saveSettingsBtn: document.getElementById('saveSettingsBtn'),
    
    // Notification Toast
    toast: document.getElementById('toastNotification')
};

// Initialize Application
function init() {
    loadState();
    setupEventListeners();
    setupInitialStockForm();
    applyTheme();
    renderAll();
    
    // Auto-select first tab
    switchTab(state.activeTab);
    
    // Trigger resize event after short delay to ensure Chart.js scales correctly
    setTimeout(() => {
        window.dispatchEvent(new Event('resize'));
    }, 200);
}

// Load State from LocalStorage
function loadState() {
    const savedState = localStorage.getItem('stock_global_state');
    if (savedState) {
        try {
            state = JSON.parse(savedState);
            // Ensure fields exist (backwards compatibility)
            if (!state.branches || state.branches.length < 10) {
                state.branches = Array.from({ length: 10 }, (_, i) => ({
                    id: i,
                    name: `Agence ${i + 1}`
                }));
            }
            if (state.globalThreshold === undefined) state.globalThreshold = 5;
            if (!state.activeTab) state.activeTab = 'tab-global';
            if (state.selectedBranch === undefined) state.selectedBranch = 0;
        } catch (e) {
            console.error("Error loading LocalStorage state, resetting.", e);
            resetToDefault();
        }
    } else {
        // Load demo data on first start to look pretty
        state.products = [...DEMO_PRODUCTS];
        saveState();
    }
}

// Save State to LocalStorage
function saveState() {
    localStorage.setItem('stock_global_state', JSON.stringify(state));
}

// Reset State to Defaults
function resetToDefault() {
    state.products = [];
    state.branches = Array.from({ length: 10 }, (_, i) => ({
        id: i,
        name: `Agence ${i + 1}`
    }));
    state.globalThreshold = 5;
    saveState();
}

// Setup Event Listeners
function setupEventListeners() {
    // Tab switching
    document.querySelectorAll('.nav-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            switchTab(tab.getAttribute('data-tab'));
        });
    });

    // Theme toggler
    elements.themeToggle.addEventListener('click', toggleTheme);

    // Demo Data loading
    elements.demoDataBtn.addEventListener('click', () => {
        state.products = JSON.parse(JSON.stringify(DEMO_PRODUCTS)); // Deep copy
        saveState();
        renderAll();
        showToast("Données de démonstration chargées !", "success");
    });

    // Filtering & Search (Debounced rendering)
    let filterTimeout;
    const filterHandler = () => {
        clearTimeout(filterTimeout);
        filterTimeout = setTimeout(() => {
            renderGlobalTable();
        }, 150);
    };
    elements.globalSearch.addEventListener('input', filterHandler);
    elements.categoryFilter.addEventListener('change', renderGlobalTable);
    elements.statusFilter.addEventListener('change', renderGlobalTable);
    
    elements.clearFiltersBtn.addEventListener('click', () => {
        elements.globalSearch.value = "";
        elements.categoryFilter.value = "all";
        elements.statusFilter.value = "all";
        renderGlobalTable();
        showToast("Filtres réinitialisés", "success");
    });

    // Branch tab filtering
    elements.branchSearchInput.addEventListener('input', () => {
        renderBranchTable();
    });

    // Branch selection
    elements.branchSelector.addEventListener('change', (e) => {
        state.selectedBranch = parseInt(e.target.value);
        elements.branchNameInput.value = state.branches[state.selectedBranch].name;
        saveState();
        renderBranchView();
    });

    // Branch renaming
    elements.saveBranchNameBtn.addEventListener('click', () => {
        const newName = elements.branchNameInput.value.trim();
        if (newName) {
            state.branches[state.selectedBranch].name = newName;
            saveState();
            
            // Re-render
            populateBranchDropdowns();
            renderAll();
            showToast(`Agence renommée en "${newName}"`, "success");
        } else {
            showToast("Le nom de l'agence ne peut pas être vide.", "error");
        }
    });

    // Product Modal bindings
    elements.openAddProductModalBtn.addEventListener('click', () => openProductModal());
    elements.closeProductModalBtn.addEventListener('click', closeProductModal);
    elements.cancelProductModalBtn.addEventListener('click', closeProductModal);
    elements.productForm.addEventListener('submit', handleProductFormSubmit);

    // Settings Modal bindings
    elements.openGlobalThresholdModalBtn.addEventListener('click', () => {
        elements.globalThresholdInput.value = state.globalThreshold;
        elements.settingsModal.classList.add('active');
    });
    elements.closeSettingsModalBtn.addEventListener('click', () => elements.settingsModal.classList.remove('active'));
    elements.cancelSettingsModalBtn.addEventListener('click', () => elements.settingsModal.classList.remove('active'));
    elements.saveSettingsBtn.addEventListener('click', () => {
        const val = parseInt(elements.globalThresholdInput.value);
        if (!isNaN(val) && val >= 0) {
            state.globalThreshold = val;
            saveState();
            elements.settingsModal.classList.remove('active');
            renderAll();
            showToast(`Seuil d'alerte global défini à ${val}`, "success");
        }
    });

    // Import / Export bindings
    elements.exportJsonBtn.addEventListener('click', handleExportJson);
    elements.exportCsvBtn.addEventListener('click', handleExportCsv);
    elements.copyExportBtn.addEventListener('click', handleCopyExport);
    
    // File drag & drop and upload
    const uploader = document.querySelector('.file-uploader-area');
    uploader.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelect);
    
    uploader.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploader.style.borderColor = 'var(--accent-primary)';
        uploader.style.backgroundColor = 'var(--accent-light)';
    });
    uploader.addEventListener('dragleave', () => {
        uploader.style.borderColor = 'var(--border-color)';
        uploader.style.backgroundColor = 'transparent';
    });
    uploader.addEventListener('drop', (e) => {
        e.preventDefault();
        uploader.style.borderColor = 'var(--border-color)';
        uploader.style.backgroundColor = 'transparent';
        if (e.dataTransfer.files.length > 0) {
            processFile(e.dataTransfer.files[0]);
        }
    });

    elements.runImportBtn.addEventListener('click', handleTextImport);

    // Clicking branch header in Global Table navigates directly to that branch editor!
    elements.globalStockTable.querySelector('thead').addEventListener('click', (e) => {
        const th = e.target.closest('.branch-col');
        if (th) {
            const branchId = parseInt(th.getAttribute('data-branch'));
            if (!isNaN(branchId)) {
                state.selectedBranch = branchId;
                saveState();
                switchTab('tab-branches');
                // Set branch dropdown selection
                elements.branchSelector.value = branchId;
                elements.branchNameInput.value = state.branches[branchId].name;
                renderBranchView();
            }
        }
    });
}

// Tabs Switch Routing
function switchTab(tabId) {
    state.activeTab = tabId;
    saveState();

    // Set Active class to tab buttons
    document.querySelectorAll('.nav-tab').forEach(btn => {
        if (btn.getAttribute('data-tab') === tabId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Set Active class to section content cards
    document.querySelectorAll('.tab-content').forEach(section => {
        if (section.id === tabId) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });

    // Render logic specific to each tab if needed
    if (tabId === 'tab-analytics') {
        renderAnalytics();
    } else if (tabId === 'tab-branches') {
        renderBranchView();
    } else if (tabId === 'tab-global') {
        renderGlobalTable();
    }
}

// Generate the 10 inputs for stocks inside the "Add Product" form
function setupInitialStockForm() {
    elements.initialStocksContainer.innerHTML = "";
    for (let i = 0; i < 10; i++) {
        const group = document.createElement('div');
        group.className = 'form-group';
        
        const labelText = document.createElement('label');
        labelText.setAttribute('for', `init-stock-${i}`);
        labelText.textContent = state.branches[i].name;
        labelText.className = 'branch-label-sync';
        labelText.setAttribute('data-id', i);
        
        const input = document.createElement('input');
        input.type = 'number';
        input.id = `init-stock-${i}`;
        input.min = '0';
        input.value = '0';
        input.required = true;
        
        group.appendChild(labelText);
        group.appendChild(input);
        elements.initialStocksContainer.appendChild(group);
    }
}

// Populate Branch Selectors
function populateBranchDropdowns() {
    // Save current selection
    const currentSel = elements.branchSelector.value || "0";
    
    // Clear and fill
    elements.branchSelector.innerHTML = "";
    state.branches.forEach(b => {
        const opt = document.createElement('option');
        opt.value = b.id;
        opt.textContent = b.name;
        elements.branchSelector.appendChild(opt);
    });
    
    // Restore select value
    elements.branchSelector.value = state.selectedBranch;
    elements.branchNameInput.value = state.branches[state.selectedBranch].name;

    // Update global table header names
    const tableHeaderCols = elements.globalStockTable.querySelectorAll('thead th.branch-col');
    tableHeaderCols.forEach(th => {
        const id = parseInt(th.getAttribute('data-branch'));
        th.textContent = state.branches[id].name.length > 10 ? state.branches[id].name.substring(0,8) + '..' : state.branches[id].name;
        th.setAttribute('title', state.branches[id].name);
    });

    // Update modal input labels
    document.querySelectorAll('.branch-label-sync').forEach(lbl => {
        const id = parseInt(lbl.getAttribute('data-id'));
        lbl.textContent = state.branches[id].name;
    });
}

// Populates Category Filters in Global Table
function populateCategoryFilter() {
    const currentSel = elements.categoryFilter.value || "all";
    
    // Extract unique categories
    const categories = [...new Set(state.products.map(p => p.category))].filter(Boolean).sort();
    
    elements.categoryFilter.innerHTML = '<option value="all">Toutes les catégories</option>';
    categories.forEach(cat => {
        const opt = document.createElement('option');
        opt.value = cat;
        opt.textContent = cat;
        elements.categoryFilter.appendChild(opt);
    });
    
    // Restore selection
    elements.categoryFilter.value = currentSel;
}

// Render All Components
function renderAll() {
    populateBranchDropdowns();
    populateCategoryFilter();
    renderHeaderStats();
    renderGlobalTable();
    renderBranchView();
}

// Renders the global stats cards in header
function renderHeaderStats() {
    let totalItems = state.products.length;
    let totalValue = 0;
    let lowStockCount = 0;

    state.products.forEach(p => {
        const productTotalStock = p.stocks.reduce((a, b) => a + b, 0);
        totalValue += productTotalStock * p.price;
        
        // Check if total stock is below the product threshold
        const threshold = p.alertThreshold !== undefined ? p.alertThreshold : state.globalThreshold;
        
        // Or if any specific branch is below threshold? 
        // Typically, we check the global sum or individual warnings. Let's flag if any branch has stock below the threshold.
        const isLowInAnyBranch = p.stocks.some(qty => qty <= threshold);
        if (isLowInAnyBranch) {
            lowStockCount++;
        }
    });

    elements.statTotalItems.textContent = totalItems;
    elements.statTotalValue.textContent = formatCurrency(totalValue);
    elements.statLowStock.textContent = lowStockCount;
}

// Render Global Matrix Table
function renderGlobalTable() {
    const searchVal = elements.globalSearch.value.trim().toLowerCase();
    const catVal = elements.categoryFilter.value;
    const statusVal = elements.statusFilter.value;
    
    elements.globalStockBody.innerHTML = "";
    
    // Filter Products
    const filtered = state.products.filter(p => {
        // Search Filter
        const matchesSearch = !searchVal || 
            p.name.toLowerCase().includes(searchVal) || 
            p.code.toLowerCase().includes(searchVal) || 
            p.category.toLowerCase().includes(searchVal);
            
        // Category Filter
        const matchesCat = catVal === "all" || p.category === catVal;
        
        // Status Filter
        const totalStock = p.stocks.reduce((a, b) => a + b, 0);
        const threshold = p.alertThreshold !== undefined ? p.alertThreshold : state.globalThreshold;
        
        let matchesStatus = true;
        if (statusVal === "in-stock") {
            matchesStatus = p.stocks.every(qty => qty > threshold);
        } else if (statusVal === "low-stock") {
            matchesStatus = p.stocks.some(qty => qty <= threshold && qty > 0);
        } else if (statusVal === "out-of-stock") {
            matchesStatus = p.stocks.some(qty => qty === 0);
        }
        
        return matchesSearch && matchesCat && matchesStatus;
    });

    if (filtered.length === 0) {
        elements.globalEmptyState.style.display = "flex";
        elements.globalStockTable.style.display = "none";
        return;
    }

    elements.globalEmptyState.style.display = "none";
    elements.globalStockTable.style.display = "table";

    filtered.forEach(p => {
        const tr = document.createElement('tr');
        const totalQty = p.stocks.reduce((a, b) => a + b, 0);
        const totalValue = totalQty * p.price;
        const threshold = p.alertThreshold !== undefined ? p.alertThreshold : state.globalThreshold;

        // Sticky Code & Name Columns
        tr.innerHTML = `
            <td class="sticky-col col-code" title="Double-cliquez pour éditer l'article">${p.code}</td>
            <td class="sticky-col col-name" title="${p.name}">${p.name}</td>
            <td><span class="info-badge">${p.category}</span></td>
            <td>${formatCurrency(p.price)}</td>
        `;

        // 10 Branches Quantities Columns
        p.stocks.forEach((qty, idx) => {
            let statusClass = "in-stock";
            if (qty === 0) statusClass = "out-of-stock";
            else if (qty <= threshold) statusClass = "low-stock";

            const td = document.createElement('td');
            td.className = `branch-col ${statusClass}`;
            td.innerHTML = qty === 0 ? '<span class="stock-dot"></span>0' : `<span class="stock-dot"></span>${qty}`;
            td.title = `${state.branches[idx].name} : ${qty} unités (Seuil: ${threshold})`;
            tr.appendChild(td);
        });

        // Totals Columns
        let totalStatusClass = "in-stock";
        if (totalQty === 0) totalStatusClass = "out-of-stock";
        else if (totalQty <= (threshold * 3)) totalStatusClass = "low-stock"; // Arbitrary global low stock threshold for the sum

        tr.innerHTML += `
            <td class="total-col ${totalStatusClass}">${totalQty}</td>
            <td class="value-col">${formatCurrency(totalValue)}</td>
        `;

        // Double-click row to edit details
        tr.addEventListener('dblclick', () => {
            openProductModal('edit', p.code);
        });

        elements.globalStockBody.appendChild(tr);
    });
}

// Render Branch Specific Inventory Tab
function renderBranchView() {
    elements.selectedBranchTitle.textContent = state.branches[state.selectedBranch].name;
    elements.branchSelector.value = state.selectedBranch;
    renderBranchTable();
}

// Render Branch Detailed Editor Table
function renderBranchTable() {
    const searchVal = elements.branchSearchInput.value.trim().toLowerCase();
    elements.branchStockBody.innerHTML = "";
    
    const filtered = state.products.filter(p => {
        return !searchVal || 
            p.name.toLowerCase().includes(searchVal) || 
            p.code.toLowerCase().includes(searchVal) || 
            p.category.toLowerCase().includes(searchVal);
    });

    if (filtered.length === 0) {
        elements.branchEmptyState.style.display = "flex";
        elements.branchStockBody.parentElement.style.display = "none";
        return;
    }

    elements.branchEmptyState.style.display = "none";
    elements.branchStockBody.parentElement.style.display = "table";

    filtered.forEach(p => {
        const tr = document.createElement('tr');
        const qty = p.stocks[state.selectedBranch];
        const threshold = p.alertThreshold !== undefined ? p.alertThreshold : state.globalThreshold;
        
        let statusClass = "in-stock";
        if (qty === 0) statusClass = "out-of-stock";
        else if (qty <= threshold) statusClass = "low-stock";

        tr.innerHTML = `
            <td class="col-code">${p.code}</td>
            <td><strong>${p.name}</strong></td>
            <td><span class="info-badge">${p.category}</span></td>
            <td>${formatCurrency(p.price)}</td>
            <td>
                <input type="number" class="table-inline-input" min="0" value="${threshold}" data-code="${p.code}" style="width: 60px; text-align: center; padding: 0.25rem;">
            </td>
            <td class="qty-control-header">
                <div class="qty-control-wrapper ${statusClass}">
                    <button class="qty-btn btn-minus" data-code="${p.code}"><i class="fa-solid fa-minus"></i></button>
                    <input type="number" class="qty-input" min="0" value="${qty}" data-code="${p.code}">
                    <button class="qty-btn btn-plus" data-code="${p.code}"><i class="fa-solid fa-plus"></i></button>
                </div>
            </td>
            <td class="row-actions-cell">
                <button class="btn btn-icon btn-danger-outline btn-sm delete-prod-btn" data-code="${p.code}" title="Supprimer l'article du catalogue global">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </td>
        `;

        // Bind quick inputs quantity increment/decrement
        tr.querySelector('.btn-minus').addEventListener('click', () => adjustStock(p.code, -1));
        tr.querySelector('.btn-plus').addEventListener('click', () => adjustStock(p.code, 1));
        
        // Manual input change
        const qInput = tr.querySelector('.qty-input');
        qInput.addEventListener('change', (e) => {
            let newVal = parseInt(e.target.value);
            if (isNaN(newVal) || newVal < 0) newVal = 0;
            updateStock(p.code, newVal);
        });

        // Threshold change handler
        const tInput = tr.querySelector('.table-inline-input');
        tInput.addEventListener('change', (e) => {
            let newVal = parseInt(e.target.value);
            if (isNaN(newVal) || newVal < 0) newVal = 0;
            updateProductThreshold(p.code, newVal);
        });

        // Delete product global catalog
        tr.querySelector('.delete-prod-btn').addEventListener('click', () => {
            if (confirm(`Voulez-vous vraiment supprimer définitivement l'article "${p.name}" (${p.code}) de toutes les agences ?`)) {
                deleteProduct(p.code);
            }
        });

        elements.branchStockBody.appendChild(tr);
    });
}

// Adjust Stock relatively (+/-)
function adjustStock(code, delta) {
    const product = state.products.find(p => p.code === code);
    if (product) {
        let currentQty = product.stocks[state.selectedBranch];
        let newQty = currentQty + delta;
        if (newQty < 0) newQty = 0;
        
        product.stocks[state.selectedBranch] = newQty;
        saveState();
        renderHeaderStats();
        
        // Efficiently update elements in DOM without full redraw if active tab is branch
        if (state.activeTab === 'tab-branches') {
            const row = Array.from(elements.branchStockBody.rows).find(r => r.cells[0].textContent === code);
            if (row) {
                const qInput = row.querySelector('.qty-input');
                qInput.value = newQty;
                
                // Adjust class warning
                const wrapper = row.querySelector('.qty-control-wrapper');
                const threshold = product.alertThreshold !== undefined ? product.alertThreshold : state.globalThreshold;
                wrapper.className = "qty-control-wrapper";
                if (newQty === 0) wrapper.classList.add("out-of-stock");
                else if (newQty <= threshold) wrapper.classList.add("low-stock");
                else wrapper.classList.add("in-stock");
            }
        }
    }
}

// Update Stock absolutely
function updateStock(code, qty) {
    const product = state.products.find(p => p.code === code);
    if (product) {
        product.stocks[state.selectedBranch] = qty;
        saveState();
        renderHeaderStats();
        
        // Update styling
        if (state.activeTab === 'tab-branches') {
            const row = Array.from(elements.branchStockBody.rows).find(r => r.cells[0].textContent === code);
            if (row) {
                const wrapper = row.querySelector('.qty-control-wrapper');
                const threshold = product.alertThreshold !== undefined ? product.alertThreshold : state.globalThreshold;
                wrapper.className = "qty-control-wrapper";
                if (qty === 0) wrapper.classList.add("out-of-stock");
                else if (qty <= threshold) wrapper.classList.add("low-stock");
                else wrapper.classList.add("in-stock");
            }
        }
    }
}

// Update specific alert threshold for an article
function updateProductThreshold(code, val) {
    const product = state.products.find(p => p.code === code);
    if (product) {
        product.alertThreshold = val;
        saveState();
        renderHeaderStats();
        showToast(`Seuil d'alerte pour ${code} mis à jour à ${val}`, "success");
    }
}

// Delete Product Globally
function deleteProduct(code) {
    state.products = state.products.filter(p => p.code !== code);
    saveState();
    renderAll();
    showToast("Article supprimé définitivement du catalogue", "success");
}

// Open Product Modal (Add or Edit)
let editingProductCode = null;
function openProductModal(mode = 'add', code = null) {
    editingProductCode = code;
    setupInitialStockForm(); // Refresh branch names inside form inputs

    if (mode === 'edit' && code) {
        const prod = state.products.find(p => p.code === code);
        if (prod) {
            elements.modalProductTitle.innerHTML = `<i class="fa-solid fa-pen-to-square"></i> Éditer l'article ${prod.code}`;
            elements.productCode.value = prod.code;
            elements.productCode.readOnly = true;
            elements.productName.value = prod.name;
            elements.productCategory.value = prod.category;
            elements.productPrice.value = prod.price;
            elements.productAlertThreshold.value = prod.alertThreshold !== undefined ? prod.alertThreshold : state.globalThreshold;
            
            // Set values for initial stock fields
            for (let i = 0; i < 10; i++) {
                const input = document.getElementById(`init-stock-${i}`);
                if (input) input.value = prod.stocks[i];
            }
        }
    } else {
        elements.modalProductTitle.innerHTML = `<i class="fa-solid fa-circle-plus"></i> Ajouter un nouvel article`;
        elements.productCode.value = "";
        elements.productCode.readOnly = false;
        elements.productName.value = "";
        elements.productCategory.value = "";
        elements.productPrice.value = "";
        elements.productAlertThreshold.value = state.globalThreshold;
        
        // Zero out initial stock fields
        for (let i = 0; i < 10; i++) {
            const input = document.getElementById(`init-stock-${i}`);
            if (input) input.value = "0";
        }
    }

    elements.productModal.classList.add('active');
}

// Close Product Modal
function closeProductModal() {
    elements.productModal.classList.remove('active');
    editingProductCode = null;
}

// Handle Form Submission Product Add/Edit
function handleProductFormSubmit(e) {
    e.preventDefault();
    
    const code = elements.productCode.value.trim().toUpperCase();
    const name = elements.productName.value.trim();
    const category = elements.productCategory.value.trim();
    const price = parseFloat(elements.productPrice.value);
    const alertThreshold = parseInt(elements.productAlertThreshold.value);
    
    if (!code || !name || !category || isNaN(price) || isNaN(alertThreshold)) {
        showToast("Erreur: Veuillez remplir tous les champs correctement.", "error");
        return;
    }

    // Capture stock fields
    const stocks = [];
    for (let i = 0; i < 10; i++) {
        const input = document.getElementById(`init-stock-${i}`);
        stocks.push(input ? parseInt(input.value) || 0 : 0);
    }

    if (editingProductCode) {
        // Edit mode
        const index = state.products.findIndex(p => p.code === editingProductCode);
        if (index > -1) {
            state.products[index].name = name;
            state.products[index].category = category;
            state.products[index].price = price;
            state.products[index].alertThreshold = alertThreshold;
            state.products[index].stocks = stocks;
            showToast("Article mis à jour avec succès !", "success");
        }
    } else {
        // Add Mode
        const exists = state.products.some(p => p.code === code);
        if (exists) {
            showToast("Erreur: Un article avec ce code existe déjà.", "error");
            return;
        }

        state.products.push({
            code, name, category, price, alertThreshold, stocks
        });
        showToast("Nouvel article ajouté au catalogue !", "success");
    }

    saveState();
    closeProductModal();
    renderAll();
}

// Render Tab 3: Analytics (Chart.js integrations)
function renderAnalytics() {
    let totalItems = state.products.length;
    let totalValue = 0;
    let rupturesCount = 0;
    
    // Values per branch
    const branchValues = Array(10).fill(0);
    const branchQuantities = Array(10).fill(0);
    const categoryShares = {};

    state.products.forEach(p => {
        const threshold = p.alertThreshold !== undefined ? p.alertThreshold : state.globalThreshold;
        
        p.stocks.forEach((qty, idx) => {
            branchValues[idx] += qty * p.price;
            branchQuantities[idx] += qty;
            if (qty === 0) {
                rupturesCount++;
            }
        });
        
        const prodTotalQty = p.stocks.reduce((a, b) => a + b, 0);
        totalValue += prodTotalQty * p.price;
        
        if (!categoryShares[p.category]) {
            categoryShares[p.category] = 0;
        }
        categoryShares[p.category] += prodTotalQty * p.price;
    });

    // Calc Average branch value
    const avgVal = totalValue / 10;
    
    // Calc Availability rate (% of non-zero stock items across all agencies)
    const totalSlots = totalItems * 10;
    const availabilityRate = totalSlots > 0 ? ((totalSlots - rupturesCount) / totalSlots) * 100 : 100;

    elements.analyticsAvgValue.textContent = formatCurrency(avgVal);
    elements.analyticsAvailability.textContent = `${availabilityRate.toFixed(1)} %`;
    elements.analyticsRuptures.textContent = rupturesCount;

    // Destroy existing Chart.js instances if any to recreate
    Object.keys(charts).forEach(cName => {
        if (charts[cName]) {
            charts[cName].destroy();
        }
    });

    // Theme responsive chart colors
    const isDark = document.body.classList.contains('theme-dark');
    const labelColor = isDark ? '#9ca3af' : '#475569';
    const gridColor = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)';

    // Chart 1: Branch Value Distribution
    const ctxBranch = document.getElementById('chartBranchDistribution').getContext('2d');
    charts.branchDistribution = new Chart(ctxBranch, {
        type: 'bar',
        data: {
            labels: state.branches.map(b => b.name),
            datasets: [{
                label: 'Valeur du stock (FCFA)',
                data: branchValues,
                backgroundColor: 'rgba(99, 102, 241, 0.65)',
                borderColor: '#6366f1',
                borderWidth: 2,
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: labelColor }
                },
                y: {
                    grid: { color: gridColor },
                    ticks: { color: labelColor }
                }
            }
        }
    });

    // Chart 2: Category Share
    const catLabels = Object.keys(categoryShares);
    const catData = Object.values(categoryShares);
    const ctxCategory = document.getElementById('chartCategoryShare').getContext('2d');
    
    const donutColors = [
        'rgba(99, 102, 241, 0.7)',
        'rgba(14, 165, 233, 0.7)',
        'rgba(16, 185, 129, 0.7)',
        'rgba(245, 158, 11, 0.7)',
        'rgba(239, 68, 68, 0.7)',
        'rgba(168, 85, 247, 0.7)'
    ];

    charts.categoryShare = new Chart(ctxCategory, {
        type: 'doughnut',
        data: {
            labels: catLabels.length > 0 ? catLabels : ['Aucune'],
            datasets: [{
                data: catData.length > 0 ? catData : [0],
                backgroundColor: donutColors,
                borderWidth: 1,
                borderColor: isDark ? '#111827' : '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: { color: labelColor }
                }
            }
        }
    });

    // Chart 3: Top 10 Products by Value
    const sortedProds = [...state.products]
        .map(p => {
            const totalStock = p.stocks.reduce((a, b) => a + b, 0);
            return {
                name: p.name,
                code: p.code,
                value: totalStock * p.price
            };
        })
        .sort((a, b) => b.value - a.value)
        .slice(0, 10);

    const ctxTop = document.getElementById('chartTopProducts').getContext('2d');
    charts.topProducts = new Chart(ctxTop, {
        type: 'bar',
        data: {
            labels: sortedProds.map(p => `${p.name} (${p.code})`),
            datasets: [{
                label: 'Valeur Totale (FCFA)',
                data: sortedProds.map(p => p.value),
                backgroundColor: 'rgba(14, 165, 233, 0.65)',
                borderColor: '#0ea5e9',
                borderWidth: 2,
                borderRadius: 4
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { color: labelColor }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: labelColor }
                }
            }
        }
    });
}

// Tab 4: Export JSON
function handleExportJson() {
    const dataStr = JSON.stringify(state, null, 2);
    elements.exportTextarea.value = dataStr;
    elements.copyExportBtn.disabled = false;
    showToast("Sauvegarde JSON générée avec succès !", "success");
}

// Tab 4: Export CSV (Synthèse)
function handleExportCsv() {
    // Columns headers
    let csvContent = "Code;Désignation;Catégorie;Prix Unitaire;";
    state.branches.forEach(b => {
        csvContent += `${b.name};`;
    });
    csvContent += "Stock Total;Valeur Totale\n";

    // Products rows
    state.products.forEach(p => {
        const totalQty = p.stocks.reduce((a, b) => a + b, 0);
        const totalValue = totalQty * p.price;
        
        csvContent += `"${p.code}";"${p.name.replace(/"/g, '""')}";"${p.category}";${p.price.toFixed(0)};`;
        
        p.stocks.forEach(qty => {
            csvContent += `${qty};`;
        });
        
        csvContent += `${totalQty};${totalValue.toFixed(0)}\n`;
    });

    // Convert CSV to Downloadable File trigger
    const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `synthèse_stock_global_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast("Téléchargement du fichier CSV initié !", "success");
}

// Copy Export Code
function handleCopyExport() {
    elements.exportTextarea.select();
    document.execCommand('copy');
    showToast("Copié dans le presse-papiers !", "success");
}

// File Selector Import
function handleFileSelect(e) {
    if (e.target.files.length > 0) {
        processFile(e.target.files[0]);
    }
}

// File Processor (JSON or CSV)
function processFile(file) {
    const reader = new FileReader();
    const isJson = file.name.endsWith('.json');
    const isCsv = file.name.endsWith('.csv');
    
    reader.onload = (e) => {
        const text = e.target.result;
        elements.importTextarea.value = text;
        
        if (isJson) {
            document.querySelector('input[name="importMode"][value="json"]').checked = true;
        } else if (isCsv) {
            document.querySelector('input[name="importMode"][value="csv"]').checked = true;
        }
        
        showToast(`Fichier "${file.name}" chargé dans le champ d'importation`, "success");
    };
    reader.readAsText(file);
}

// Handle Import Process Execution
function handleTextImport() {
    const val = elements.importTextarea.value.trim();
    if (!val) {
        showToast("Erreur: Le champ de texte d'importation est vide.", "error");
        return;
    }
    
    const mode = document.querySelector('input[name="importMode"]:checked').value;
    
    if (mode === 'json') {
        try {
            const parsed = JSON.parse(val);
            if (parsed.products && Array.isArray(parsed.products)) {
                // Restore State
                state.products = parsed.products;
                if (parsed.branches && parsed.branches.length === 10) {
                    state.branches = parsed.branches;
                }
                if (parsed.globalThreshold !== undefined) {
                    state.globalThreshold = parsed.globalThreshold;
                }
                saveState();
                renderAll();
                elements.importTextarea.value = "";
                showToast("Importation JSON réussie avec succès !", "success");
            } else {
                showToast("Erreur: Format JSON invalide ou structure absente.", "error");
            }
        } catch (e) {
            showToast("Erreur de décodage du fichier JSON.", "error");
        }
    } else {
        // CSV Catalog Import
        try {
            const lines = val.split('\n');
            const newProducts = [];
            let count = 0;
            
            // Assume format: Code;Name;Category;Price;Threshold;Stock_Ag1;Stock_Ag2... (or just product catalog details)
            lines.forEach((line, index) => {
                if (index === 0 || !line.trim()) return; // Skip headers / empty lines
                
                const cols = line.split(/[;,]/).map(col => col.replace(/^["']|["']$/g, '').trim());
                if (cols.length >= 4) {
                    const code = cols[0].toUpperCase();
                    const name = cols[1];
                    const category = cols[2];
                    const price = parseFloat(cols[3].replace(',', '.'));
                    
                    if (!code || !name || isNaN(price)) return;
                    
                    // Parse optional alert threshold
                    let threshold = state.globalThreshold;
                    if (cols[4] && !isNaN(parseInt(cols[4]))) {
                        threshold = parseInt(cols[4]);
                    }
                    
                    // Parse optional initial stocks (for 10 branches if present, else 0)
                    const stocks = Array(10).fill(0);
                    for (let i = 0; i < 10; i++) {
                        const colIdx = 5 + i;
                        if (cols[colIdx] && !isNaN(parseInt(cols[colIdx]))) {
                            stocks[i] = parseInt(cols[colIdx]);
                        }
                    }
                    
                    newProducts.push({
                        code, name, category, price, alertThreshold: threshold, stocks
                    });
                    count++;
                }
            });
            
            if (newProducts.length > 0) {
                state.products = newProducts;
                saveState();
                renderAll();
                elements.importTextarea.value = "";
                showToast(`Importation réussie de ${count} articles du catalogue !`, "success");
            } else {
                showToast("Erreur: Aucun article valide n'a été détecté dans le CSV.", "error");
            }
        } catch (e) {
            showToast("Erreur de traitement du fichier CSV.", "error");
        }
    }
}

// Show Toast Notification
function showToast(message, type = "success") {
    elements.toast.className = `toast-notification ${type}`;
    elements.toast.querySelector('.toast-message').textContent = message;
    
    // Change icon based on type
    const icon = elements.toast.querySelector('.toast-icon');
    if (type === "success") {
        icon.className = "fa-solid fa-circle-check toast-icon";
    } else {
        icon.className = "fa-solid fa-triangle-exclamation toast-icon";
    }
    
    elements.toast.classList.add('active');
    setTimeout(() => {
        elements.toast.classList.remove('active');
    }, 3000);
}

// Toggle Theme Handler
function toggleTheme() {
    if (state.theme === 'dark') {
        state.theme = 'light';
    } else {
        state.theme = 'dark';
    }
    saveState();
    applyTheme();
    
    // Rerender analytics charts since grid/labels colors changed
    if (state.activeTab === 'tab-analytics') {
        renderAnalytics();
    }
    showToast(`Mode ${state.theme === 'dark' ? 'sombre' : 'clair'} activé`, "success");
}

// Apply Theme class to HTML body
function applyTheme() {
    if (state.theme === 'light') {
        document.body.classList.remove('theme-dark');
        document.body.classList.add('theme-light');
        elements.themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
    } else {
        document.body.classList.remove('theme-light');
        document.body.classList.add('theme-dark');
        elements.themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }
}

// Format Currency
function formatCurrency(value) {
    const formatted = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(value);
    return `${formatted} FCFA`;
}

// DOM loaded init entry point
document.addEventListener('DOMContentLoaded', init);
