<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StockMaster Pro - Gestion de Stock</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <script src="https://unpkg.com/lucide@latest"></script>
    <script src="https://cdn.sheetjs.com/xlsx-0.20.1/package/dist/xlsx.full.min.js"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        body { font-family: 'Inter', sans-serif; }
        .fade-in { animation: fadeIn 0.3s ease-in; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .sidebar-link.active { background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%); color: white; }
        .card-hover { transition: all 0.3s ease; }
        .card-hover:hover { transform: translateY(-2px); box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1); }
        .mobile-menu { display: none; }
        @media (max-width: 768px) { .mobile-menu { display: block; } .desktop-sidebar { display: none; } }
        .custom-scrollbar::-webkit-scrollbar { width: 6px; height: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #f1f5f9; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    </style>
</head>
<body class="bg-slate-50 text-slate-800 h-screen overflow-hidden">

    <!-- Login Screen -->
<div id="login-screen" class="fixed inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center z-[100]">
    <div class="bg-white p-8 rounded-2xl shadow-2xl w-96 fade-in">
        <div class="text-center mb-6">
            <div class="w-14 h-14 bg-blue-600 rounded-xl flex items-center justify-center text-white text-2xl mx-auto mb-3">
                <i data-lucide="lock"></i>
            </div>
            <h2 class="text-2xl font-bold text-slate-900">Connexion Admin</h2>
            <p class="text-slate-500 text-sm">StockMaster Pro</p>
        </div>

        <form action="auth/login.php" method="POST">

    <input
        type="text"
        name="username"
        placeholder="Nom d'utilisateur"
        class="w-full px-4 py-3 border border-slate-200 rounded-lg mb-3 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        required>

    <input
        type="password"
        name="password"
        placeholder="Mot de passe"
        class="w-full px-4 py-3 border border-slate-200 rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:outline-none"
        required>

    <button
        type="submit"
        class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium transition-colors">
        Se connecter
    </button>

</form>

        <p id="login-error" class="text-red-500 text-sm mt-3 hidden">
            Nom d'utilisateur ou mot de passe incorrect
        </p>
    </div>
</div>


    <!-- Desktop Sidebar -->
    <aside class="desktop-sidebar fixed left-0 top-0 h-full w-64 bg-white border-r border-slate-200 z-40 overflow-y-auto custom-scrollbar">
        <div class="p-6 border-b border-slate-200">
            <div class="flex items-center gap-3">
                <div class="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold text-xl">
                    <i data-lucide="package"></i>
                </div>
                <div>
                    <h1 class="font-bold text-lg text-slate-900">StockMaster</h1>
                    <p class="text-xs text-slate-500">Pro</p>
                </div>
            </div>
        </div>
        
        <nav class="p-4 space-y-1">
            <button onclick="app.navigate('dashboard')" id="nav-dashboard" class="sidebar-link active w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
                Tableau de bord
            </button>
            <button onclick="app.navigate('products')" id="nav-products" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="box" class="w-5 h-5"></i>
                Produits
            </button>
            <button onclick="app.navigate('stock')" id="nav-stock" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="arrow-left-right" class="w-5 h-5"></i>
                Mouvements Stock
            </button>
            <button onclick="app.navigate('warehouse')" id="nav-warehouse" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="warehouse" class="w-5 h-5"></i>
                Magasin Général
            </button>
            <button onclick="app.navigate('sales')" id="nav-sales" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="shopping-cart" class="w-5 h-5"></i>
                Ventes
            </button>
            <button onclick="app.navigate('loans')" id="nav-loans" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="hand-helping" class="w-5 h-5"></i>
                Prêts
            </button>
            <button onclick="app.navigate('suppliers')" id="nav-suppliers" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="truck" class="w-5 h-5"></i>
                Fournisseurs
            </button>
<button onclick="app.navigate('stores')" id="nav-stores"
    class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
    <i data-lucide="store" class="w-5 h-5"></i>
    Points de vente
</button>
            <button onclick="app.navigate('sellers')" id="nav-sellers" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="users" class="w-5 h-5"></i>
                Gestion Vendeurs
            </button>
    
            <button onclick="app.navigate('history')" id="nav-history" class="sidebar-link w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-600 hover:bg-slate-50 transition-all text-sm font-medium">
                <i data-lucide="history" class="w-5 h-5"></i>
                Historique & Rapports
            </button>
        </nav>

        <div class="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white">
            <button onclick="app.exportAllData()" class="w-full flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-all text-sm font-medium mb-2">
                <i data-lucide="file-spreadsheet" class="w-4 h-4"></i>
                Export Excel
            </button>
            <label class="w-full flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-all text-sm font-medium cursor-pointer">
                <i data-lucide="upload" class="w-4 h-4"></i>
                Import Excel
                <input type="file" accept=".xlsx,.xls" class="hidden" onchange="app.importData(this)">
            </label>
            <button onclick="app.logout()" class="w-full flex items-center gap-2 px-4 py-2 bg-slate-50 text-slate-700 rounded-lg hover:bg-slate-100 transition-all text-sm font-medium mb-2">
                <i data-lucide="log-out" class="w-4 h-4"></i>
                Déconnexion
            </button>
             <button onclick="app.resetPlatform()" class="w-full flex items-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-all text-sm font-medium">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
                Réinitialiser tout
            </button>
            
        </div>
    </aside>

    <!-- Mobile Header -->
    

    <!-- Mobile Menu Overlay -->
    <div id="mobile-menu-overlay" class="mobile-menu fixed inset-0 bg-black/50 z-50 hidden" onclick="app.toggleMobileMenu()">
        <div class="absolute right-0 top-0 bottom-0 w-64 bg-white shadow-xl p-4 overflow-y-auto" onclick="event.stopPropagation()">
            <div class="flex justify-between items-center mb-6 pb-4 border-b">
                <span class="font-bold">Menu</span>
                <button onclick="app.toggleMobileMenu()" class="p-1 hover:bg-slate-100 rounded">
                    <i data-lucide="x" class="w-6 h-6"></i>
                </button>
            </div>
            <nav class="space-y-2">
                <button onclick="app.navigate('dashboard'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="layout-dashboard" class="w-5 h-5"></i> Dashboard
                </button>
                <button onclick="app.navigate('products'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="box" class="w-5 h-5"></i> Produits
                </button>
                <button onclick="app.navigate('stock'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="arrow-left-right" class="w-5 h-5"></i> Stock
                </button>
                <button onclick="app.navigate('warehouse'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="warehouse" class="w-5 h-5"></i> Magasin Général
                </button>
                <button onclick="app.navigate('sales'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="shopping-cart" class="w-5 h-5"></i> Ventes
                </button>
                <button onclick="app.navigate('loans'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="hand-helping" class="w-5 h-5"></i> Prêts
                </button>
                <button onclick="app.navigate('suppliers'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="truck" class="w-5 h-5"></i> Fournisseurs
                </button>
                <button onclick="app.navigate('stores'); app.toggleMobileMenu()" 
    class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
    <i data-lucide="store" class="w-5 h-5"></i> Points de vente
</button>
                <button onclick="app.navigate('sellers'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="users" class="w-5 h-5"></i> Gestion Vendeurs
                </button>
                <button onclick="app.navigate('history'); app.toggleMobileMenu()" class="w-full text-left px-4 py-3 rounded-lg hover:bg-slate-50 flex items-center gap-3">
                    <i data-lucide="history" class="w-5 h-5"></i> Historique
                </button>
            </nav>
            <div class="mt-6 pt-4 border-t space-y-2">
                <button onclick="app.exportAllData()" class="w-full flex items-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg">
                    <i data-lucide="file-spreadsheet" class="w-4 h-4"></i> Export Excel
                </button>
                <label class="w-full flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg cursor-pointer">
                    <i data-lucide="upload" class="w-4 h-4"></i> Import Excel
                    <input type="file" accept=".xlsx,.xls" class="hidden" onchange="app.importData(this)">
                </label>
            </div>
        </div>
    </div>

    <!-- Main Content -->
    <main class="md:ml-64 mt-16 md:mt-0 h-[calc(100vh-4rem)] md:h-screen overflow-y-auto custom-scrollbar p-4 md:p-8">
        
        <!-- Dashboard Section -->
        <section id="section-dashboard" class="fade-in">
            <div class="mb-8">
                <h2 class="text-2xl font-bold text-slate-900">Tableau de bord</h2>
                <p class="text-slate-500 mt-1">Vue d'ensemble de votre activité</p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div class="bg-white p-6 rounded-xl border border-slate-200 card-hover">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-3 bg-blue-50 rounded-lg">
                            <i data-lucide="package" class="w-6 h-6 text-blue-600"></i>
                        </div>
                        <span class="text-xs font-medium text-slate-500">Total</span>
                    </div>
                    <p class="text-2xl font-bold text-slate-900" id="stat-total-products">0</p>
                    <p class="text-sm text-slate-500">Produits en stock</p>
                </div>

                <div class="bg-white p-6 rounded-xl border border-slate-200 card-hover">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-3 bg-amber-50 rounded-lg">
                            <i data-lucide="alert-triangle" class="w-6 h-6 text-amber-600"></i>
                        </div>
                        <span class="text-xs font-medium text-slate-500">Alerte</span>
                    </div>
                    <p class="text-2xl font-bold text-slate-900" id="stat-low-stock">0</p>
                    <p class="text-sm text-slate-500">Stock faible</p>
                </div>

                <div class="bg-white p-6 rounded-xl border border-slate-200 card-hover">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-3 bg-green-50 rounded-lg">
                            <i data-lucide="trending-up" class="w-6 h-6 text-green-600"></i>
                        </div>
                        <span class="text-xs font-medium text-slate-500">Aujourd'hui</span>
                    </div>
                    <p class="text-2xl font-bold text-slate-900" id="stat-today-sales">0 CFA</p>
                    <p class="text-sm text-slate-500">Ventes du jour</p>
                </div>

                <div class="bg-white p-6 rounded-xl border border-slate-200 card-hover">
                    <div class="flex items-center justify-between mb-4">
                        <div class="p-3 bg-purple-50 rounded-lg">
                            <i data-lucide="hand-helping" class="w-6 h-6 text-purple-600"></i>
                        </div>
                        <span class="text-xs font-medium text-slate-500">Actifs</span>
                    </div>
                    <p class="text-2xl font-bold text-slate-900" id="stat-active-loans">0</p>
                    <p class="text-sm text-slate-500">Prêts en cours</p>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div class="bg-white rounded-xl border border-slate-200 p-6">
                    <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <i data-lucide="activity" class="w-5 h-5 text-blue-600"></i>
                        Activité récente
                    </h3>
                    <div id="recent-activity" class="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
                        <p class="text-slate-400 text-sm italic">Aucune activité récente</p>
                    </div>
                </div>

                <div class="bg-white rounded-xl border border-slate-200 p-6">
                    <h3 class="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                        <i data-lucide="alert-circle" class="w-5 h-5 text-amber-600"></i>
                        Produits en alerte stock
                    </h3>
                    <div id="low-stock-alerts" class="space-y-2 max-h-96 overflow-y-auto custom-scrollbar">
                        <p class="text-slate-400 text-sm italic">Aucun produit en alerte</p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Products Section -->
        <section id="section-products" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Gestion des produits</h2>
                    <p class="text-slate-500 mt-1">Gérez votre catalogue produits</p>
                </div>
                <button onclick="app.openModal('product')" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/20" id="new-product-btn">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    Nouveau produit
                </button>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div class="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center">
                    <div class="relative w-full md:w-96">
                        <i data-lucide="search" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"></i>
                        <input type="text" id="search-products" placeholder="Rechercher un produit..." 
                            class="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            oninput="app.filterProducts()">
                    </div>
                    <div class="flex gap-2">
                        <select id="filter-category" onchange="app.filterProducts()" class="px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="">Toutes les catégories</option>
                        </select>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Code</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Catégorie</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Stock</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Prix de vente</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Fournisseur</th>
                                <th class="px-6 py-3 font-medium text-slate-700 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="products-table-body" class="divide-y divide-slate-200">
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Stock Section -->
        <section id="section-stock" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Mouvements de stock</h2>
                    <p class="text-slate-500 mt-1">Entrées et sorties de stock</p>
                </div>
                <div class="flex gap-2">
                    <button onclick="app.openModal('stock-entry')" class="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                        <i data-lucide="arrow-down-left" class="w-5 h-5"></i>
                        Entrée
                    </button>
                    <button onclick="app.openModal('stock-exit')" class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors">
                        <i data-lucide="arrow-up-right" class="w-5 h-5"></i>
                        Sortie
                    </button>
                </div>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div class="p-4 border-b border-slate-200">
                    <h3 class="font-semibold text-slate-900">Historique des mouvements</h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Date</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Type</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Quantité</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Motif/Fournisseur</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Utilisateur</th>
                            </tr>
                        </thead>
                        <tbody id="stock-movements-table" class="divide-y divide-slate-200">
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Warehouse Section -->
        <section id="section-warehouse" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">📦 Magasin Général</h2>
                    <p class="text-slate-500 mt-1">Gestion du stock principal et assignation aux vendeurs</p>
                </div>
                <button onclick="app.openModal('transfer')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-purple-600/20">
                    <i data-lucide="user-plus" class="w-5 h-5"></i>
                    Assigner à un vendeur
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Produits en stock</p>
                    <p class="text-2xl font-bold text-slate-900" id="warehouse-total-products">0</p>
                </div>
                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Valeur du stock</p>
                    <p class="text-2xl font-bold text-blue-600" id="warehouse-total-value">0 CFA</p>
                </div>
                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Transferts (mois)</p>
                    <p class="text-2xl font-bold text-green-600" id="warehouse-transfers-count">0</p>
                </div>
            </div>

            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Inventaire -->
                <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div class="p-4 border-b border-slate-200">
                        <h3 class="font-semibold text-slate-900 flex items-center gap-2">
                            <i data-lucide="boxes" class="w-5 h-5 text-blue-600"></i>
                            Inventaire du Magasin Général
                        </h3>
                    </div>
                    <div class="overflow-x-auto custom-scrollbar">
                        <div id="warehouse-inventory" class="p-4">
                            <div class="text-center py-8 text-slate-400">
                                <i data-lucide="inbox" class="w-12 h-12 mx-auto mb-2 opacity-50"></i>
                                <p>Chargement...</p>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Informations points de vente -->
                <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                    <div class="p-4 border-b border-slate-200">
                        <h3 class="font-semibold text-slate-900 flex items-center gap-2">
                            <i data-lucide="store" class="w-5 h-5 text-amber-600"></i>
                            Points de vente actifs
                        </h3>
                    </div>
                    <div class="p-4 space-y-3">
                        <div id="pos-list" class="space-y-2">
                            <!-- Points de vente seront listés ici -->
                        </div>
                    </div>
                </div>
            </div>

            <!-- Mouvements de transfert -->
            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden mt-6">
                <div class="p-4 border-b border-slate-200">
                    <h3 class="font-semibold text-slate-900 flex items-center gap-2">
                        <i data-lucide="user-plus" class="w-5 h-5 text-purple-600"></i>
                        Historique des assignations
                    </h3>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Date</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Quantité</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Vendeur</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Référence</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Statut</th>
                            </tr>
                        </thead>
                        <tbody id="warehouse-movements-tbody" class="divide-y divide-slate-200">
                            <tr>
                                <td colspan="6" class="text-center py-8 text-slate-400">
                                    <i data-lucide="inbox" class="w-8 h-8 mx-auto mb-2 opacity-50"></i>
                                    <p class="text-sm italic">Aucun transfert enregistré</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Sales Section -->
        <section id="section-sales" class="hidden fade-in">

            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Gestion des ventes</h2>
                    <p class="text-slate-500 mt-1">Enregistrez et suivez vos ventes</p>
                </div>
                <button onclick="app.openModal('sale')" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    Nouvelle vente
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Total ventes (mois)</p>
                    <p class="text-2xl font-bold text-slate-900" id="sales-month-total">0 CFA</p>
                </div>

                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Bénéfice (mois)</p>
                    <p class="text-2xl font-bold text-green-600" id="sales-month-profit">0 CFA</p>
                </div>
                <div class="bg-white p-4 rounded-xl border border-slate-200">
                    <p class="text-sm text-slate-500 mb-1">Nombre de ventes</p>
                    <p class="text-2xl font-bold text-slate-900" id="sales-month-count">0</p>
                </div>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div class="p-4 border-b border-slate-200 flex justify-between items-center">
                    <h3 class="font-semibold text-slate-900">Liste des ventes</h3>
                    <div class="flex gap-2">
                        <input type="date" id="sales-filter-date" onchange="app.loadSales()" class="px-3 py-1 border border-slate-200 rounded text-sm">
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Date</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Quantité</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Prix total</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Bénéfice</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Client</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Remise</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Montant payé</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Reste à payer / Actions</th>
                            </tr>
                        </thead>
                        <tbody id="sales-table-body" class="divide-y divide-slate-200">
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Loans Section -->
        <section id="section-loans" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Gestion des prêts</h2>
                    <p class="text-slate-500 mt-1">Suivez les prêts et retours</p>
                </div>
                <button onclick="app.openModal('loan')" class="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-purple-600/20">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    Nouveau prêt
                </button>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden mb-6">
                <div class="p-4 border-b border-slate-200">
                    <div class="flex gap-4">
                        <button onclick="app.filterLoans('all')" class="px-4 py-2 rounded-lg text-sm font-medium bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors loan-filter active" data-filter="all">
                            Tous
                        </button>
                        <button onclick="app.filterLoans('ongoing')" class="px-4 py-2 rounded-lg text-sm font-medium bg-white text-slate-600 hover:bg-slate-50 transition-colors loan-filter" data-filter="ongoing">
                            En cours
                        </button>
                        <button onclick="app.filterLoans('returned')" class="px-4 py-2 rounded-lg text-sm font-medium bg-white text-slate-600 hover:bg-slate-50 transition-colors loan-filter" data-filter="returned">
                            Retournés
                        </button>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Produit</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Bénéficiaire</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Date prêt</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Retour prévu</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Quantité</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Statut</th>
                                <th class="px-6 py-3 font-medium text-slate-700 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="loans-table-body" class="divide-y divide-slate-200">
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- Suppliers Section -->
        <section id="section-suppliers" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Gestion des fournisseurs</h2>
                    <p class="text-slate-500 mt-1">Gérez vos fournisseurs et contacts</p>
                </div>
                <button onclick="app.openModal('supplier')" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    Nouveau fournisseur
                </button>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="suppliers-grid">
            </div>
        </section>

        <!-- Stores Section -->
<section id="section-stores" class="hidden fade-in">
    <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
            <h2 class="text-2xl font-bold text-slate-900">Gestion des points de vente</h2>
            <p class="text-slate-500 mt-1">Créez et gérez vos boutiques</p>
        </div>
        <button onclick="app.openModal('store')" 
            class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
            <i data-lucide="plus" class="w-5 h-5"></i>
            Nouveau point de vente
        </button>
    </div>

    <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div class="p-4 border-b border-slate-200">
            <h3 class="font-semibold text-slate-900">Liste des points de vente</h3>
        </div>

        <div class="overflow-x-auto">
            <table class="w-full text-left text-sm">
                <thead class="bg-slate-50 border-b border-slate-200">
                    <tr>
                        <th class="px-6 py-3 font-medium text-slate-700">Nom</th>
                        <th class="px-6 py-3 font-medium text-slate-700">Adresse</th>
                        <th class="px-6 py-3 font-medium text-slate-700">Téléphone</th>
                        <th class="px-6 py-3 font-medium text-slate-700 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody id="stores-table-body" class="divide-y divide-slate-200">
                    <!-- Les points de vente seront ajoutés ici par JS -->
                </tbody>
            </table>
        </div>
    </div>
</section>

        <!-- Sellers Section -->
        <section id="section-sellers" class="hidden fade-in">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                    <h2 class="text-2xl font-bold text-slate-900">Gestion des vendeurs</h2>
                    <p class="text-slate-500 mt-1">Gérez les comptes vendeurs</p>
                </div>
                <button onclick="app.openSellerModal()" class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-lg shadow-blue-600/20">
                    <i data-lucide="plus" class="w-5 h-5"></i>
                    Nouveau vendeur
                </button>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 overflow-hidden">
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th class="px-6 py-3 font-medium text-slate-700">Nom</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Nom d'utilisateur</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Point de Vente</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Rôle</th>
                                <th class="px-6 py-3 font-medium text-slate-700">Date de création</th>
                                <th class="px-6 py-3 font-medium text-slate-700 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody id="sellers-table-body" class="divide-y divide-slate-200">
                        </tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- History Section -->
        <section id="section-history" class="hidden fade-in">
            <div class="mb-6">
                <h2 class="text-2xl font-bold text-slate-900">Historique et rapports</h2>
                <p class="text-slate-500 mt-1">Analysez votre activité</p>
            </div>

            <div class="bg-white rounded-xl border border-slate-200 p-6 mb-6">
                <div class="flex flex-col md:flex-row gap-4 mb-6">
                    <div class="flex-1">
                        <label class="block text-sm font-medium text-slate-700 mb-2">Type de rapport</label>
                        <select id="report-type" onchange="app.generateReport()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                            <option value="day">Journalier</option>
                            <option value="week">Hebdomadaire</option>
                            <option value="month">Mensuel</option>
                        </select>
                    </div>
                    <div class="flex-1">
                        <label class="block text-sm font-medium text-slate-700 mb-2">Période</label>
                        <input type="date" id="report-date" onchange="app.generateReport()" class="w-full px-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="flex items-end">
                        <button onclick="app.exportReport()" class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2">
                            <i data-lucide="download" class="w-4 h-4"></i>
                            Exporter
                        </button>
                    </div>
                </div>

                <div id="report-content" class="space-y-6">
                    <!-- Report content will be generated here -->
                </div>
            </div>
        </section>
    </main>

    <!-- Modal Container -->
    <div id="modal-overlay" class="fixed inset-0 bg-black/50 z-50 hidden flex items-center justify-center p-4">
        <div id="modal-content" class="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto custom-scrollbar shadow-2xl">
            <!-- Modal content injected by JS -->
        </div>
    </div>

    <!-- Toast Container -->
    <div id="toast-container" class="fixed bottom-4 right-4 z-50 flex flex-col gap-2"></div>

    <script>
        // Initialize Lucide icons
        lucide.createIcons();
    </script>
    <script src="script.js"></script>
</body>
</html>