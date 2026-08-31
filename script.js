// =======================================
// TON CODE EXISTANT CONTINUE ICI
// =======================================

// Stock Management Application
const app = {
    data: {
        products: [],
        suppliers: [],
        stockMovements: [],
        sales: [],
        loans: [],
        warehouses: [
            { id: 'warehouse-general', name: '📦 Magasin Général', type: 'general', location: 'Centre', isActive: true }
        ],
        warehouseMovements: [],
        pointsOfSale: [
            { id: 'pos-1', name: 'Point de Vente 1', location: 'Centre-ville', isActive: true },
            { id: 'pos-2', name: 'Point de Vente 2', location: 'Banlieue', isActive: true },
            { id: 'pos-3', name: 'Point de Vente 3', location: 'Zone Industrielle', isActive: true }
        ],
        categories: ['Électronique', 'Alimentaire', 'Textile', 'Mobilier', 'Autres'],
        users: [
            { id: 'admin', username: 'MICHEL', password: '123456789', role: 'admin', name: 'Administrateur' }
        ],
        pointOfSaleStock: [], // { productId, pointOfSaleId, quantity }
        sellerProductAssignments: [], // { sellerId, productId, quantity, assignedDate }
        currentUser: null
        
    },
    

    currentLoanFilter: 'all',

    init() {
        this.loadData();
        this.setupEventListeners();
        
        // Check for saved user session
        const savedUser = localStorage.getItem("currentUser");
        if (savedUser) {
            this.data.currentUser = JSON.parse(savedUser);
            document.getElementById("login-screen").style.display = "none";
            document.querySelector("main").style.display = "block";
            document.querySelector(".desktop-sidebar").style.display = "block";
            this.updateNavigationForUser();
        }
        
        this.navigate('dashboard');
        this.updateDashboard();
        lucide.createIcons();
        
        // Set default date inputs to today
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('sales-filter-date')?.setAttribute('value', today);
        document.getElementById('report-date')?.setAttribute('value', today);
    },

    setupEventListeners() {
        // Close modal when clicking outside
        document.getElementById('modal-overlay')?.addEventListener('click', (e) => {
            if (e.target.id === 'modal-overlay') this.closeModal();
        });
    },

    updateNavigationForUser() {
        const user = this.data.currentUser;
        if (!user) return;

        // Hide/show navigation items based on role
        const adminOnlyItems = ['nav-stock', 'nav-warehouse', 'nav-loans', 'nav-suppliers', 'nav-stores', 'nav-sellers', 'nav-pos-activity'];
        const sellerItems = ['nav-dashboard', 'nav-products', 'nav-sales', 'nav-history'];

        if (user.role === 'admin') {
            // Show all items for admin
            adminOnlyItems.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'flex';
            });
            sellerItems.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'flex';
            });
        } else if (user.role === 'seller') {
            // Hide admin-only items for sellers
            adminOnlyItems.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            // Show seller items
            sellerItems.forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'flex';
            });
        }

        // Update sidebar title
        const sidebarTitle = document.querySelector('.desktop-sidebar .font-bold.text-lg');
        if (sidebarTitle) {
            sidebarTitle.textContent = user.role === 'admin' ? 'StockMaster' : `Vendeur: ${user.name}`;
        }

        // Hide/show product management buttons based on role
        const newProductBtn = document.getElementById('new-product-btn');
        if (newProductBtn) {
            newProductBtn.style.display = user.role === 'admin' ? 'flex' : 'none';
        }
    },

    

    // Data Management
    loadData() {
        const saved = localStorage.getItem('stockmaster_data');
        if (saved) {
            this.data = JSON.parse(saved);
            // Ensure all arrays exist
            if (!this.data.stockMovements) this.data.stockMovements = [];
            if (!this.data.sales) this.data.sales = [];
            if (!this.data.loans) this.data.loans = [];
            if (!this.data.warehouseMovements) this.data.warehouseMovements = [];
            if (!this.data.pointsOfSale) this.data.pointsOfSale = [
                { id: 'pos-1', name: 'Point de Vente 1', location: 'Centre-ville', isActive: true },
                { id: 'pos-2', name: 'Point de Vente 2', location: 'Banlieue', isActive: true },
                { id: 'pos-3', name: 'Point de Vente 3', location: 'Zone Industrielle', isActive: true }
            ];
            if (!this.data.warehouses) this.data.warehouses = [
                { id: 'warehouse-general', name: '📦 Magasin Général', type: 'general', location: 'Centre', isActive: true }
            ];
            if (!this.data.users) this.data.users = [
                { id: 'admin', username: 'MICHEL', password: '123456789', role: 'admin', name: 'Administrateur' }
            ];
            if (!this.data.pointOfSaleStock) this.data.pointOfSaleStock = [];
            if (!this.data.sellerProductAssignments) this.data.sellerProductAssignments = [];
            if (!this.data.currentUser) this.data.currentUser = null;
        }
        this.saveData();
    },

    saveData() {
        localStorage.setItem('stockmaster_data', JSON.stringify(this.data));
    },

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Navigation
    navigate(section) {
        // Hide all sections
        document.querySelectorAll('main > section').forEach(s => s.classList.add('hidden'));
        // Show target section
        document.getElementById(`section-${section}`)?.classList.remove('hidden');
        
        // Update sidebar active state
        document.querySelectorAll('.sidebar-link').forEach(link => link.classList.remove('active'));
        document.getElementById(`nav-${section}`)?.classList.add('active');
        
        // Load section data
        if (section === 'products') this.loadProducts();
        if (section === 'stock') this.loadStockMovements();
        if (section === 'sales') this.loadSales();
        if (section === 'loans') this.loadLoans();
        if (section === 'suppliers') this.loadSuppliers();
        if (section === 'warehouse') this.loadWarehouse();
        if (section === 'sellers') this.loadSellers();
        if (section === 'stores') this.loadStores();
        if (section === 'pos-activity') this.loadPOSActivity();
        if (section === 'history') this.generateReport();
        if (section === 'dashboard') this.updateDashboard();
        
        lucide.createIcons();
    },

    toggleMobileMenu() {
        const overlay = document.getElementById('mobile-menu-overlay');
        overlay.classList.toggle('hidden');
    },

    // =============================
    // ACTIVITÉ POS PROFESSIONNELLE
    // =============================

    currentSelectedPOS: null,
    posTimeFilter: 'today',
    posChart: null,
    lastUpdateTime: null,

    loadPOSActivity() {
        this.posTimeFilter = 'today';
        document.getElementById('pos-time-filter').value = this.posTimeFilter;
        this.lastUpdateTime = new Date();

        // Initialize components
        this.loadGlobalPOSKPIs();
        this.loadPOSPerformanceList();
        this.initializePOSChart();
        this.loadTopProducts();
        this.loadPerformanceInsights();
        this.loadPOSAlerts();

        // Auto-select first POS if available
        if (this.data.pointsOfSale.length > 0) {
            this.selectPOS(this.data.pointsOfSale[0].id);
        }

        // Show welcome message
        this.showToast('Tableau de bord chargé avec succès', 'success');
    },

    updatePOSTimeFilter() {
        this.posTimeFilter = document.getElementById('pos-time-filter').value;
        this.refreshPOSData();
    },

    refreshPOSData() {
        // Add loading animation
        const btn = event.target.closest('button');
        const originalHTML = btn.innerHTML;
        btn.innerHTML = '<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i> Actualisation...';
        btn.disabled = true;

        setTimeout(() => {
            this.lastUpdateTime = new Date();
            this.loadGlobalPOSKPIs();
            this.loadPOSPerformanceList();
            this.updatePOSChart();
            if (this.currentSelectedPOS) {
                this.loadSelectedPOSDetails();
            }
            this.loadTopProducts();
            this.loadPerformanceInsights();
            this.loadPOSAlerts();

            btn.innerHTML = originalHTML;
            btn.disabled = false;
            lucide.createIcons();

            // Update last update time
            if (this.currentSelectedPOS) {
                document.getElementById('selected-pos-last-update').textContent = 'Dernière MAJ: ' + this.formatTimeAgo(this.lastUpdateTime);
            }

            this.showToast('Données actualisées avec succès', 'success');
        }, 800);
    },

    loadGlobalPOSKPIs() {
        const period = this.getTimePeriod();
        const allSales = this.getSalesForPeriod(period);

        // Calculate totals
        const totalRevenue = allSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const totalSales = allSales.length;
        const totalProfit = allSales.reduce((sum, s) => sum + s.profit, 0);
        const activePOS = this.data.pointsOfSale.filter(pos => pos.isActive).length;

        // Calculate trends (comparing with previous period)
        const prevPeriod = this.getPreviousPeriod(period);
        const prevSales = this.getSalesForPeriod(prevPeriod);
        const prevRevenue = prevSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const prevSalesCount = prevSales.length;
        const prevProfit = prevSales.reduce((sum, s) => sum + s.profit, 0);

        const revenueTrend = prevRevenue > 0 ? ((totalRevenue - prevRevenue) / prevRevenue * 100) : 0;
        const salesTrend = prevSalesCount > 0 ? ((totalSales - prevSalesCount) / prevSalesCount * 100) : 0;
        const profitTrend = prevProfit > 0 ? ((totalProfit - prevProfit) / prevProfit * 100) : 0;

        // Update UI
        document.getElementById('global-total-revenue').textContent = this.formatCurrency(totalRevenue);
        document.getElementById('global-total-sales').textContent = totalSales.toLocaleString();
        document.getElementById('global-total-profit').textContent = this.formatCurrency(totalProfit);
        document.getElementById('global-active-pos').textContent = activePOS;

        // Update trends
        this.updateTrendIndicator('global-revenue-trend', revenueTrend);
        this.updateTrendIndicator('global-sales-trend', salesTrend);
        this.updateTrendIndicator('global-profit-trend', profitTrend);

        // Update period labels
        const periodLabel = this.getPeriodLabel(period);
        document.getElementById('global-revenue-period').textContent = periodLabel;
        document.getElementById('global-sales-period').textContent = periodLabel;
        document.getElementById('global-profit-period').textContent = periodLabel;
    },

    loadPOSPerformanceList() {
        const container = document.getElementById('pos-performance-list');
        if (!container) return;

        if (this.data.pointsOfSale.length === 0) {
            container.innerHTML = '<div class="text-center py-8"><i data-lucide="store" class="w-12 h-12 text-slate-300 mx-auto mb-2"></i><p class="text-slate-500 text-sm">Aucun point de vente</p></div>';
            lucide.createIcons();
            return;
        }

        const period = this.getTimePeriod();
        const posCards = this.data.pointsOfSale.map(pos => {
            const posSales = this.getSalesForPOSAndPeriod(pos.id, period);
            const revenue = posSales.reduce((sum, s) => sum + s.totalPrice, 0);
            const salesCount = posSales.length;
            const profit = posSales.reduce((sum, s) => sum + s.profit, 0);

            // Calculate performance score (0-100) relative to other POS
            const allRevenues = this.data.pointsOfSale.map(p => {
                const pSales = this.getSalesForPOSAndPeriod(p.id, period);
                return pSales.reduce((sum, s) => sum + s.totalPrice, 0);
            });
            const maxRevenue = Math.max(...allRevenues);
            const performanceScore = maxRevenue > 0 ? (revenue / maxRevenue) * 100 : 0;

            const performanceClass = performanceScore >= 80 ? 'performance-excellent' :
                                   performanceScore >= 60 ? 'performance-good' :
                                   performanceScore >= 40 ? 'performance-average' : 'performance-poor';

            const statusClass = pos.isActive ? 'status-online' : 'status-offline';
            const statusText = pos.isActive ? 'En ligne' : 'Hors ligne';

            return `
                <div onclick="app.selectPOS('${pos.id}')"
                     class="pos-card p-4 rounded-lg border-2 cursor-pointer transition-all hover:shadow-lg ${this.currentSelectedPOS === pos.id ? 'pos-selected ring-2 ring-blue-500' : 'border-slate-200 hover:border-blue-300'}">
                    <div class="flex justify-between items-start mb-3">
                        <div class="flex-1">
                            <p class="font-semibold text-slate-900 truncate">${pos.name}</p>
                            <p class="text-xs text-slate-600 truncate">${pos.location}</p>
                        </div>
                        <div class="flex flex-col items-end gap-1">
                            <div class="w-3 h-3 rounded-full ${performanceClass} shadow-sm"></div>
                            <span class="text-xs text-slate-500 font-medium">${Math.round(performanceScore)}%</span>
                        </div>
                    </div>

                    <div class="grid grid-cols-2 gap-3 text-sm">
                        <div class="bg-slate-50 rounded-lg p-2">
                            <p class="text-slate-500 text-xs">Revenus</p>
                            <p class="font-bold text-green-600 text-sm">${this.formatCurrency(revenue)}</p>
                        </div>
                        <div class="bg-slate-50 rounded-lg p-2">
                            <p class="text-slate-500 text-xs">Ventes</p>
                            <p class="font-bold text-blue-600 text-sm">${salesCount}</p>
                        </div>
                    </div>

                    <div class="mt-3 flex items-center justify-between">
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${statusClass}">
                            ${statusText}
                        </span>
                        <span class="text-xs text-slate-400">${this.formatTimeAgo(pos.lastActivity || new Date())}</span>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = posCards;
        lucide.createIcons();
    },

    selectPOS(posId) {
        this.currentSelectedPOS = posId;
        this.loadPOSPerformanceList();
        this.loadSelectedPOSDetails();
        document.getElementById('selected-pos-details').classList.remove('hidden');

        // Scroll to selected POS details
        setTimeout(() => {
            document.getElementById('selected-pos-details').scrollIntoView({
                behavior: 'smooth',
                block: 'nearest'
            });
        }, 100);
    },

    loadSelectedPOSDetails() {
        const pos = this.data.pointsOfSale.find(p => p.id === this.currentSelectedPOS);
        if (!pos) return;

        const period = this.getTimePeriod();
        const posSales = this.getSalesForPOSAndPeriod(pos.id, period);

        const revenue = posSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const salesCount = posSales.length;
        const profit = posSales.reduce((sum, s) => sum + s.profit, 0);

        const posStock = this.data.pointOfSaleStock.filter(ps => ps.pointOfSaleId === pos.id);
        const stockValue = posStock.reduce((sum, ps) => {
            const product = this.data.products.find(p => p.id === ps.productId);
            return sum + (product ? ps.quantity * product.salePrice : 0);
        }, 0);

        // Update header
        document.getElementById('selected-pos-name').textContent = pos.name;
        document.getElementById('selected-pos-status').className = `inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${pos.isActive ? 'status-online' : 'status-offline'}`;
        document.getElementById('selected-pos-status').innerHTML = `
            <div class="w-1.5 h-1.5 rounded-full bg-current mr-1.5 ${pos.isActive ? 'bg-green-500' : 'bg-red-500'}"></div>
            ${pos.isActive ? 'En ligne' : 'Hors ligne'}
        `;
        document.getElementById('selected-pos-last-update').textContent = 'Dernière MAJ: ' + this.formatTimeAgo(this.lastUpdateTime);

        // Update KPIs
        document.getElementById('selected-pos-revenue').textContent = this.formatCurrency(revenue);
        document.getElementById('selected-pos-sales').textContent = salesCount;
        document.getElementById('selected-pos-profit').textContent = this.formatCurrency(profit);
        document.getElementById('selected-pos-stock').textContent = this.formatCurrency(stockValue);

        // Load recent activity
        this.loadSelectedPOSRecentActivity();
    },

    loadSelectedPOSRecentActivity() {
        const container = document.getElementById('selected-pos-recent-activity');
        if (!container) return;

        const period = this.getTimePeriod();
        const posSales = this.getSalesForPOSAndPeriod(this.currentSelectedPOS, period)
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, 5); // Last 5 transactions

        if (posSales.length === 0) {
            container.innerHTML = '<div class="text-center py-6"><i data-lucide="shopping-bag" class="w-8 h-8 text-slate-300 mx-auto mb-2"></i><p class="text-slate-400 text-sm">Aucune activité récente</p></div>';
            lucide.createIcons();
            return;
        }

        const activityHTML = posSales.map(sale => {
            const time = new Date(sale.date).toLocaleTimeString('fr-FR', {hour: '2-digit', minute: '2-digit'});
            const hasRemaining = (sale.remaining || 0) > 0;

            return `
                <div class="flex items-center justify-between py-3 border-b border-slate-100 last:border-b-0 hover:bg-slate-50 rounded-lg px-2 -mx-2 transition-colors">
                    <div class="flex items-center gap-3">
                        <div class="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-500 rounded-full flex items-center justify-center shadow-sm">
                            <i data-lucide="shopping-cart" class="w-5 h-5 text-white"></i>
                        </div>
                        <div>
                            <p class="text-sm font-medium text-slate-900">${sale.productName}</p>
                            <p class="text-xs text-slate-500">${time} • ${sale.customer} • ${sale.quantity} unité${sale.quantity > 1 ? 's' : ''}</p>
                        </div>
                    </div>
                    <div class="text-right">
                        <p class="text-sm font-bold text-green-600">${this.formatCurrency(sale.totalPrice)}</p>
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${hasRemaining ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}">
                            ${hasRemaining ? 'Partiel' : 'Payé'}
                        </span>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = activityHTML;
        lucide.createIcons();
    },

    initializePOSChart() {
        const ctx = document.getElementById('pos-performance-chart');
        if (!ctx) return;

        this.posChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: 'Revenus',
                    data: [],
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#10b981',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 5,
                    pointHoverRadius: 7
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        callbacks: {
                            label: function(context) {
                                return context.dataset.label + ': ' + context.parsed.y.toLocaleString() + ' CFA';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            callback: function(value) {
                                return value.toLocaleString() + ' CFA';
                            },
                            color: '#64748b'
                        }
                    },
                    x: {
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        },
                        ticks: {
                            color: '#64748b'
                        }
                    }
                }
            }
        });

        this.updatePOSChart();
    },

    updatePOSChart() {
        if (!this.posChart) return;

        const metric = document.getElementById('chart-metric').value;
        const period = this.getTimePeriod();

        // Generate data points for the selected period
        const dataPoints = this.generateChartDataPoints(metric, period);

        this.posChart.data.labels = dataPoints.labels;
        this.posChart.data.datasets[0].data = dataPoints.data;
        this.posChart.data.datasets[0].label = this.getMetricLabel(metric);

        // Update colors based on metric
        const colors = {
            revenue: { border: '#10b981', background: 'rgba(16, 185, 129, 0.1)', point: '#10b981' },
            sales: { border: '#3b82f6', background: 'rgba(59, 130, 246, 0.1)', point: '#3b82f6' },
            profit: { border: '#8b5cf6', background: 'rgba(139, 92, 246, 0.1)', point: '#8b5cf6' }
        };

        this.posChart.data.datasets[0].borderColor = colors[metric].border;
        this.posChart.data.datasets[0].backgroundColor = colors[metric].background;
        this.posChart.data.datasets[0].pointBackgroundColor = colors[metric].point;

        this.posChart.update();
    },

    generateChartDataPoints(metric, period) {
        const labels = [];
        const data = [];
        const points = period.type === 'today' ? 24 : period.type === 'week' ? 7 : period.type === 'month' ? 30 : 12;

        for (let i = points - 1; i >= 0; i--) {
            const date = new Date();
            if (period.type === 'today') {
                date.setHours(date.getHours() - i);
                labels.push(date.getHours() + 'h');
            } else {
                date.setDate(date.getDate() - i);
                labels.push(date.toLocaleDateString('fr-FR', {month: 'short', day: 'numeric'}));
            }

            // Calculate metric for this time point
            const value = this.calculateMetricForTimePoint(metric, date, period);
            data.push(value);
        }

        return { labels, data };
    },

    calculateMetricForTimePoint(metric, date, period) {
        let sales = [];

        if (period.type === 'today') {
            // Hourly data for today
            sales = this.data.sales.filter(s => {
                const saleDate = new Date(s.date);
                return saleDate.toDateString() === date.toDateString() &&
                       saleDate.getHours() === date.getHours();
            });
        } else {
            // Daily data
            sales = this.data.sales.filter(s => {
                const saleDate = new Date(s.date);
                return saleDate.toDateString() === date.toDateString();
            });
        }

        switch (metric) {
            case 'revenue':
                return sales.reduce((sum, s) => sum + s.totalPrice, 0);
            case 'sales':
                return sales.length;
            case 'profit':
                return sales.reduce((sum, s) => sum + s.profit, 0);
            default:
                return 0;
        }
    },

    loadTopProducts() {
        const container = document.getElementById('top-products-list');
        if (!container) return;

        const period = this.getTimePeriod();
        const sales = this.getSalesForPeriod(period);

        // Group by product and calculate totals
        const productStats = {};
        sales.forEach(sale => {
            if (!productStats[sale.productId]) {
                productStats[sale.productId] = {
                    name: sale.productName,
                    quantity: 0,
                    revenue: 0,
                    sales: 0
                };
            }
            productStats[sale.productId].quantity += sale.quantity;
            productStats[sale.productId].revenue += sale.totalPrice;
            productStats[sale.productId].sales += 1;
        });

        // Sort by revenue and take top 5
        const topProducts = Object.values(productStats)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5);

        if (topProducts.length === 0) {
            container.innerHTML = '<div class="text-center py-6"><i data-lucide="star" class="w-8 h-8 text-slate-300 mx-auto mb-2"></i><p class="text-slate-400 text-sm">Aucun produit vendu</p></div>';
            lucide.createIcons();
            return;
        }

        const productsHTML = topProducts.map((product, index) => `
            <div class="flex items-center justify-between p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg border border-yellow-200 hover:shadow-md transition-shadow">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-lg">
                        <span class="text-sm font-bold text-white">${index + 1}</span>
                    </div>
                    <div>
                        <p class="text-sm font-semibold text-slate-900">${product.name}</p>
                        <p class="text-xs text-slate-500">${product.quantity} vendus • ${product.sales} transactions</p>
                    </div>
                </div>
                <div class="text-right">
                    <p class="text-lg font-bold text-green-600">${this.formatCurrency(product.revenue)}</p>
                    <p class="text-xs text-slate-500">Total</p>
                </div>
            </div>
        `).join('');

        container.innerHTML = productsHTML;
    },

    loadPerformanceInsights() {
        const container = document.getElementById('performance-insights');
        if (!container) return;

        const period = this.getTimePeriod();
        const insights = [];

        // Best performing POS
        const posPerformance = this.data.pointsOfSale.map(pos => {
            const sales = this.getSalesForPOSAndPeriod(pos.id, period);
            const revenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
            return { pos, revenue, salesCount: sales.length };
        }).sort((a, b) => b.revenue - a.revenue);

        if (posPerformance.length > 1 && posPerformance[0].revenue > 0) {
            insights.push({
                type: 'success',
                icon: 'trending-up',
                title: 'Top Performer',
                description: `${posPerformance[0].pos.name} réalise ${this.formatCurrency(posPerformance[0].revenue)}`,
                metric: `${posPerformance[0].salesCount} ventes`
            });
        }

        // Revenue growth insight
        const currentPeriodSales = this.getSalesForPeriod(period);
        const prevPeriod = this.getPreviousPeriod(period);
        const prevPeriodSales = this.getSalesForPeriod(prevPeriod);

        const currentRevenue = currentPeriodSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const prevRevenue = prevPeriodSales.reduce((sum, s) => sum + s.totalPrice, 0);

        if (prevRevenue > 0) {
            const growth = ((currentRevenue - prevRevenue) / prevRevenue * 100);
            insights.push({
                type: growth >= 0 ? 'success' : 'warning',
                icon: growth >= 0 ? 'arrow-up' : 'arrow-down',
                title: 'Évolution du CA',
                description: `${growth >= 0 ? '+' : ''}${growth.toFixed(1)}% par rapport à la période précédente`,
                metric: `${this.formatCurrency(currentRevenue)} actuel`
            });
        }

        // Peak hours insight
        const hourlySales = {};
        currentPeriodSales.forEach(sale => {
            const hour = new Date(sale.date).getHours();
            hourlySales[hour] = (hourlySales[hour] || 0) + sale.totalPrice;
        });

        const peakHour = Object.keys(hourlySales).reduce((a, b) =>
            hourlySales[a] > hourlySales[b] ? a : b, 0);

        if (peakHour) {
            insights.push({
                type: 'info',
                icon: 'clock',
                title: 'Heure de Pointe',
                description: `Pic d'activité à ${peakHour}h`,
                metric: `${this.formatCurrency(hourlySales[peakHour])} généré`
            });
        }

        if (insights.length === 0) {
            container.innerHTML = '<div class="text-center py-6"><i data-lucide="lightbulb" class="w-8 h-8 text-slate-300 mx-auto mb-2"></i><p class="text-slate-400 text-sm">Pas d\'insights disponibles</p></div>';
            lucide.createIcons();
            return;
        }

        const insightsHTML = insights.map(insight => {
            const colorClasses = {
                success: 'bg-green-50 border-green-200 text-green-800',
                warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
                info: 'bg-blue-50 border-blue-200 text-blue-800'
            };

            return `
                <div class="p-4 rounded-lg border ${colorClasses[insight.type]}">
                    <div class="flex items-start gap-3">
                        <div class="p-2 bg-white rounded-lg shadow-sm">
                            <i data-lucide="${insight.icon}" class="w-4 h-4"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-sm font-semibold text-slate-900">${insight.title}</p>
                            <p class="text-sm text-slate-600 mt-1">${insight.description}</p>
                            <p class="text-xs font-medium mt-2 opacity-75">${insight.metric}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = insightsHTML;
        lucide.createIcons();
    },

    loadPOSAlerts() {
        const container = document.getElementById('pos-alerts-list');
        if (!container) return;

        const alerts = [];

        // Check for low stock alerts
        this.data.pointsOfSale.forEach(pos => {
            const posStock = this.data.pointOfSaleStock.filter(ps => ps.pointOfSaleId === pos.id);
            posStock.forEach(stock => {
                const product = this.data.products.find(p => p.id === stock.productId);
                if (product && stock.quantity <= product.minStock) {
                    alerts.push({
                        type: 'danger',
                        icon: 'alert-triangle',
                        title: 'Stock Faible',
                        message: `${product.name} (${stock.quantity} restants)`,
                        location: pos.name,
                        action: 'Réapprovisionner',
                        priority: 'high'
                    });
                }
            });
        });

        // Check for inactive POS
        this.data.pointsOfSale.forEach(pos => {
            if (!pos.isActive) {
                alerts.push({
                    type: 'warning',
                    icon: 'x-circle',
                    title: 'POS Hors Ligne',
                    message: 'Point de vente inactif',
                    location: pos.name,
                    action: 'Vérifier connexion',
                    priority: 'medium'
                });
            }
        });

        // Check for outstanding payments
        const period = this.getTimePeriod();
        const sales = this.getSalesForPeriod(period);
        const outstandingPayments = sales.filter(s => (s.remaining || 0) > 0);

        if (outstandingPayments.length > 0) {
            const totalOutstanding = outstandingPayments.reduce((sum, s) => sum + s.remaining, 0);
            alerts.push({
                type: 'warning',
                icon: 'credit-card',
                title: 'Paiements en Attente',
                message: `${outstandingPayments.length} paiement${outstandingPayments.length > 1 ? 's' : ''} partiel${outstandingPayments.length > 1 ? 's' : ''}`,
                location: 'Tous les POS',
                action: 'Suivre les paiements',
                priority: 'medium'
            });
        }

        // Performance alerts
        const posPerformance = this.data.pointsOfSale.map(pos => {
            const sales = this.getSalesForPOSAndPeriod(pos.id, period);
            const revenue = sales.reduce((sum, s) => sum + s.totalPrice, 0);
            return { pos, revenue };
        });

        const avgRevenue = posPerformance.reduce((sum, p) => sum + p.revenue, 0) / posPerformance.length;
        posPerformance.forEach(({pos, revenue}) => {
            if (revenue < avgRevenue * 0.5 && avgRevenue > 0) {
                alerts.push({
                    type: 'warning',
                    icon: 'trending-down',
                    title: 'Performance Faible',
                    message: 'Revenus inférieurs à la moyenne',
                    location: pos.name,
                    action: 'Analyser les causes',
                    priority: 'low'
                });
            }
        });

        if (alerts.length === 0) {
            container.innerHTML = '<div class="text-center py-6"><i data-lucide="check-circle" class="w-8 h-8 text-green-400 mx-auto mb-2"></i><p class="text-slate-400 text-sm">Aucune alerte active</p></div>';
            lucide.createIcons();
            return;
        }

        // Sort by priority
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        alerts.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

        const alertsHTML = alerts.map(alert => {
            const colorClasses = {
                danger: 'bg-red-50 border-red-200 text-red-800',
                warning: 'bg-yellow-50 border-yellow-200 text-yellow-800',
                info: 'bg-blue-50 border-blue-200 text-blue-800'
            };

            return `
                <div class="p-4 rounded-lg border ${colorClasses[alert.type]} hover:shadow-md transition-shadow">
                    <div class="flex items-start gap-3">
                        <div class="p-2 bg-white rounded-lg shadow-sm">
                            <i data-lucide="${alert.icon}" class="w-4 h-4"></i>
                        </div>
                        <div class="flex-1">
                            <p class="text-sm font-semibold text-slate-900">${alert.title}</p>
                            <p class="text-sm text-slate-600 mt-1">${alert.message}</p>
                            <p class="text-xs text-slate-500 mt-1">${alert.location}</p>
                        </div>
                        <button class="px-3 py-1 bg-white hover:bg-slate-50 rounded text-xs font-medium transition-colors border border-current border-opacity-20">
                            ${alert.action}
                        </button>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = alertsHTML;
        lucide.createIcons();
    },

    // =============================
    // UTILITY FUNCTIONS
    // =============================

    getTimePeriod() {
        const now = new Date();
        switch (this.posTimeFilter) {
            case 'today':
                return {
                    type: 'today',
                    start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
                    end: now
                };
            case 'yesterday':
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                return {
                    type: 'day',
                    start: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate()),
                    end: new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59)
                };
            case 'week':
                const weekStart = new Date(now);
                weekStart.setDate(now.getDate() - now.getDay());
                return {
                    type: 'week',
                    start: weekStart,
                    end: now
                };
            case 'month':
                return {
                    type: 'month',
                    start: new Date(now.getFullYear(), now.getMonth(), 1),
                    end: now
                };
            case 'quarter':
                const quarterStart = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
                return {
                    type: 'quarter',
                    start: quarterStart,
                    end: now
                };
            default:
                return {
                    type: 'today',
                    start: new Date(now.getFullYear(), now.getMonth(), now.getDate()),
                    end: now
                };
        }
    },

    getPreviousPeriod(currentPeriod) {
        const now = new Date();
        switch (this.posTimeFilter) {
            case 'today':
                const yesterday = new Date(now);
                yesterday.setDate(yesterday.getDate() - 1);
                return {
                    type: 'day',
                    start: yesterday,
                    end: yesterday
                };
            case 'week':
                const prevWeekStart = new Date(now);
                prevWeekStart.setDate(now.getDate() - now.getDay() - 7);
                const prevWeekEnd = new Date(prevWeekStart);
                prevWeekEnd.setDate(prevWeekStart.getDate() + 6);
                return {
                    type: 'week',
                    start: prevWeekStart,
                    end: prevWeekEnd
                };
            case 'month':
                const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
                const prevMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
                return {
                    type: 'month',
                    start: prevMonth,
                    end: prevMonthEnd
                };
            default:
                return currentPeriod;
        }
    },

    getSalesForPeriod(period) {
        return this.data.sales.filter(sale => {
            const saleDate = new Date(sale.date);
            return saleDate >= period.start && saleDate <= period.end;
        });
    },

    getSalesForPOSAndPeriod(posId, period) {
        return this.data.sales.filter(sale => {
            const saleDate = new Date(sale.date);
            const seller = this.data.users.find(u => u.id === sale.sellerId);
            return seller && seller.pointOfSaleId === posId &&
                   saleDate >= period.start && saleDate <= period.end;
        });
    },

    getPeriodLabel(period) {
        switch (this.posTimeFilter) {
            case 'today': return "Aujourd'hui";
            case 'yesterday': return 'Hier';
            case 'week': return 'Cette semaine';
            case 'month': return 'Ce mois';
            case 'quarter': return 'Ce trimestre';
            default: return 'Période';
        }
    },

    getMetricLabel(metric) {
        switch (metric) {
            case 'revenue': return 'Revenus (CFA)';
            case 'sales': return 'Nombre de ventes';
            case 'profit': return 'Bénéfices (CFA)';
            default: return 'Métrique';
        }
    },

    updateTrendIndicator(elementId, trend) {
        const element = document.getElementById(elementId);
        if (!element) return;

        const isPositive = trend > 0;
        const isNeutral = trend === 0;

        element.textContent = (isPositive ? '+' : '') + trend.toFixed(1) + '%';
        element.className = `text-xs font-medium px-2 py-1 rounded-full ${
            isNeutral ? 'kpi-trend-neutral bg-slate-100 text-slate-600' :
            (isPositive ? 'kpi-trend-up bg-green-100 text-green-700' : 'kpi-trend-down bg-red-100 text-red-700')
        }`;
    },

    formatCurrency(amount) {
        return amount.toLocaleString('fr-FR') + ' CFA';
    },

    formatTimeAgo(date) {
        const now = new Date();
        const diffInSeconds = Math.floor((now - date) / 1000);

        if (diffInSeconds < 60) return 'à l\'instant';
        if (diffInSeconds < 3600) return `il y a ${Math.floor(diffInSeconds / 60)} min`;
        if (diffInSeconds < 86400) return `il y a ${Math.floor(diffInSeconds / 3600)} h`;
        return `il y a ${Math.floor(diffInSeconds / 86400)} j`;
    },

    showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `p-4 rounded-lg shadow-lg max-w-sm animate-fade-in ${
            type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
            type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
        } text-white`;

        toast.innerHTML = `
            <div class="flex items-center gap-2">
                <i data-lucide="${
                    type === 'success' ? 'check-circle' :
                    type === 'error' ? 'x-circle' :
                    type === 'warning' ? 'alert-triangle' : 'info'
                }" class="w-5 h-5"></i>
                <p class="text-sm font-medium">${message}</p>
            </div>
        `;

        const container = document.getElementById('toast-container');
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('animate-fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);

        lucide.createIcons();
    },

    // =============================
// POINTS DE VENTE
// =============================

loadStores() {
    const tbody = document.getElementById('stores-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    if (this.data.pointsOfSale.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4" class="text-center py-6 text-slate-400 italic">
                    Aucun point de vente enregistré
                </td>
            </tr>
        `;
        return;
    }

    this.data.pointsOfSale.forEach((store, index) => {
        tbody.innerHTML += `
            <tr>
                <td class="px-6 py-4">${store.name}</td>
                <td class="px-6 py-4">${store.location || ''}</td>
                <td class="px-6 py-4">${store.phone || ''}</td>
                <td class="px-6 py-4 text-right space-x-2">
                    <button onclick="app.editStore('${store.id}')"
                        class="text-blue-600 hover:underline text-sm">
                        Modifier
                    </button>
                    <button onclick="app.deleteStore('${store.id}')"
                        class="text-red-600 hover:underline text-sm">
                        Supprimer
                    </button>
                </td>
            </tr>
        `;
    });
},

openStoreModal() {
    document.getElementById('modal-content').innerHTML = `
        <div class="p-6">
            <h3 class="text-xl font-bold mb-4">Nouveau point de vente</h3>

            <input type="text" id="store-name"
                class="w-full border px-3 py-2 rounded mb-3"
                placeholder="Nom du point de vente">

            <input type="text" id="store-address"
                class="w-full border px-3 py-2 rounded mb-3"
                placeholder="Adresse">

            <input type="text" id="store-phone"
                class="w-full border px-3 py-2 rounded mb-4"
                placeholder="Téléphone">

            <div class="flex justify-end gap-2">
                <button onclick="app.closeModal()" 
                    class="px-4 py-2 bg-slate-200 rounded">
                    Annuler
                </button>
                <button onclick="app.saveNewStore()"
                    class="px-4 py-2 bg-blue-600 text-white rounded">
                    Ajouter
                </button>
            </div>
        </div>
    `;

    document.getElementById('modal-overlay').classList.remove('hidden');
},

saveNewStore() {
    const name = document.getElementById('store-name').value;
    const address = document.getElementById('store-address').value;
    const phone = document.getElementById('store-phone').value;

    if (!name || !address || !phone) {
        this.showToast("Tous les champs sont obligatoires", "error");
        return;
    }

    this.data.pointsOfSale.push({ 
        id: this.generateId(),
        name: name,
        location: address,
        phone: phone,
        isActive: true
    });

    this.saveData();
    this.loadStores();
    this.closeModal();
    this.showToast('Point de vente créé avec succès', 'success');
},

editStore(storeId) {
    const store = this.data.pointsOfSale.find(s => s.id === storeId);
    if (!store) return;

    document.getElementById('modal-content').innerHTML = `
        <div class="p-6">
            <h3 class="text-xl font-bold mb-4">Modifier point de vente</h3>

            <input type="text" id="store-name" value="${store.name}"
                class="w-full border px-3 py-2 rounded mb-3">

            <input type="text" id="store-address" value="${store.location || ''}"
                class="w-full border px-3 py-2 rounded mb-3">

            <input type="text" id="store-phone" value="${store.phone || ''}"
                class="w-full border px-3 py-2 rounded mb-4">

            <div class="flex justify-end gap-2">
                <button onclick="app.closeModal()" 
                    class="px-4 py-2 bg-slate-200 rounded">
                    Annuler
                </button>
                <button onclick="app.updateStore('${storeId}')"
                    class="px-4 py-2 bg-blue-600 text-white rounded">
                    Enregistrer
                </button>
            </div>
        </div>
    `;

    document.getElementById('modal-overlay').classList.remove('hidden');
},

updateStore(storeId) {
    const storeIndex = this.data.pointsOfSale.findIndex(s => s.id === storeId);
    if (storeIndex === -1) return;

    this.data.pointsOfSale[storeIndex] = {
        ...this.data.pointsOfSale[storeIndex],
        name: document.getElementById('store-name').value,
        location: document.getElementById('store-address').value,
        phone: document.getElementById('store-phone').value
    };

    this.saveData();
    this.loadStores();
    this.closeModal();
    this.showToast('Point de vente modifié avec succès', 'success');
},

deleteStore(storeId) {
    const store = this.data.pointsOfSale.find(s => s.id === storeId);
    if (!store) return;
    
    if (!confirm(`Supprimer le point de vente "${store.name}" ?`)) return;

    const index = this.data.pointsOfSale.findIndex(s => s.id === storeId);
    this.data.pointsOfSale.splice(index, 1);
    
    this.saveData();
    this.loadStores();
    this.showToast('Point de vente supprimé avec succès', 'success');
},

// =============================
// GESTION VENDEURS
// =============================

loadSellers() {
    const tbody = document.getElementById('sellers-table-body');
    if (!tbody) return;

    tbody.innerHTML = '';

    // Filter out admin users, only show sellers
    const sellers = this.data.users.filter(user => user.role === 'seller');

    if (sellers.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-6 text-slate-400 italic">
                    Aucun vendeur enregistré
                </td>
            </tr>
        `;
        return;
    }

    sellers.forEach((seller) => {
        const createdDate = new Date(seller.createdAt || Date.now()).toLocaleDateString('fr-FR');
        const pointOfSale = this.data.pointsOfSale.find(pos => pos.id === seller.pointOfSaleId);
        const pointOfSaleName = pointOfSale ? `${pointOfSale.name} - ${pointOfSale.location}` : 'Non assigné';
        
        tbody.innerHTML += `
            <tr>
                <td class="px-6 py-4">${seller.name}</td>
                <td class="px-6 py-4">${seller.username}</td>
                <td class="px-6 py-4">${pointOfSaleName}</td>
                <td class="px-6 py-4">
                    <span class="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                        ${seller.role === 'admin' ? 'Administrateur' : 'Vendeur'}
                    </span>
                </td>
                <td class="px-6 py-4">${createdDate}</td>
                <td class="px-6 py-4 text-right space-x-2">
                    <button onclick="app.editSeller('${seller.id}')"
                        class="text-blue-600 hover:underline text-sm">
                        Modifier
                    </button>
                    <button onclick="app.resetSellerPassword('${seller.id}')"
                        class="text-amber-600 hover:underline text-sm">
                        Réinitialiser MDP
                    </button>
                    <button onclick="app.deleteSeller('${seller.id}')"
                        class="text-red-600 hover:underline text-sm">
                        Supprimer
                    </button>
                </td>
            </tr>
        `;
    });
},

openSellerModal(sellerId = null) {
    const seller = sellerId ? this.data.users.find(u => u.id === sellerId) : null;
    
    // Generate point of sale options
    const posOptions = this.data.pointsOfSale.map(pos => 
        `<option value="${pos.id}" ${seller && seller.pointOfSaleId === pos.id ? 'selected' : ''}>${pos.name} - ${pos.location}</option>`
    ).join('');
    
    document.getElementById('modal-content').innerHTML = `
        <div class="p-6">
            <h3 class="text-xl font-bold mb-4">${seller ? 'Modifier vendeur' : 'Nouveau vendeur'}</h3>

            <input type="text" id="seller-name" value="${seller ? seller.name : ''}"
                class="w-full border px-3 py-2 rounded mb-3"
                placeholder="Nom complet">

            <input type="text" id="seller-username" value="${seller ? seller.username : ''}"
                class="w-full border px-3 py-2 rounded mb-3"
                placeholder="Nom d'utilisateur">

            ${!seller ? `
            <input type="password" id="seller-password"
                class="w-full border px-3 py-2 rounded mb-4"
                placeholder="Mot de passe">
            ` : ''}

            <select id="seller-point-of-sale" class="w-full border px-3 py-2 rounded mb-4">
                <option value="">-- Sélectionner un point de vente --</option>
                ${posOptions}
            </select>

            <div class="flex justify-end gap-2">
                <button onclick="app.closeModal()" 
                    class="px-4 py-2 bg-slate-200 rounded">
                    Annuler
                </button>
                <button onclick="app.saveSeller(${seller ? `'${seller.id}'` : 'null'})"
                    class="px-4 py-2 bg-blue-600 text-white rounded">
                    ${seller ? 'Enregistrer' : 'Créer'}
                </button>
            </div>
        </div>
    `;

    document.getElementById('modal-overlay').classList.remove('hidden');
},

saveSeller(sellerId) {
    const name = document.getElementById('seller-name').value.trim();
    const username = document.getElementById('seller-username').value.trim();
    const password = document.getElementById('seller-password')?.value.trim();
    const pointOfSaleId = document.getElementById('seller-point-of-sale').value;

    if (!name || !username) {
        this.showToast("Le nom et le nom d'utilisateur sont obligatoires", "error");
        return;
    }

    if (!pointOfSaleId) {
        this.showToast("Un point de vente doit être assigné au vendeur", "error");
        return;
    }

    if (!sellerId && !password) {
        this.showToast("Le mot de passe est obligatoire pour un nouveau vendeur", "error");
        return;
    }

    // Check if username already exists
    const existingUser = this.data.users.find(u => u.username === username && u.id !== sellerId);
    if (existingUser) {
        this.showToast("Ce nom d'utilisateur existe déjà", "error");
        return;
    }

    // Check if point of sale is already assigned to another seller
    const existingSeller = this.data.users.find(u => u.pointOfSaleId === pointOfSaleId && u.id !== sellerId && u.role === 'seller');
    if (existingSeller) {
        this.showToast("Ce point de vente est déjà assigné à un autre vendeur", "error");
        return;
    }

    if (sellerId) {
        // Update existing seller
        const sellerIndex = this.data.users.findIndex(u => u.id === sellerId);
        if (sellerIndex !== -1) {
            this.data.users[sellerIndex].name = name;
            this.data.users[sellerIndex].username = username;
            this.data.users[sellerIndex].pointOfSaleId = pointOfSaleId;
        }
        
    } else {
        // Create new seller
        this.data.users.push({
            id: this.generateId(),
            name: name,
            username: username,
            password: password,
            role: 'seller',
            pointOfSaleId: pointOfSaleId,
            createdAt: new Date().toISOString()
        });
    }

    this.saveData();
    this.loadSellers();
    this.closeModal();
    this.showToast(`Vendeur ${sellerId ? 'modifié' : 'créé'} avec succès`, 'success');
},

resetSellerPassword(sellerId) {
    const seller = this.data.users.find(u => u.id === sellerId);
    if (!seller) return;

    const newPassword = prompt(`Nouveau mot de passe pour ${seller.name}:`);
    if (!newPassword || newPassword.trim() === '') return;

    seller.password = newPassword.trim();
    this.saveData();
    this.showToast('Mot de passe réinitialisé avec succès', 'success');
},

deleteSeller(sellerId) {
    const seller = this.data.users.find(u => u.id === sellerId);
    if (!seller) return;
    
    if (!confirm(`Supprimer le vendeur "${seller.name}" ? Cette action est irréversible.`)) return;

    const index = this.data.users.findIndex(u => u.id === sellerId);
    this.data.users.splice(index, 1);
    
    this.saveData();
    this.loadSellers();
    this.showToast('Vendeur supprimé avec succès', 'success');
},

    

    // Modal Management
    openModal(type, data = null) {
        const modal = document.getElementById('modal-overlay');
        const content = document.getElementById('modal-content');
        if (type === 'store') {
    this.openStoreModal();
    return;
}
        
        let html = '';
        
        switch(type) {
            case 'product':
                html = this.getProductModalHTML(data);
                break;
            case 'stock-entry':
                html = this.getStockEntryModalHTML();
                break;
            case 'stock-exit':
                html = this.getStockExitModalHTML();
                break;
            case 'transfer':
                html = this.getTransferModalHTML();
                break;
            case 'transfer-to-pos':
                this.posTransferItems = [];
                html = this.getTransferToPOSModalHTML();
                break;
            case 'sale':
                html = this.getSaleModalHTML();
                break;
            case 'loan':
                html = this.getLoanModalHTML();
                break;
            case 'supplier':
                html = this.getSupplierModalHTML(data);
                break;
            case 'return-loan':
                html = this.getReturnLoanModalHTML(data);
                break;
        }
        
        content.innerHTML = html;
        modal.classList.remove('hidden');
        lucide.createIcons();
    },

    closeModal() {
        document.getElementById('modal-overlay').classList.add('hidden');
    },


     
    // Réinitialisation complète avec double confirmation
    resetPlatform() {
        const confirm1 = confirm('⚠️ ATTENTION ! Cette action va supprimer TOUTES les données de la plateforme (produits, ventes, prêts, fournisseurs, historique). Cette action est irréversible. Êtes-vous sûr de vouloir continuer ?');
        
        if (confirm1) {
            const confirm2 = confirm('Êtes-vous VRAIMENT sûr ? Toutes les données seront perdues définitivement. Cliquez OK pour confirmer la suppression totale.');
            
            if (confirm2) {
                this.data = {
                    products: [],
                    suppliers: [],
                    stockMovements: [],
                    sales: [],
                    loans: [],
                    warehouses: [
                        { id: 'warehouse-general', name: '📦 Magasin Général', type: 'general', location: 'Centre', isActive: true }
                    ],
                    warehouseMovements: [],
                    pointsOfSale: [
                        { id: 'pos-1', name: 'Point de Vente 1', location: 'Centre-ville', isActive: true },
                        { id: 'pos-2', name: 'Point de Vente 2', location: 'Banlieue', isActive: true },
                        { id: 'pos-3', name: 'Point de Vente 3', location: 'Zone Industrielle', isActive: true }
                    ],
                    categories: ['Électronique', 'Alimentaire', 'Textile', 'Mobilier', 'Autres'],
                    deletedProducts: [],
                    deletionLogs: []
                };
                
                this.saveData();
                this.navigate('dashboard');
                this.updateDashboard();
                this.showToast('Plateforme réinitialisée avec succès. Toutes les données ont été effacées.', 'success');
            }
        }
    },

    // Product Management
    getProductModalHTML(product = null) {
        const isEdit = product !== null;
        const p = product || {};
        
        const categoriesOptions = this.data.categories.map(c => 
            `<option value="${c}" ${p.category === c ? 'selected' : ''}>${c}</option>`
        ).join('');
        
        const suppliersOptions = this.data.suppliers.map(s => 
            `<option value="${s.id}" ${p.supplierId === s.id ? 'selected' : ''}>${s.name}</option>`
        ).join('');

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">${isEdit ? 'Modifier' : 'Nouveau'} produit</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveProduct(event, '${isEdit ? p.id : ''}')" class="space-y-4">
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Nom du produit *</label>
                            <input type="text" name="name" value="${p.name || ''}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Code produit *</label>
                            <input type="text" name="code" value="${p.code || ''}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Catégorie</label>
                            <select name="category" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                ${categoriesOptions}
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Fournisseur *</label>
                            <select name="supplierId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">Sélectionner...</option>
                                ${suppliersOptions}
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Prix d'achat (CFA)</label>
                            <input type="number" name="purchasePrice" value="${p.purchasePrice || ''}" min="0" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Prix de vente (CFA) *</label>
                            <input type="number" name="salePrice" value="${p.salePrice || ''}" min="0" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Quantité initiale</label>
                            <input type="number" name="quantity" value="${p.quantity || 0}" min="0" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Unité</label>
                            <select name="unit" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="pièce" ${p.unit === 'pièce' ? 'selected' : ''}>Pièce</option>
                                <option value="kg" ${p.unit === 'kg' ? 'selected' : ''}>Kilogramme</option>
                                <option value="litre" ${p.unit === 'litre' ? 'selected' : ''}>Litre</option>
                                <option value="mètre" ${p.unit === 'mètre' ? 'selected' : ''}>Mètre</option>
                                <option value="boîte" ${p.unit === 'boîte' ? 'selected' : ''}>Boîte</option>
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Seuil minimum de stock</label>
                        <input type="number" name="minStock" value="${p.minStock || 5}" min="0" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Description</label>
                        <textarea name="description" rows="3" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">${p.description || ''}</textarea>
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">Enregistrer</button>
                    </div>
                </form>
            </div>
        `;
    },

    

    saveProduct(e, id = null) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productData = {
            id: id || this.generateId(),
            name: formData.get('name'),
            code: formData.get('code'),
            category: formData.get('category'),
            supplierId: formData.get('supplierId'),
            purchasePrice: parseFloat(formData.get('purchasePrice')) || 0,
            salePrice: parseFloat(formData.get('salePrice')) || 0,
            quantity: parseInt(formData.get('quantity')) || 0,
            unit: formData.get('unit'),
            minStock: parseInt(formData.get('minStock')) || 5,
            description: formData.get('description'),
            createdAt: id ? this.data.products.find(p => p.id === id)?.createdAt : new Date().toISOString()
        };

        if (id) {
            const index = this.data.products.findIndex(p => p.id === id);
            if (index !== -1) {
                // Preserve current quantity if editing, unless explicitly changed
                productData.quantity = this.data.products[index].quantity;
                this.data.products[index] = productData;
            }
        } else {
            this.data.products.push(productData);
            // Add initial stock movement if quantity > 0
            if (productData.quantity > 0) {
                this.data.stockMovements.push({
                    id: this.generateId(),
                    productId: productData.id,
                    productName: productData.name,
                    type: 'entry',
                    quantity: productData.quantity,
                    date: new Date().toISOString(),
                    reason: 'Stock initial',
                    supplierId: productData.supplierId
                });
            }
        }

        this.saveData();
        this.closeModal();
        this.loadProducts();
        this.updateDashboard();
        this.showToast('Produit enregistré avec succès', 'success');
    },

    loadProducts() {
        const tbody = document.getElementById('products-table-body');
        const filterSelect = document.getElementById('filter-category');
        
        // Update category filter
        const currentCategories = [...new Set(this.data.products.map(p => p.category))];
        filterSelect.innerHTML = '<option value="">Toutes les catégories</option>' + 
            currentCategories.map(c => `<option value="${c}">${c}</option>`).join('');
        
        this.filterProducts();
    },

    filterProducts() {
        const search = document.getElementById('search-products')?.value.toLowerCase() || '';
        const category = document.getElementById('filter-category')?.value || '';
        
        let filtered = this.data.products.filter(p => {
            const matchSearch = p.name.toLowerCase().includes(search) || p.code.toLowerCase().includes(search);
            const matchCategory = !category || p.category === category;
            return matchSearch && matchCategory;
        });

        // Pour les vendeurs, filtrer seulement les produits disponibles dans leur point de vente
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            const userPointOfSaleId = this.data.currentUser.pointOfSaleId;
            filtered = filtered.filter(p => {
                const posStock = this.data.pointOfSaleStock.find(ps => 
                    ps.productId === p.id && ps.pointOfSaleId === userPointOfSaleId
                );
                return posStock && posStock.quantity > 0;
            }).map(p => {
                // Modifier la quantité affichée pour montrer celle du point de vente
                const posStock = this.data.pointOfSaleStock.find(ps => 
                    ps.productId === p.id && ps.pointOfSaleId === this.data.currentUser.pointOfSaleId
                );
                return {
                    ...p,
                    displayQuantity: posStock ? posStock.quantity : 0
                };
            });
        }

        const tbody = document.getElementById('products-table-body');
        tbody.innerHTML = filtered.map(p => {
            const supplier = this.data.suppliers.find(s => s.id === p.supplierId);
            const quantity = p.displayQuantity !== undefined ? p.displayQuantity : p.quantity;
            const isLowStock = quantity <= (p.minStock || 5);
            
            return `
                <tr class="hover:bg-slate-50">
                    <td class="px-6 py-4">
                        <div class="flex items-center gap-3">
                            <div class="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center text-slate-400">
                                <i data-lucide="box" class="w-5 h-5"></i>
                            </div>
                            <div>
                                <p class="font-medium text-slate-900">${p.name}</p>
                                <p class="text-xs text-slate-500">${p.description || 'Aucune description'}</p>
                            </div>
                        </div>
                    </td>
                    <td class="px-6 py-4 text-slate-600 font-mono text-xs">${p.code}</td>
                    <td class="px-6 py-4">
                        <span class="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs">${p.category}</span>
                    </td>
                    <td class="px-6 py-4">
                        <span class="${isLowStock ? 'text-red-600 font-semibold' : 'text-slate-900'}">
                            ${quantity} ${p.unit}
                        </span>
                        ${isLowStock ? '<span class="ml-2 text-xs text-red-500">⚠️ Stock faible</span>' : ''}
                    </td>
                    <td class="px-6 py-4 font-medium text-slate-900">${p.salePrice.toLocaleString()} CFA</td>
                    <td class="px-6 py-4 text-slate-600">${supplier?.name || 'N/A'}</td>
                    <td class="px-6 py-4 text-right">
                        ${this.data.currentUser && this.data.currentUser.role === 'admin' ? `
                        <button onclick="app.editProduct('${p.id}')" class="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors mr-1">
                            <i data-lucide="edit-2" class="w-4 h-4"></i>
                        </button>
                        <button onclick="app.deleteProduct('${p.id}')" class="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors">
                            <i data-lucide="trash-2" class="w-4 h-4"></i>
                        </button>
                        ` : ''}
                    </td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="7" class="px-6 py-8 text-center text-slate-400">Aucun produit trouvé</td></tr>';
        
        lucide.createIcons();
    },

    editProduct(id) {
        const product = this.data.products.find(p => p.id === id);
        if (product) this.openModal('product', product);
    },

    deleteProduct(id) {
        if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
            this.data.products = this.data.products.filter(p => p.id !== id);
            this.saveData();
            this.loadProducts();
            this.updateDashboard();
            this.showToast('Produit supprimé', 'success');
        }
    },

    // Stock Management
    getStockEntryModalHTML() {
        const productsOptions = this.data.products.map(p => 
            `<option value="${p.id}">${p.name} (${p.quantity} ${p.unit} en stock)</option>`
        ).join('');
        
        const suppliersOptions = this.data.suppliers.map(s => 
            `<option value="${s.id}">${s.name}</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Entrée de stock</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveStockEntry(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Produit *</label>
                        <select name="productId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                            <option value="">Sélectionner un produit...</option>
                            ${productsOptions}
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Quantité *</label>
                            <input type="number" name="quantity" required min="1" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Prix d'achat unitaire (CFA)</label>
                            <input type="number" name="purchasePrice" min="0" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Fournisseur</label>
                        <select name="supplierId" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                            <option value="">Sélectionner...</option>
                            ${suppliersOptions}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500">
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">Enregistrer l'entrée</button>
                    </div>
                </form>
            </div>
        `;
    },

    getStockExitModalHTML() {
        const productsOptions = this.data.products.map(p => 
            `<option value="${p.id}">${p.name} (${p.quantity} ${p.unit} disponibles)</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Sortie de stock</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveStockExit(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Produit *</label>
                        <select name="productId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500">
                            <option value="">Sélectionner un produit...</option>
                            ${productsOptions}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Quantité *</label>
                        <input type="number" name="quantity" required min="1" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Motif *</label>
                        <select name="reason" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500">
                            <option value="Perte">Perte / Casse</option>
                            <option value="Usage interne">Usage interne</option>
                            <option value="Échantillon">Échantillon</option>
                            <option value="Autre">Autre</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500">
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700">Enregistrer la sortie</button>
                    </div>
                </form>
            </div>
        `;
    },

    saveStockEntry(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        
        const product = this.data.products.find(p => p.id === productId);
        if (!product) return;

        // Update stock
        product.quantity += quantity;
        
        // Add movement
        this.data.stockMovements.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name,
            type: 'entry',
            quantity: quantity,
            date: new Date(formData.get('date')).toISOString(),
            purchasePrice: parseFloat(formData.get('purchasePrice')) || 0,
            supplierId: formData.get('supplierId') || null,
            reason: 'Entrée stock'
        });

        this.saveData();
        this.closeModal();
        this.loadStockMovements();
        this.updateDashboard();
        this.showToast('Entrée de stock enregistrée', 'success');
    },

    saveStockExit(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        
        const product = this.data.products.find(p => p.id === productId);
        if (!product) return;

        if (product.quantity < quantity) {
            this.showToast('Stock insuffisant !', 'error');
            return;
        }

        // Update stock
        product.quantity -= quantity;
        
        // Add movement
        this.data.stockMovements.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name,
            type: 'exit',
            quantity: quantity,
            date: new Date(formData.get('date')).toISOString(),
            reason: formData.get('reason')
        });

        this.saveData();
        this.closeModal();
        this.loadStockMovements();
        this.updateDashboard();
        this.showToast('Sortie de stock enregistrée', 'success');
    },

    loadStockMovements() {
        const tbody = document.getElementById('stock-movements-table');
        const sorted = [...this.data.stockMovements].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        tbody.innerHTML = sorted.map(m => {
            const isEntry = m.type === 'entry';
            return `
                <tr class="hover:bg-slate-50">
                    <td class="px-6 py-4 text-sm text-slate-600">${new Date(m.date).toLocaleDateString('fr-FR')}</td>
                    <td class="px-6 py-4 font-medium text-slate-900">${m.productName || 'Produit inconnu'}</td>
                    <td class="px-6 py-4">
                        <span class="px-2 py-1 rounded text-xs font-medium ${isEntry ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                            ${isEntry ? 'Entrée' : 'Sortie'}
                        </span>
                    </td>
                    <td class="px-6 py-4 font-medium ${isEntry ? 'text-green-600' : 'text-red-600'}">
                        ${isEntry ? '+' : '-'}${m.quantity}
                    </td>
                    <td class="px-6 py-4 text-slate-600 text-sm">${m.reason || '-'}</td>
                    <td class="px-6 py-4 text-slate-500 text-xs">Système</td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="6" class="px-6 py-8 text-center text-slate-400">Aucun mouvement enregistré</td></tr>';
    },

    // Sales Management
    getSaleModalHTML() {
        let availableProducts = this.data.products;
        
        // Pour les vendeurs, filtrer seulement les produits disponibles dans leur point de vente
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            const userPointOfSaleId = this.data.currentUser.pointOfSaleId;
            availableProducts = this.data.products.filter(p => {
                const posStock = this.data.pointOfSaleStock.find(ps => 
                    ps.productId === p.id && ps.pointOfSaleId === userPointOfSaleId
                );
                return posStock && posStock.quantity > 0;
            });
        } else {
            // Pour l'admin, tous les produits avec stock > 0
            availableProducts = this.data.products.filter(p => p.quantity > 0);
        }

        const productsOptions = availableProducts.map(p => {
            let quantity = p.quantity;
            let label = `${p.name} - ${p.salePrice.toLocaleString()} CFA`;
            
            // Pour les vendeurs, afficher la quantité du point de vente
            if (this.data.currentUser && this.data.currentUser.role === 'seller') {
                const posStock = this.data.pointOfSaleStock.find(ps => 
                    ps.productId === p.id && ps.pointOfSaleId === this.data.currentUser.pointOfSaleId
                );
                quantity = posStock ? posStock.quantity : 0;
            }
            
            label += ` (${quantity} dispo)`;
            return `<option value="${p.id}" data-price="${p.salePrice}">${label}</option>`;
        }).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Nouvelle vente</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveSale(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Produit *</label>
                        <select name="productId" id="sale-product" required onchange="app.updateSalePrice()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Sélectionner un produit...</option>
                            ${productsOptions}
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Quantité *</label>
                            <input type="number" name="quantity" id="sale-quantity" required min="1" value="1" onchange="app.updateSaleTotal()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Prix unitaire (CFA)</label>
                            <input type="number" name="unitPrice" id="sale-unit-price" required min="0" onchange="app.updateSaleTotal()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Remise (%)</label>
                            <input type="number" name="discount" id="sale-discount" min="0" max="100" step="0.01" value="0" onchange="app.updateSaleTotal()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Montant payé par le client (CFA)</label>
                            <input type="number" name="amountPaid" id="sale-amount-paid" min="0" value="0" onchange="app.updateSaleTotal()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                    </div>
                    <div class="bg-slate-50 p-4 rounded-lg">
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm text-slate-600">Sous-total:</span>
                            <span class="text-xl font-bold text-slate-900" id="sale-subtotal">0 CFA</span>
                        </div>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm text-slate-600">Remise:</span>
                            <span class="text-sm font-medium text-red-600" id="sale-discount-display">-0 CFA</span>
                        </div>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm text-slate-600">Total:</span>
                            <span class="text-xl font-bold text-slate-900" id="sale-total">0 CFA</span>
                        </div>
                        <div class="flex justify-between items-center mb-2">
                            <span class="text-sm text-slate-600">Montant payé:</span>
                            <span class="text-sm font-medium text-green-600" id="sale-paid-display">0 CFA</span>
                        </div>
                        <div class="flex justify-between items-center pt-2 border-t">
                            <span class="text-sm font-medium text-slate-600">Reste à payer:</span>
                            <span class="text-lg font-bold text-blue-600" id="sale-remaining">0 CFA</span>
                        </div>
                        <div class="flex justify-between items-center text-sm">
                            <span class="text-slate-500">Bénéfice estimé:</span>
                            <span class="font-medium text-green-600" id="sale-profit">0 CFA</span>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Client (optionnel)</label>
                        <input type="text" name="customer" placeholder="Nom du client" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Enregistrer la vente</button>
                    </div>
                </form>
            </div>
        `;
    },

    getTransferModalHTML() {
        const productsOptions = this.data.products.filter(p => p.quantity > 0).map(p => 
            `<option value="${p.id}">${p.name} (${p.quantity} dispo)</option>`
        ).join('');

        const sellersOptions = this.data.users.filter(u => u.role === 'seller').map(seller => 
            `<option value="${seller.id}">${seller.name} (${this.data.pointsOfSale.find(pos => pos.id === seller.pointOfSaleId)?.name || 'Point de vente inconnu'})</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Assigner un produit à un vendeur</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveProductAssignment(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Produit *</label>
                        <select name="productId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Sélectionner un produit...</option>
                            ${productsOptions}
                        </select>
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Quantité à assigner *</label>
                            <input type="number" name="quantity" required min="1" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Exemple: 10">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Vendeur destinataire *</label>
                            <select name="sellerId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                                <option value="">-- Sélectionner un vendeur --</option>
                                ${sellersOptions}
                            </select>
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Référence d'assignation (optionnel)</label>
                        <input type="text" name="reference" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500" placeholder="Ex: ASSIGN-001">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date d'assignation *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Assigner le produit</button>
                    </div>
                </form>
            </div>
        `;
    },

    posTransferItems: [],

    getTransferToPOSModalHTML() {
        const productsOptions = this.data.products.filter(p => p.quantity > 0).map(p => 
            `<option value="${p.id}" data-name="${p.name}" data-max-quantity="${p.quantity}">${p.name} (${p.quantity} dispo)</option>`
        ).join('');

        const posOptions = this.data.pointsOfSale.map(pos => 
            `<option value="${pos.id}">${pos.name} - ${pos.location}</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Envoyer au point de vente</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveTransferToPOS(event)" class="space-y-4">
                    <!-- Sélection du point de vente (commun à tous les produits) -->
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Point de vente destinataire *</label>
                        <select id="pos-select" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">-- Sélectionner un POS --</option>
                            ${posOptions}
                        </select>
                    </div>

                    <!-- Section ajout de produits -->
                    <div class="border border-slate-200 rounded-lg p-4 bg-slate-50">
                        <div class="flex justify-between items-center mb-4">
                            <h4 class="font-semibold text-slate-900">Produits à envoyer</h4>
                            <button type="button" onclick="app.addProductToPOSTransfer()" class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm flex items-center gap-1">
                                <i data-lucide="plus" class="w-4 h-4"></i>
                                Ajouter produit
                            </button>
                        </div>
                        
                        <!-- Sélecteur de produit temporaire -->
                        <div id="pos-product-selector" class="grid grid-cols-1 md:grid-cols-3 gap-2 mb-4" style="display: none;">
                            <select id="temp-pos-product" class="px-3 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
                                <option value="">Sélectionner un produit...</option>
                                ${productsOptions}
                            </select>
                            <input type="number" id="temp-pos-quantity" min="1" placeholder="Quantité" class="px-3 py-2 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <div class="flex gap-1">
                                <button type="button" onclick="app.confirmAddProductToPOS()" class="bg-green-600 hover:bg-green-700 text-white px-3 py-2 rounded text-sm">Ajouter</button>
                                <button type="button" onclick="app.cancelAddProductToPOS()" class="bg-slate-600 hover:bg-slate-700 text-white px-3 py-2 rounded text-sm">Annuler</button>
                            </div>
                        </div>
                        
                        <!-- Liste des produits sélectionnés -->
                        <div id="selected-pos-products" class="space-y-2">
                            <p class="text-slate-500 text-sm italic">Aucun produit sélectionné</p>
                        </div>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date d'envoi *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Envoyer</button>
                    </div>
                </form>
            </div>
        `;
    },

    addProductToPOSTransfer() {
        document.getElementById('pos-product-selector').style.display = 'grid';
        document.getElementById('temp-pos-product').focus();
    },

    confirmAddProductToPOS() {
        const productSelect = document.getElementById('temp-pos-product');
        const quantityInput = document.getElementById('temp-pos-quantity');
        
        const productId = productSelect.value;
        const quantity = parseInt(quantityInput.value);
        
        if (!productId || !quantity || quantity < 1) {
            this.showToast('Veuillez sélectionner un produit et une quantité valide', 'error');
            return;
        }
        
        const selectedOption = productSelect.options[productSelect.selectedIndex];
        const productName = selectedOption.getAttribute('data-name');
        const maxQuantity = parseInt(selectedOption.getAttribute('data-max-quantity'));
        
        if (quantity > maxQuantity) {
            this.showToast(`Quantité insuffisante en stock. Maximum: ${maxQuantity}`, 'error');
            return;
        }
        
        // Vérifier si le produit est déjà dans la liste
        const existingIndex = this.posTransferItems.findIndex(item => item.productId === productId);
        if (existingIndex !== -1) {
            this.posTransferItems[existingIndex].quantity += quantity;
        } else {
            this.posTransferItems.push({
                productId: productId,
                productName: productName,
                quantity: quantity
            });
        }
        
        this.updateSelectedPOSProductsDisplay();
        this.cancelAddProductToPOS();
    },

    cancelAddProductToPOS() {
        document.getElementById('pos-product-selector').style.display = 'none';
        document.getElementById('temp-pos-product').value = '';
        document.getElementById('temp-pos-quantity').value = '';
    },

    removeProductFromPOSTransfer(index) {
        this.posTransferItems.splice(index, 1);
        this.updateSelectedPOSProductsDisplay();
    },

    updateSelectedPOSProductsDisplay() {
        const container = document.getElementById('selected-pos-products');
        
        if (this.posTransferItems.length === 0) {
            container.innerHTML = '<p class="text-slate-500 text-sm italic">Aucun produit sélectionné</p>';
            return;
        }
        
        container.innerHTML = this.posTransferItems.map((item, index) => `
            <div class="flex items-center justify-between bg-white p-3 rounded border">
                <div class="flex-1">
                    <p class="font-medium text-slate-900">${item.productName}</p>
                    <p class="text-sm text-slate-600">Quantité: ${item.quantity}</p>
                </div>
                <button type="button" onclick="app.removeProductFromPOSTransfer(${index})" class="text-red-600 hover:text-red-800 ml-2">
                    <i data-lucide="trash-2" class="w-4 h-4"></i>
                </button>
            </div>
        `).join('');
        
        lucide.createIcons();
    },

    updateSalePrice() {
        const select = document.getElementById('sale-product');
        const priceInput = document.getElementById('sale-unit-price');
        const selectedOption = select.options[select.selectedIndex];
        if (selectedOption && selectedOption.dataset.price) {
            priceInput.value = selectedOption.dataset.price;
            this.updateSaleTotal();
        }
    },

    updateSaleTotal() {
        const quantity = parseInt(document.getElementById('sale-quantity')?.value) || 0;
        const unitPrice = parseFloat(document.getElementById('sale-unit-price')?.value) || 0;
        const discountPercentage = parseFloat(document.getElementById('sale-discount')?.value) || 0;
        const amountPaid = parseFloat(document.getElementById('sale-amount-paid')?.value) || 0;
        const productId = document.getElementById('sale-product')?.value;
        
        const subtotal = quantity * unitPrice;
        const discountAmount = subtotal * discountPercentage / 100;
        const total = Math.max(0, subtotal - discountAmount);
        const remaining = Math.max(0, total - amountPaid);
        
        document.getElementById('sale-subtotal').textContent = subtotal.toLocaleString() + ' CFA';
        document.getElementById('sale-discount-display').textContent = '-' + discountAmount.toLocaleString() + ' CFA';
        document.getElementById('sale-total').textContent = total.toLocaleString() + ' CFA';
        document.getElementById('sale-paid-display').textContent = amountPaid.toLocaleString() + ' CFA';
        document.getElementById('sale-remaining').textContent = remaining.toLocaleString() + ' CFA';
        
        // Calculate profit
        const product = this.data.products.find(p => p.id === productId);
        if (product) {
            const profit = (unitPrice - product.purchasePrice) * quantity - discountAmount;
            document.getElementById('sale-profit').textContent = profit.toLocaleString() + ' CFA';
        }
    },

    saveSale(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        const discountPercentage = parseFloat(formData.get('discount')) || 0;
        const amountPaid = parseFloat(formData.get('amountPaid')) || 0;
        
        const product = this.data.products.find(p => p.id === productId);
        if (!product) return;

        // Vérifier le stock selon le rôle de l'utilisateur
        let availableQuantity = product.quantity;
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            const posStock = this.data.pointOfSaleStock.find(ps => 
                ps.productId === productId && ps.pointOfSaleId === this.data.currentUser.pointOfSaleId
            );
            availableQuantity = posStock ? posStock.quantity : 0;
        }

        if (availableQuantity < quantity) {
            this.showToast('Stock insuffisant !', 'error');
            return;
        }

        const unitPrice = parseFloat(formData.get('unitPrice'));
        const subtotal = unitPrice * quantity;
        const discountAmount = subtotal * discountPercentage / 100;
        const totalPrice = Math.max(0, subtotal - discountAmount);
        const remaining = Math.max(0, totalPrice - amountPaid);
        const profit = (unitPrice - product.purchasePrice) * quantity - discountAmount;

        // Update stock selon le rôle
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            // Pour les vendeurs, débiter le stock du point de vente
            const posStock = this.data.pointOfSaleStock.find(ps => 
                ps.productId === productId && ps.pointOfSaleId === this.data.currentUser.pointOfSaleId
            );
            if (posStock) {
                posStock.quantity -= quantity;
            }
        } else {
            // Pour l'admin, débiter le stock général
            product.quantity -= quantity;
        }

        // Add sale
        this.data.sales.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name, // Sauvegarder le nom du produit pour l'historique
            quantity: quantity,
            unitPrice: unitPrice,
            subtotal: subtotal,
            discount: discountPercentage, // Store percentage
            totalPrice: totalPrice,
            amountPaid: amountPaid,
            remaining: remaining,
            profit: profit,
            customer: formData.get('customer') || 'Client non spécifié',
            sellerId: this.data.currentUser?.id || null,
            date: new Date(formData.get('date')).toISOString()
        });

        this.saveData();
        this.closeModal();
        this.loadSales();
        this.updateDashboard();
        this.showToast('Vente enregistrée avec succès', 'success');
    },

    saveProductAssignment(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        const sellerId = formData.get('sellerId');
        const reference = formData.get('reference') || '';
        const date = formData.get('date');

        const product = this.data.products.find(p => p.id === productId);
        const seller = this.data.users.find(u => u.id === sellerId);

        if (!product || !seller) {
            this.showToast('Produit ou vendeur introuvable', 'error');
            return;
        }

        if (product.quantity < quantity) {
            this.showToast('Stock insuffisant dans le magasin général', 'error');
            return;
        }

        // Réduire le stock du magasin général
        product.quantity -= quantity;

        // Ajouter ou mettre à jour l'assignation du vendeur
        let assignment = this.data.sellerProductAssignments.find(a => a.sellerId === sellerId && a.productId === productId);
        if (assignment) {
            assignment.quantity += quantity;
        } else {
            this.data.sellerProductAssignments.push({
                sellerId: sellerId,
                productId: productId,
                quantity: quantity,
                assignedDate: new Date(date).toISOString(),
                reference: reference
            });
        }

        // Enregistrer le mouvement d'assignation
        this.data.warehouseMovements.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name,
            quantity: quantity,
            sourceId: 'warehouse-general',
            destinationId: sellerId,
            destinationName: `Vendeur: ${seller.name}`,
            reference: reference,
            date: new Date(date).toISOString(),
            type: 'assignment'
        });

        this.saveData();
        this.closeModal();
        this.loadWarehouse();
        this.showToast('Produit assigné au vendeur avec succès', 'success');
    },

    saveTransferToPOS(e) {
        e.preventDefault();
        
        if (this.posTransferItems.length === 0) {
            this.showToast('Veuillez ajouter au moins un produit', 'error');
            return;
        }
        
        const formData = new FormData(e.target);
        const pointOfSaleId = document.getElementById('pos-select').value;
        const date = formData.get('date');
        
        if (!pointOfSaleId) {
            this.showToast('Veuillez sélectionner un point de vente', 'error');
            return;
        }
        
        const pos = this.data.pointsOfSale.find(p => p.id === pointOfSaleId);
        if (!pos) {
            this.showToast('Point de vente introuvable', 'error');
            return;
        }
        
        // Vérifier le stock pour tous les produits
        for (const item of this.posTransferItems) {
            const product = this.data.products.find(p => p.id === item.productId);
            if (!product) {
                this.showToast(`Produit "${item.productName}" introuvable`, 'error');
                return;
            }
            
            if (product.quantity < item.quantity) {
                this.showToast(`Stock insuffisant pour "${item.productName}". Disponible: ${product.quantity}`, 'error');
                return;
            }
        }
        
        // Traiter tous les produits
        for (const item of this.posTransferItems) {
            const product = this.data.products.find(p => p.id === item.productId);
            
            // Deduct from warehouse
            product.quantity -= item.quantity;
            
            // Add to POS stock
            let posStock = this.data.pointOfSaleStock.find(ps => ps.productId === item.productId && ps.pointOfSaleId === pointOfSaleId);
            if (posStock) {
                posStock.quantity += item.quantity;
            } else {
                this.data.pointOfSaleStock.push({
                    productId: item.productId,
                    pointOfSaleId: pointOfSaleId,
                    quantity: item.quantity
                });
            }
            
            // Add movement
            this.data.warehouseMovements.push({
                id: this.generateId(),
                productId: item.productId,
                productName: item.productName,
                quantity: item.quantity,
                sourceId: 'warehouse-general',
                destinationId: pointOfSaleId,
                destinationName: `Point de vente: ${pos.name}`,
                date: new Date(date).toISOString(),
                type: 'transfer-to-pos'
            });
        }
        
        this.saveData();
        this.closeModal();
        this.loadWarehouse();
        
        const count = this.posTransferItems.length;
        // Réinitialiser
        this.posTransferItems = [];
        
        this.showToast(`${count} produit${count > 1 ? 's' : ''} envoyé${count > 1 ? 's' : ''} avec succès`, 'success');
    },

    loadSales() {
        const filterDate = document.getElementById('sales-filter-date')?.value;
        let filtered = this.data.sales;
        
        // Filter by current user if seller
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            filtered = filtered.filter(s => s.sellerId === this.data.currentUser.id);
        }
        
        if (filterDate) {
            const filterDateObj = new Date(filterDate);
            filtered = filtered.filter(s => {
                const saleDate = new Date(s.date);
                return saleDate.toDateString() === filterDateObj.toDateString();
            });
            
        }

        const sorted = [...filtered].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        const tbody = document.getElementById('sales-table-body');
        tbody.innerHTML = sorted.map(s => {
            const hasRemaining = (s.remaining || 0) > 0;
            return `
                <tr class="hover:bg-slate-50 ${!hasRemaining ? 'bg-green-50' : ''}">
                    <td class="px-6 py-4 text-sm text-slate-600">${new Date(s.date).toLocaleDateString('fr-FR')}</td>
                    <td class="px-6 py-4 font-medium text-slate-900">${s.productName || 'Produit inconnu'}</td>
                    <td class="px-6 py-4">${s.quantity}</td>
                    <td class="px-6 py-4 font-medium text-slate-900">${s.totalPrice.toLocaleString()} CFA</td>
                    <td class="px-6 py-4 text-green-600 font-medium">+${s.profit.toLocaleString()} CFA</td>
                    <td class="px-6 py-4 text-slate-600 text-sm">${s.customer}</td>
                    <td class="px-6 py-4 text-slate-600">${(s.discount || 0).toLocaleString()} %</td>
                    <td class="px-6 py-4 text-green-600">${(s.amountPaid || 0).toLocaleString()} CFA</td>
                    <td class="px-6 py-4 ${hasRemaining ? 'text-red-600' : 'text-green-600'} font-medium">
                        ${hasRemaining ? `${(s.remaining || 0).toLocaleString()} CFA` : '✓ Payé'}
                        ${hasRemaining ? `<button onclick="app.openPaymentModal('${s.id}')" class="ml-2 text-blue-600 hover:text-blue-800 text-xs font-semibold underline">Payer</button>` : ''}
                    </td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="10" class="px-6 py-8 text-center text-slate-400">Aucune vente enregistrée</td></tr>';

        // Update stats
        const monthStart = new Date();
        monthStart.setDate(1);
        let monthSales = this.data.sales.filter(s => new Date(s.date) >= monthStart);
        
        // Filter by current user if seller
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            monthSales = monthSales.filter(s => s.sellerId === this.data.currentUser.id);
        }
        
        const totalSales = monthSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const totalProfit = monthSales.reduce((sum, s) => sum + s.profit, 0);
        
        document.getElementById('sales-month-total').textContent = totalSales.toLocaleString() + ' CFA';
        document.getElementById('sales-month-profit').textContent = totalProfit.toLocaleString() + ' CFA';
        document.getElementById('sales-month-count').textContent = monthSales.length;
    },

    openPaymentModal(saleId) {
        const sale = this.data.sales.find(s => s.id === saleId);
        if (!sale || (sale.remaining || 0) <= 0) {
            this.showToast('Cette vente est déjà payée', 'info');
            return;
        }

        const product = this.data.products.find(p => p.id === sale.productId);
        const content = document.getElementById('modal-content');
        
        content.innerHTML = `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Payer le reste</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>

                <div class="bg-blue-50 p-4 rounded-lg mb-6 border border-blue-200">
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <p class="text-sm text-slate-600">Produit</p>
                            <p class="font-bold text-slate-900">${product?.name || 'Produit supprimé'}</p>
                        </div>
                        <div>
                            <p class="text-sm text-slate-600">Client</p>
                            <p class="font-bold text-slate-900">${sale.customer}</p>
                        </div>
                        <div>
                            <p class="text-sm text-slate-600">Price total</p>
                            <p class="font-bold text-slate-900">${sale.totalPrice.toLocaleString()} CFA</p>
                        </div>
                        <div>
                            <p class="text-sm text-slate-600">Payé</p>
                            <p class="font-bold text-green-600">${(sale.amountPaid || 0).toLocaleString()} CFA</p>
                        </div>
                        <div class="col-span-2 pt-2 border-t border-blue-200">
                            <p class="text-sm text-slate-600">Reste à payer</p>
                            <p class="text-2xl font-bold text-red-600">${(sale.remaining || 0).toLocaleString()} CFA</p>
                        </div>
                    </div>
                </div>

                <form onsubmit="app.payRemaining(event, '${saleId}')" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Montant à payer *</label>
                        <div class="flex gap-2">
                            <input type="number" name="paymentAmount" id="payment-amount" required min="0.01" max="${sale.remaining || 0}" step="0.01" 
                                class="flex-1 px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" 
                                placeholder="Montant à recevoir">
                            <button type="button" onclick="document.getElementById('payment-amount').value = ${(sale.remaining || 0)}"
                                class="px-4 py-2 bg-slate-100 hover:bg-slate-200 rounded-lg font-medium transition-colors">
                                Tout
                            </button>
                        </div>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Mode de paiement</label>
                        <select name="paymentMethod" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="Espèces">Espèces</option>
                            <option value="Virement">Virement</option>
                            <option value="Chèque">Chèque</option>
                            <option value="Carte">Carte bancaire</option>
                        </select>
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Date du paiement *</label>
                        <input type="date" name="paymentDate" value="${new Date().toISOString().split('T')[0]}" required 
                            class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>

                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Notes (optionnel)</label>
                        <textarea name="notes" rows="2" placeholder="Commentaires sur le paiement..."
                            class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"></textarea>
                    </div>

                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium">Enregistrer le paiement</button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById('modal-overlay')?.classList.remove('hidden');
        lucide.createIcons();
    },

    payRemaining(e, saleId) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const paymentAmount = parseFloat(formData.get('paymentAmount'));
        
        const sale = this.data.sales.find(s => s.id === saleId);
        if (!sale) {
            this.showToast('Vente non trouvée', 'error');
            return;
        }

        const remaining = sale.remaining || 0;
        if (paymentAmount > remaining) {
            this.showToast('Le montant saisi dépasse le reste à payer', 'error');
            return;
        }

        // Update sale
        sale.amountPaid = (sale.amountPaid || 0) + paymentAmount;
        sale.remaining = Math.max(0, remaining - paymentAmount);
        
        // Add payment record
        if (!sale.payments) {
            sale.payments = [];
        }
        sale.payments.push({
            id: this.generateId(),
            amount: paymentAmount,
            method: formData.get('paymentMethod'),
            date: formData.get('paymentDate'),
            notes: formData.get('notes'),
            recordedAt: new Date().toISOString()
        });

        this.saveData();
        this.closeModal();
        this.loadSales();
        this.updateDashboard();
        
        if (sale.remaining === 0) {
            this.showToast('✓ Paiement complété ! La vente est maintenant entièrement payée', 'success');
        } else {
            this.showToast(`Paiement enregistré. Reste à payer: ${sale.remaining.toLocaleString()} CFA`, 'success');
        }
    },

    // Loans Management
    getLoanModalHTML() {
        const productsOptions = this.data.products.filter(p => p.quantity > 0).map(p => 
            `<option value="${p.id}">${p.name} (${p.quantity} ${p.unit} disponibles)</option>`
        ).join('');

        const today = new Date().toISOString().split('T')[0];

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Nouveau prêt</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveLoan(event)" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Produit *</label>
                        <select name="productId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="">Sélectionner un produit...</option>
                            ${productsOptions}
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Bénéficiaire *</label>
                        <input type="text" name="beneficiary" required placeholder="Nom de la personne" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Quantité *</label>
                            <input type="number" name="quantity" required min="1" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Date de retour prévue *</label>
                            <input type="date" name="returnDate" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date du prêt *</label>
                        <input type="date" name="loanDate" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                        <textarea name="notes" rows="2" placeholder="Informations complémentaires..." class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"></textarea>
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Enregistrer le prêt</button>
                    </div>
                </form>
            </div>
        `;
    },

    getReturnLoanModalHTML(loan) {
        const product = this.data.products.find(p => p.id === loan.productId);
        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Retour de prêt</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <div class="bg-slate-50 p-4 rounded-lg mb-4">
                    <p class="text-sm text-slate-600">Produit: <span class="font-medium text-slate-900">${product?.name || 'N/A'}</span></p>
                    <p class="text-sm text-slate-600">Bénéficiaire: <span class="font-medium text-slate-900">${loan.beneficiary}</span></p>
                    <p class="text-sm text-slate-600">Quantité prêtée: <span class="font-medium text-slate-900">${loan.quantity}</span></p>
                </div>
                <form onsubmit="app.returnLoan(event, '${loan.id}')" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Date de retour effective *</label>
                        <input type="date" name="actualReturnDate" value="${new Date().toISOString().split('T')[0]}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">État du produit</label>
                        <select name="condition" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                            <option value="bon">Bon état</option>
                            <option value="endommagé">Endommagé</option>
                            <option value="perdu">Perdu / Non retourné</option>
                        </select>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Commentaires</label>
                        <textarea name="returnNotes" rows="2" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"></textarea>
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">Confirmer le retour</button>
                    </div>
                </form>
            </div>
        `;
    },

    saveLoan(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        
        const product = this.data.products.find(p => p.id === productId);
        if (!product) {
            this.showToast('Produit non trouvé', 'error');
            return;
        }

        if (product.quantity < quantity) {
            this.showToast(`Stock insuffisant. Disponible: ${product.quantity}`, 'error');
            return;
        }

        // Decrease stock
        product.quantity -= quantity;

        // Add loan
        this.data.loans.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name, // Sauvegarder le nom du produit
            beneficiary: formData.get('beneficiary'),
            quantity: quantity,
            loanDate: new Date(formData.get('loanDate')).toISOString(),
            returnDate: new Date(formData.get('returnDate')).toISOString(),
            actualReturnDate: null,
            status: 'ongoing',
            notes: formData.get('notes'),
            returnNotes: null,
            condition: null
        });

        this.saveData();
        this.closeModal();
        this.loadLoans();
        this.updateDashboard();
        this.showToast('Prêt enregistré avec succès', 'success');
    },

    returnLoan(e, loanId) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const loan = this.data.loans.find(l => l.id === loanId);
        
        if (!loan) {
            this.showToast('Prêt non trouvé', 'error');
            return;
        }

        const product = this.data.products.find(p => p.id === loan.productId);
        const condition = formData.get('condition');

        // Only return stock if product exists and condition is not lost
        if (product && condition !== 'perdu') {
            product.quantity += loan.quantity;
        }

        // Update loan
        loan.actualReturnDate = new Date(formData.get('actualReturnDate')).toISOString();
        loan.status = 'returned';
        loan.condition = condition;
        loan.returnNotes = formData.get('returnNotes');

        this.saveData();
        this.closeModal();
        this.loadLoans();
        this.updateDashboard();
        this.showToast(condition === 'perdu' ? 'Prêt marqué comme perdu' : 'Retour enregistré avec succès', 'success');
    },

    loadLoans() {
        const tbody = document.getElementById('loans-table-body');
        
        let filtered = this.data.loans;
        if (this.currentLoanFilter !== 'all') {
            filtered = filtered.filter(l => l.status === this.currentLoanFilter);
        }

        const sorted = [...filtered].sort((a, b) => new Date(b.loanDate) - new Date(a.loanDate));

        tbody.innerHTML = sorted.map(l => {
            const isOverdue = l.status === 'ongoing' && new Date(l.returnDate) < new Date();
            
            return `
                <tr class="hover:bg-slate-50">
                    <td class="px-6 py-4 font-medium text-slate-900">${l.productName || 'Produit inconnu'}</td>
                    <td class="px-6 py-4 text-slate-600">${l.beneficiary}</td>
                    <td class="px-6 py-4 text-sm text-slate-600">${new Date(l.loanDate).toLocaleDateString('fr-FR')}</td>
                    <td class="px-6 py-4 text-sm ${isOverdue ? 'text-red-600 font-semibold' : 'text-slate-600'}">
                        ${new Date(l.returnDate).toLocaleDateString('fr-FR')}
                        ${isOverdue ? ' (En retard)' : ''}
                    </td>
                    <td class="px-6 py-4 text-slate-900">${l.quantity}</td>
                    <td class="px-6 py-4">
                        <span class="px-2 py-1 rounded text-xs font-medium ${l.status === 'ongoing' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'}">
                            ${l.status === 'ongoing' ? 'En cours' : 'Retourné'}
                        </span>
                    </td>
                    <td class="px-6 py-4 text-right">
                        ${l.status === 'ongoing' ? `
                            <button onclick="app.openModal('return-loan', app.data.loans.find(l => l.id === '${l.id}'))" class="p-2 hover:bg-purple-50 text-purple-600 rounded-lg transition-colors">
                                <i data-lucide="check-circle" class="w-4 h-4"></i>
                            </button>
                        ` : '<span class="text-xs text-slate-400">Terminé</span>'}
                    </td>
                </tr>
            `;
        }).join('') || '<tr><td colspan="7" class="px-6 py-8 text-center text-slate-400">Aucun prêt enregistré</td></tr>';
        
        lucide.createIcons();
    },

    filterLoans(filter) {
        this.currentLoanFilter = filter;
        
        // Update button styles
        document.querySelectorAll('.loan-filter').forEach(btn => {
            btn.classList.remove('active', 'bg-slate-100');
            btn.classList.add('bg-white');
        });
        const activeBtn = document.querySelector(`[data-filter="${filter}"]`);
        if (activeBtn) {
            activeBtn.classList.add('active', 'bg-slate-100');
            activeBtn.classList.remove('bg-white');
        }
        
        this.loadLoans();
    },

    // Suppliers Management
    getSupplierModalHTML(supplier = null) {
        const isEdit = supplier !== null;
        const s = supplier || {};

        return `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">${isEdit ? 'Modifier' : 'Nouveau'} fournisseur</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                <form onsubmit="app.saveSupplier(event, '${isEdit ? s.id : ''}')" class="space-y-4">
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Nom *</label>
                        <input type="text" name="name" value="${s.name || ''}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="grid grid-cols-2 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Contact</label>
                            <input type="text" name="contact" value="${s.contact || ''}" placeholder="Nom du contact" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-slate-700 mb-1">Téléphone</label>
                            <input type="tel" name="phone" value="${s.phone || ''}" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
                        <input type="email" name="email" value="${s.email || ''}" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Adresse</label>
                        <textarea name="address" rows="2" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">${s.address || ''}</textarea>
                    </div>
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-1">Notes</label>
                        <textarea name="notes" rows="2" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">${s.notes || ''}</textarea>
                    </div>
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Enregistrer</button>
                    </div>
                </form>
            </div>
        `;
    },

    saveSupplier(e, id = null) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const supplierData = {
            id: id || this.generateId(),
            name: formData.get('name'),
            contact: formData.get('contact'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            address: formData.get('address'),
            notes: formData.get('notes'),
            createdAt: id ? this.data.suppliers.find(s => s.id === id)?.createdAt : new Date().toISOString()
        };

        if (id) {
            const index = this.data.suppliers.findIndex(s => s.id === id);
            if (index !== -1) this.data.suppliers[index] = supplierData;
        } else {
            this.data.suppliers.push(supplierData);
        }

        this.saveData();
        this.closeModal();
        this.loadSuppliers();
        this.showToast('Fournisseur enregistré avec succès', 'success');
    },

    loadSuppliers() {
        const grid = document.getElementById('suppliers-grid');
        
        grid.innerHTML = this.data.suppliers.map(s => {
            const productCount = this.data.products.filter(p => p.supplierId === s.id).length;
            
            return `
                <div class="bg-white p-6 rounded-xl border border-slate-200 card-hover">
                    <div class="flex items-start justify-between mb-4">
                        <div class="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
                            <i data-lucide="truck" class="w-6 h-6"></i>
                        </div>
                        <div class="flex gap-1">
                            <button onclick="app.editSupplier('${s.id}')" class="p-2 hover:bg-blue-50 text-blue-600 rounded-lg transition-colors">
                                <i data-lucide="edit-2" class="w-4 h-4"></i>
                            </button>
                            <button onclick="app.deleteSupplier('${s.id}')" class="p-2 hover:bg-red-50 text-red-600 rounded-lg transition-colors">
                                <i data-lucide="trash-2" class="w-4 h-4"></i>
                            </button>
                        </div>
                    </div>
                    <h3 class="font-semibold text-slate-900 mb-1">${s.name}</h3>
                    <p class="text-sm text-slate-500 mb-3">${s.contact || 'Aucun contact'}</p>
                    <div class="space-y-1 text-sm text-slate-600">
                        ${s.phone ? `<p class="flex items-center gap-2"><i data-lucide="phone" class="w-4 h-4"></i> ${s.phone}</p>` : ''}
                        ${s.email ? `<p class="flex items-center gap-2"><i data-lucide="mail" class="w-4 h-4"></i> ${s.email}</p>` : ''}
                    </div>
                    <div class="mt-4 pt-4 border-t border-slate-100">
                        <span class="text-xs text-slate-500">${productCount} produit${productCount > 1 ? 's' : ''} associé${productCount > 1 ? 's' : ''}</span>
                    </div>
                </div>
            `;
        }).join('') || '<div class="col-span-full text-center py-8 text-slate-400">Aucun fournisseur enregistré</div>';
        
        lucide.createIcons();
    },

    editSupplier(id) {
        const supplier = this.data.suppliers.find(s => s.id === id);
        if (supplier) this.openModal('supplier', supplier);
    },

    deleteSupplier(id) {
        const productsCount = this.data.products.filter(p => p.supplierId === id).length;
        const message = productsCount > 0 
            ? `Ce fournisseur est associé à ${productsCount} produit(s). Êtes-vous sûr de vouloir le supprimer ?` 
            : 'Êtes-vous sûr de vouloir supprimer ce fournisseur ?';
            
        if (confirm(message)) {
            this.data.suppliers = this.data.suppliers.filter(s => s.id !== id);
            this.saveData();
            this.loadSuppliers();
            this.showToast('Fournisseur supprimé', 'success');
        }
    },

    // Dashboard
    updateDashboard() {
        const currentUser = this.data.currentUser;
        
        // Filter data based on user role
        let filteredSales = this.data.sales;
        let filteredLoans = this.data.loans;
        
        if (currentUser && currentUser.role === 'seller') {
            // Sellers only see their own sales
            filteredSales = this.data.sales.filter(s => s.sellerId === currentUser.id);
            filteredLoans = this.data.loans.filter(l => l.sellerId === currentUser.id);
        }
        
        // Stats
        const totalProducts = this.data.products.length;
        const lowStock = this.data.products.filter(p => p.quantity <= (p.minStock || 5)).length;
        
        const today = new Date().toDateString();
        const todaySales = filteredSales.filter(s => new Date(s.date).toDateString() === today);
        const todayRevenue = todaySales.reduce((sum, s) => sum + s.totalPrice, 0);
        
        const activeLoans = filteredLoans.filter(l => l.status === 'ongoing').length;

        // Update DOM with safe checks
        const safeSetText = (id, value) => {
            const el = document.getElementById(id);
            if (el) el.textContent = value;
        };

        safeSetText('stat-total-products', totalProducts);
        safeSetText('stat-low-stock', lowStock);
        safeSetText('stat-today-sales', todayRevenue.toLocaleString() + ' CFA');
        safeSetText('stat-active-loans', activeLoans);

        // Low stock alerts
        const alertsContainer = document.getElementById('low-stock-alerts');
        const lowStockProducts = this.data.products.filter(p => p.quantity <= (p.minStock || 5));
        
        if (alertsContainer) {
            if (lowStockProducts.length === 0) {
                alertsContainer.innerHTML = '<p class="text-slate-400 text-sm italic">Aucun produit en alerte</p>';
            } else {
                alertsContainer.innerHTML = lowStockProducts.map(p => `
                    <div class="flex items-center justify-between p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <div class="flex items-center gap-3">
                            <i data-lucide="alert-triangle" class="w-5 h-5 text-amber-600"></i>
                            <div>
                                <p class="font-medium text-slate-900 text-sm">${p.name}</p>
                                <p class="text-xs text-slate-600">Stock: ${p.quantity} ${p.unit || 'pièce'} (min: ${p.minStock || 5})</p>
                            </div>
                        </div>
                        <button onclick="app.navigate('products')" class="text-xs text-blue-600 hover:underline">Voir</button>
                    </div>
                `).join('');
                lucide.createIcons();
            }
        }

        // Recent activity
        const activityContainer = document.getElementById('recent-activity');
        const recentSales = [...filteredSales].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
        const recentLoans = [...filteredLoans].sort((a, b) => new Date(b.loanDate) - new Date(a.loanDate)).slice(0, 5);
        
        if (activityContainer) {
            if (recentSales.length === 0 && recentLoans.length === 0) {
                activityContainer.innerHTML = '<p class="text-slate-400 text-sm italic">Aucune activité récente</p>';
            } else {
                const activities = [];
                
                recentSales.forEach(s => {
                    const product = this.data.products.find(p => p.id === s.productId);
                    activities.push({
                        date: new Date(s.date),
                        html: `
                            <div class="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                                <i data-lucide="shopping-cart" class="w-5 h-5 text-green-600"></i>
                                <div class="flex-1">
                                    <p class="text-sm text-slate-900">Vente: <span class="font-medium">${product?.name || 'Produit'}</span></p>
                                    <p class="text-xs text-slate-500">${s.quantity} unité(s) - ${s.totalPrice.toLocaleString()} CFA</p>
                                </div>
                                <span class="text-xs text-slate-400">${new Date(s.date).toLocaleDateString('fr-FR')}</span>
                            </div>
                        `
                    });
                });
                
                recentLoans.forEach(l => {
                    const product = this.data.products.find(p => p.id === l.productId);
                    activities.push({
                        date: new Date(l.loanDate),
                        html: `
                            <div class="flex items-center gap-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                                <i data-lucide="hand-helping" class="w-5 h-5 text-purple-600"></i>
                                <div class="flex-1">
                                    <p class="text-sm text-slate-900">Prêt à: <span class="font-medium">${l.beneficiary}</span></p>
                                    <p class="text-xs text-slate-500">${product?.name || 'Produit'} (${l.quantity})</p>
                                </div>
                                <span class="text-xs text-slate-400">${new Date(l.loanDate).toLocaleDateString('fr-FR')}</span>
                            </div>
                        `
                    });
                });
                
                activities.sort((a, b) => b.date - a.date);
                
                activityContainer.innerHTML = activities.slice(0, 5).map(a => a.html).join('');
                lucide.createIcons();
            }
        }
    },

    // Reports
    generateReport() {
        const type = document.getElementById('report-type')?.value || 'day';
        const dateInput = document.getElementById('report-date')?.value;
        const container = document.getElementById('report-content');
        
        if (!container || !dateInput) return;
        
        const selectedDate = new Date(dateInput);
        const now = new Date();
        
        let startDate, endDate, label;
        
        switch(type) {
            case 'day':
                startDate = new Date(selectedDate);
                startDate.setHours(0, 0, 0, 0);
                endDate = new Date(selectedDate);
                endDate.setHours(23, 59, 59, 999);
                label = selectedDate.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
                break;
            case 'week':
                startDate = new Date(selectedDate);
                startDate.setDate(selectedDate.getDate() - selectedDate.getDay());
                startDate.setHours(0, 0, 0, 0);
                endDate = new Date(startDate);
                endDate.setDate(startDate.getDate() + 6);
                endDate.setHours(23, 59, 59, 999);
                label = `Semaine du ${startDate.toLocaleDateString('fr-FR')} au ${endDate.toLocaleDateString('fr-FR')}`;
                break;
            case 'month':
                startDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
                endDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 0, 23, 59, 59, 999);
                label = selectedDate.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
                break;
        }
        
        // Filter data
        let periodSales = this.data.sales.filter(s => {
            const d = new Date(s.date);
            return d >= startDate && d <= endDate;
        });
        
        let periodMovements = this.data.stockMovements.filter(m => {
            const d = new Date(m.date);
            return d >= startDate && d <= endDate;
        });
        
        // Filter by current user if seller
        if (this.data.currentUser && this.data.currentUser.role === 'seller') {
            periodSales = periodSales.filter(s => s.sellerId === this.data.currentUser.id);
            // Note: stockMovements don't have sellerId, so sellers won't see stock movements in reports
            periodMovements = [];
        }
        
        const totalSales = periodSales.reduce((sum, s) => sum + s.totalPrice, 0);
        const totalProfit = periodSales.reduce((sum, s) => sum + s.profit, 0);
        const totalQuantity = periodSales.reduce((sum, s) => sum + s.quantity, 0);
        
        const entries = periodMovements.filter(m => m.type === 'entry').reduce((sum, m) => sum + m.quantity, 0);
        const exits = periodMovements.filter(m => m.type === 'exit').reduce((sum, m) => sum + m.quantity, 0);
        
        container.innerHTML = `
            <div class="text-center mb-6">
                <h4 class="text-lg font-semibold text-slate-900">${label}</h4>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div class="bg-blue-50 p-4 rounded-lg text-center">
                    <p class="text-2xl font-bold text-blue-700">${periodSales.length}</p>
                    <p class="text-sm text-slate-600">Ventes</p>
                </div>
                <div class="bg-green-50 p-4 rounded-lg text-center">
                    <p class="text-2xl font-bold text-green-700">${totalSales.toLocaleString()} CFA</p>
                    <p class="text-sm text-slate-600">Chiffre d'affaires</p>
                </div>
                <div class="bg-emerald-50 p-4 rounded-lg text-center">
                    <p class="text-2xl font-bold text-emerald-700">${totalProfit.toLocaleString()} CFA</p>
                    <p class="text-sm text-slate-600">Bénéfice</p>
                </div>
                <div class="bg-purple-50 p-4 rounded-lg text-center">
                    <p class="text-2xl font-bold text-purple-700">${totalQuantity}</p>
                    <p class="text-sm text-slate-600">Articles vendus</p>
                </div>
            </div>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div class="border rounded-lg p-4">
                    <h5 class="font-medium text-slate-900 mb-3">Mouvements de stock</h5>
                    <div class="space-y-2">
                        <div class="flex justify-between">
                            <span class="text-slate-600">Entrées:</span>
                            <span class="font-medium text-green-600">+${entries}</span>
                        </div>
                        <div class="flex justify-between">
                            <span class="text-slate-600">Sorties:</span>
                            <span class="font-medium text-red-600">-${exits}</span>
                        </div>
                        <div class="flex justify-between pt-2 border-t">
                            <span class="font-medium">Variation:</span>
                            <span class="font-bold ${entries - exits >= 0 ? 'text-green-600' : 'text-red-600'}">${entries - exits >= 0 ? '+' : ''}${entries - exits}</span>
                        </div>
                    </div>
                </div>
                
                <div class="border rounded-lg p-4">
                    <h5 class="font-medium text-slate-900 mb-3">Top produits vendus</h5>
                    ${this.getTopProducts(periodSales, 5)}
                </div>
            </div>
        `;
    },

    getTopProducts(sales, limit) {
        const productSales = {};
        sales.forEach(s => {
            if (!productSales[s.productId]) {
                productSales[s.productId] = { quantity: 0, revenue: 0, name: '' };
            }
            productSales[s.productId].quantity += s.quantity;
            productSales[s.productId].revenue += s.totalPrice;
            if (!productSales[s.productId].name) {
                const p = this.data.products.find(prod => prod.id === s.productId);
                productSales[s.productId].name = p?.name || 'Produit inconnu';
            }
        });
        
        const sorted = Object.entries(productSales)
            .sort((a, b) => b[1].quantity - a[1].quantity)
            .slice(0, limit);
        
        if (sorted.length === 0) {
            return '<p class="text-slate-400 text-sm">Aucune vente sur cette période</p>';
        }
        
        return `<div class="space-y-2">
            ${sorted.map(([id, data], index) => `
                <div class="flex items-center justify-between p-2 bg-slate-50 rounded">
                    <div class="flex items-center gap-2">
                        <span class="w-6 h-6 bg-blue-100 text-blue-700 rounded-full flex items-center justify-center text-xs font-bold">${index + 1}</span>
                        <span class="text-sm font-medium">${data.name}</span>
                    </div>
                    <div class="text-right">
                        <p class="text-sm font-medium">${data.quantity} vendus</p>
                        <p class="text-xs text-slate-500">${data.revenue.toLocaleString()} CFA</p>
                    </div>
                </div>
            `).join('')}
        </div>`;
    },

    exportReport() {
        const type = document.getElementById('report-type')?.value || 'day';
        const dateInput = document.getElementById('report-date')?.value;
        
        if (!dateInput) {
            this.showToast('Veuillez sélectionner une date', 'error');
            return;
        }
        
        this.showToast('Export du rapport en cours...', 'info');
        
        // Create a simple CSV export
        const selectedDate = new Date(dateInput);
        const filename = `rapport_${type}_${selectedDate.toISOString().split('T')[0]}.csv`;
        
        let csv = 'Date,Produit,Quantité,Prix Total,Bénéfice,Client,Remise,Montant Payé,Reste à Payer\n';
        
        const sales = this.data.sales.filter(s => {
            const d = new Date(s.date);
            const start = new Date(selectedDate);
            start.setHours(0, 0, 0, 0);
            const end = new Date(selectedDate);
            end.setHours(23, 59, 59, 999);
            return d >= start && d <= end;
        });
        
        sales.forEach(s => {
            const product = this.data.products.find(p => p.id === s.productId);
            csv += `"${new Date(s.date).toLocaleDateString('fr-FR')}","${product?.name || 'N/A'}",${s.quantity},${s.totalPrice},${s.profit},"${s.customer}",${s.discount || 0},${s.amountPaid || 0},${s.remaining || 0}\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        link.click();
        
        this.showToast('Rapport exporté avec succès', 'success');
    },

    // Export/Import
    exportAllData() {
        this.showToast('Préparation de l\'export...', 'info');
        
        const data = {
            produits: this.data.products.map(p => {
                const supplier = this.data.suppliers.find(s => s.id === p.supplierId);
                return {
                    'Nom': p.name,
                    'Code': p.code,
                    'Catégorie': p.category,
                    'Fournisseur': supplier?.name || 'N/A',
                    'Prix Achat': p.purchasePrice,
                    'Prix Vente': p.salePrice,
                    'Quantité': p.quantity,
                    'Unité': p.unit,
                    'Stock Min': p.minStock
                };
            }),
            fournisseurs: this.data.suppliers.map(s => ({
                'Nom': s.name,
                'Contact': s.contact,
                'Téléphone': s.phone,
                'Email': s.email,
                'Adresse': s.address
            })),
            ventes: this.data.sales.map(s => {
                const product = this.data.products.find(p => p.id === s.productId);
                return {
                    'Date': new Date(s.date).toLocaleDateString('fr-FR'),
                    'Produit': product?.name || 'N/A',
                    'Quantité': s.quantity,
                    'Prix Unitaire': s.unitPrice,
                    'Sous-total': s.subtotal || (s.unitPrice * s.quantity),
                    'Remise': s.discount || 0,
                    'Total': s.totalPrice,
                    'Montant Payé': s.amountPaid || 0,
                    'Reste à Payer': s.remaining || 0,
                    'Bénéfice': s.profit,
                    'Client': s.customer
                };
            }),
            prets: this.data.loans.map(l => {
                const product = this.data.products.find(p => p.id === l.productId);
                return {
                    'Produit': product?.name || 'N/A',
                    'Bénéficiaire': l.beneficiary,
                    'Quantité': l.quantity,
                    'Date Prêt': new Date(l.loanDate).toLocaleDateString('fr-FR'),
                    'Date Retour Prévue': new Date(l.returnDate).toLocaleDateString('fr-FR'),
                    'Statut': l.status === 'ongoing' ? 'En cours' : 'Retourné',
                    'Date Retour Effective': l.actualReturnDate ? new Date(l.actualReturnDate).toLocaleDateString('fr-FR') : ''
                };
            }),
            mouvements: this.data.stockMovements.map(m => {
                const product = this.data.products.find(p => p.id === m.productId);
                return {
                    'Date': new Date(m.date).toLocaleDateString('fr-FR'),
                    'Produit': product?.name || 'N/A',
                    'Type': m.type === 'entry' ? 'Entrée' : 'Sortie',
                    'Quantité': m.quantity,
                    'Motif': m.reason || '-'
                };
            })
        };
        
        const wb = XLSX.utils.book_new();
        
        Object.entries(data).forEach(([sheetName, sheetData]) => {
            if (sheetData.length > 0) {
                const ws = XLSX.utils.json_to_sheet(sheetData);
                XLSX.utils.book_append_sheet(wb, ws, sheetName.charAt(0).toUpperCase() + sheetName.slice(1));
            }
        });
        
        XLSX.writeFile(wb, `StockMaster_Export_${new Date().toISOString().split('T')[0]}.xlsx`);
        this.showToast('Données exportées avec succès', 'success');
    },

    importData(input) {
        const file = input.files[0];
        if (!file) return;
        
        this.showToast('Traitement du fichier...', 'info');
        
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                
                let imported = 0;
                
                // Import products
                const productsSheet = workbook.Sheets['Produits'] || workbook.Sheets['produits'];
                if (productsSheet) {
                    const products = XLSX.utils.sheet_to_json(productsSheet);
                    products.forEach(p => {
                        const supplier = this.data.suppliers.find(s => s.name === p['Fournisseur']);
                        this.data.products.push({
                            id: this.generateId(),
                            name: p['Nom'] || 'Sans nom',
                            code: p['Code'] || 'N/A',
                            category: p['Catégorie'] || 'Autres',
                            supplierId: supplier?.id || null,
                            purchasePrice: p['Prix Achat'] || 0,
                            salePrice: p['Prix Vente'] || 0,
                            quantity: p['Quantité'] || 0,
                            unit: p['Unité'] || 'pièce',
                            minStock: p['Stock Min'] || 5,
                            createdAt: new Date().toISOString()
                        });
                        imported++;
                    });
                }
                
                // Import suppliers
                const suppliersSheet = workbook.Sheets['Fournisseurs'] || workbook.Sheets['fournisseurs'];
                if (suppliersSheet) {
                    const suppliers = XLSX.utils.sheet_to_json(suppliersSheet);
                    suppliers.forEach(s => {
                        this.data.suppliers.push({
                            id: this.generateId(),
                            name: s['Nom'],
                            contact: s['Contact'] || '',
                            phone: s['Téléphone'] || '',
                            email: s['Email'] || '',
                            address: s['Adresse'] || '',
                            createdAt: new Date().toISOString()
                        });
                        imported++;
                    });
                }
                
                this.saveData();
                this.updateDashboard();
                this.showToast(`${imported} éléments importés avec succès`, 'success');
                
            } catch (err) {
                console.error(err);
                this.showToast('Erreur lors de l\'import', 'error');
            }
        };
        reader.readAsArrayBuffer(file);
        input.value = '';
    },

    // Utility
    showToast(message, type = 'info') {
        const container = document.getElementById('toast-container');
        if (!container) return;
        
        const toast = document.createElement('div');
        const colors = {
            success: 'bg-green-500',
            error: 'bg-red-500',
            info: 'bg-blue-500'
        };
        
        const icons = {
            success: 'check-circle',
            error: 'alert-circle',
            info: 'info'
        };
        
        toast.className = `${colors[type]} text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-3 transform translate-x-full transition-transform duration-300`;
        toast.innerHTML = `
            <i data-lucide="${icons[type]}" class="w-5 h-5"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);
        lucide.createIcons();
        
        // Animate in
        setTimeout(() => toast.classList.remove('translate-x-full'), 100);
        
        // Remove after 3 seconds
        setTimeout(() => {
            toast.classList.add('translate-x-full');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    // =============================
    // MAGASIN GÉNÉRAL
    // =============================
    
    loadWarehouse() {
        // Afficher l'inventaire du magasin général
        const warehouseInventory = document.getElementById('warehouse-inventory');
        
        if (!warehouseInventory) return;
        
        // Calculer les statistiques
        this.updateWarehouseStats();
        
        // Afficher les produits du magasin
        warehouseInventory.innerHTML = '';
        
        if (this.data.products.length === 0) {
            warehouseInventory.innerHTML = `
                <div class="text-center py-8 text-slate-400">
                    <i data-lucide="inbox" class="w-12 h-12 mx-auto mb-2 opacity-50"></i>
                    <p>Aucun produit en stock</p>
                </div>
            `;
        } else {
            const rows = this.data.products.map(p => `
                <tr class="hover:bg-slate-50">
                    <td class="px-6 py-4 font-medium text-slate-900">${p.name}</td>
                    <td class="px-6 py-4 text-slate-600">${p.category}</td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${p.quantity > p.minStock ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}">
                            ${p.quantity} unités
                        </span>
                    </td>
                    <td class="px-6 py-4 text-slate-600">${p.minStock} unités</td>
                    <td class="px-6 py-4 text-right">
                        <button onclick="app.openWarehouseTransferModal('${p.id}')" class="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors hover:underline">
                            Transférer
                        </button>
                    </td>
                </tr>
            `).join('');
            
            warehouseInventory.innerHTML = `
                <table class="w-full text-left text-sm">
                    <thead class="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                            <th class="px-6 py-3 font-medium text-slate-700">Catégorie</th>
                            <th class="px-6 py-3 font-medium text-slate-700">Stock</th>
                            <th class="px-6 py-3 font-medium text-slate-700">Stock min</th>
                            <th class="px-6 py-3 font-medium text-slate-700 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-200">
                        ${rows}
                    </tbody>
                </table>
            `;
        }
        
        // Afficher les points de vente
        this.displayPointsOfSale();
        
        // Charger les mouvements
        this.loadWarehouseMovements();
        lucide.createIcons();
    },
    
    updateWarehouseStats() {
        const totalProducts = this.data.products.reduce((sum, p) => sum + p.quantity, 0);
        const totalValue = this.data.products.reduce((sum, p) => sum + (p.quantity * p.salePrice), 0);
        
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const monthTransfers = (this.data.warehouseMovements || []).filter(m => {
            const date = new Date(m.date);
            return date.getMonth() === currentMonth && date.getFullYear() === currentYear;
        }).length;
        
        document.getElementById('warehouse-total-products').textContent = totalProducts;
        document.getElementById('warehouse-total-value').textContent = totalValue.toLocaleString() + ' CFA';
        document.getElementById('warehouse-transfers-count').textContent = monthTransfers;
    },
    
    displayPointsOfSale() {
        const posList = document.getElementById('pos-list');
        if (!posList) return;
        
        if (this.data.pointsOfSale.length === 0) {
            posList.innerHTML = '<p class="text-slate-500 text-sm italic">Aucun point de vente</p>';
            return;
        }
        
        posList.innerHTML = this.data.pointsOfSale.map(pos => {
            // Compter les produits transférés vers ce point de vente
            const transfers = (this.data.warehouseMovements || []).filter(m => m.destinationId === pos.id).length;
            const totalQty = (this.data.warehouseMovements || [])
                .filter(m => m.destinationId === pos.id)
                .reduce((sum, m) => sum + m.quantity, 0);
            
            return `
                <div class="p-3 bg-slate-50 rounded-lg border border-slate-200">
                    <div class="flex items-start justify-between">
                        <div class="flex-1">
                            <p class="font-medium text-slate-900 flex items-center gap-2">
                                <i data-lucide="store" class="w-4 h-4 text-amber-600"></i>
                                ${pos.name}
                            </p>
                            <p class="text-xs text-slate-500 mt-1">📍 ${pos.location}</p>
                            <p class="text-xs text-slate-500 mt-1">
                                ${transfers} transfert(s) • ${totalQty} unité(s)
                            </p>
                        </div>
                        <span class="inline-block px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                            ${pos.isActive ? 'Actif' : 'Inactif'}
                        </span>
                    </div>
                </div>
            `;
        }).join('');
    },
    
    loadWarehouseMovements() {
        const tbody = document.getElementById('warehouse-movements-tbody');
        if (!tbody) return;
        
        const movements = this.data.warehouseMovements || [];
        const sorted = [...movements].sort((a, b) => new Date(b.date) - new Date(a.date));
        
        if (sorted.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-6 text-slate-400 italic">
                        Aucun mouvement enregistré
                    </td>
                </tr>
            `;
            return;
        }
        
        tbody.innerHTML = sorted.map(m => {
            const product = this.data.products.find(p => p.id === m.productId);
            let destinationName = m.destinationName;
            if (!destinationName) {
                if (m.type === 'assignment') {
                    const seller = this.data.users.find(u => u.id === m.destinationId);
                    destinationName = seller ? `Vendeur: ${seller.name}` : 'Vendeur inconnu';
                } else {
                    const pos = this.data.pointsOfSale.find(p => p.id === m.destinationId);
                    destinationName = pos ? `Point de vente: ${pos.name}` : 'Point inconnu';
                }
            }
            return `
                <tr class="hover:bg-slate-50">
                    <td class="px-6 py-4 text-sm text-slate-600">${new Date(m.date).toLocaleDateString('fr-FR')}</td>
                    <td class="px-6 py-4 font-medium text-slate-900">${product?.name || 'Produit supprimé'}</td>
                    <td class="px-6 py-4 text-slate-600">${m.quantity}</td>
                    <td class="px-6 py-4 text-slate-600">${destinationName}</td>
                    <td class="px-6 py-4 text-slate-600">${m.reference || '-'}</td>
                    <td class="px-6 py-4">
                        <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${m.type === 'assignment' ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'}">
                            ${m.type === 'assignment' ? 'Assigné' : 'Transféré'}
                        </span>
                    </td>
                </tr>
            `;
        }).join('');
    },
    
    openWarehouseTransferModal(productId) {
        const product = this.data.products.find(p => p.id === productId);
        if (!product) {
            this.showToast('Produit non trouvé', 'error');
            return;
        }
        
        const pointsOptions = this.data.pointsOfSale.map(pos => 
            `<option value="${pos.id}">${pos.name}</option>`
        ).join('');
        
        const content = document.getElementById('modal-content');
        const today = new Date().toISOString().split('T')[0];
        
        content.innerHTML = `
            <div class="p-6">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-xl font-bold text-slate-900">Transférer vers un point de vente</h3>
                    <button onclick="app.closeModal()" class="p-2 hover:bg-slate-100 rounded-lg">
                        <i data-lucide="x" class="w-5 h-5"></i>
                    </button>
                </div>
                
                <form onsubmit="app.saveWarehouseTransfer(event)" class="space-y-4">
                    <input type="hidden" name="productId" value="${productId}">
                    
                    <div class="bg-slate-50 p-4 rounded-lg mb-4">
                        <p class="text-sm text-slate-600">Produit sélectionné</p>
                        <p class="font-bold text-lg text-slate-900">${product.name}</p>
                        <p class="text-sm text-slate-500 mt-1">Stock disponible: <span class="font-medium text-blue-600">${product.quantity} unités</span></p>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Quantité à transférer *</label>
                        <input type="number" name="quantity" required min="1" max="${product.quantity}" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Exemple: 10">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Point de vente destination *</label>
                        <select name="destinationId" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">-- Sélectionner un point de vente --</option>
                            ${pointsOptions}
                        </select>
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Référence de transfert (optionnel)</label>
                        <input type="text" name="reference" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: TRANSFER-001">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Date du transfert *</label>
                        <input type="date" name="date" value="${today}" required class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    
                    <div>
                        <label class="block text-sm font-medium text-slate-700 mb-2">Notes (optionnel)</label>
                        <textarea name="notes" rows="3" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Notes supplémentaires..."></textarea>
                    </div>
                    
                    <div class="flex justify-end gap-3 pt-4 border-t">
                        <button type="button" onclick="app.closeModal()" class="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg">Annuler</button>
                        <button type="submit" class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">Effectuer le transfert</button>
                    </div>
                </form>
            </div>
        `;
        
        document.getElementById('modal-overlay')?.classList.remove('hidden');
        lucide.createIcons();
    },
    
    saveWarehouseTransfer(e) {
        e.preventDefault();
        const formData = new FormData(e.target);
        const productId = formData.get('productId');
        const quantity = parseInt(formData.get('quantity'));
        const destinationId = formData.get('destinationId');
        const reference = formData.get('reference');
        const date = formData.get('date');
        const notes = formData.get('notes');
        
        const product = this.data.products.find(p => p.id === productId);
        if (!product) {
            this.showToast('Produit non trouvé', 'error');
            return;
        }
        
        if (product.quantity < quantity) {
            this.showToast('Quantité insuffisante en stock', 'error');
            return;
        }
        
        // Réduire le stock du magasin général
        product.quantity -= quantity;
        
        // Ajouter le mouvement
        this.data.warehouseMovements.push({
            id: this.generateId(),
            productId: productId,
            productName: product.name, // Sauvegarder le nom du produit
            quantity: quantity,
            sourceId: 'warehouse-general',
            destinationId: destinationId,
            reference: reference || '',
            notes: notes || '',
            date: new Date(date).toISOString(),
            createdAt: new Date().toISOString()
        });
        
        this.saveData();
        this.closeModal();
        this.loadWarehouse();
        this.updateDashboard();
        this.navigate('stores');
        this.showToast('Transfert effectué avec succès', 'success');
    },

    logout() {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter ?')) {
            this.data.currentUser = null;
            localStorage.removeItem("currentUser");
            document.getElementById("login-screen").style.display = "flex";
            document.querySelector("main").style.display = "none";
            document.querySelector(".desktop-sidebar").style.display = "none";
            // Reset sidebar title
            const sidebarTitle = document.querySelector('.desktop-sidebar .font-bold.text-lg');
            if (sidebarTitle) {
                sidebarTitle.textContent = 'StockMaster';
            }
        }
    }
};

// Initialize app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});

const ADMIN_USERNAME = "MICHEL";
const ADMIN_PASSWORD = "123456789";

function adminLogin() {
    const username = document.getElementById("admin-username").value.trim();
    const password = document.getElementById("admin-password").value.trim();
    const error = document.getElementById("login-error");

    // Check if user exists
    const user = app.data.users.find(u => u.username === username && u.password === password);
    
    if (user) {
        app.data.currentUser = user;
        localStorage.setItem("currentUser", JSON.stringify(user));
        document.getElementById("login-screen").style.display = "none";
        document.querySelector("main").style.display = "block";
        document.querySelector(".desktop-sidebar").style.display = "block";
        app.updateNavigationForUser();
        if (typeof app !== 'undefined' && typeof app.init === 'function') app.init();
    } else {
        error.classList.remove("hidden");
    }
}