

// import { 
//     collection, 
//     addDoc, 
//     updateDoc, 
//     deleteDoc, 
//     doc, 
//     onSnapshot, 
//     query, 
//     orderBy 
// } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// // Make sure this points to your actual firebase config file
// import { db } from './firebase.js';

// let inventoryData = [];
// let allCategories = [];

// document.addEventListener('DOMContentLoaded', () => {
//     initTheme();

//     const dateEl = document.getElementById('currentDate');
//     if(dateEl) dateEl.innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

//     // --- 1. LIVE CATEGORIES LISTENER (FIXED) ---
//     const catQuery = query(collection(db, "categories"), orderBy("name", "asc"));
//     onSnapshot(catQuery, (snapshot) => {
//         allCategories = [];
//         const filterSelect = document.getElementById('categoryFilter');
//         const modalSelect = document.getElementById('itemCategory');
        
//         // Save current selection to restore after refresh
//         const currentFilter = filterSelect ? filterSelect.value : 'all';

//         // Reset Dropdowns
//         if(filterSelect) filterSelect.innerHTML = '<option value="all">All Categories</option>';
//         if(modalSelect) modalSelect.innerHTML = '<option value="" disabled selected>Select Category</option>';

//         snapshot.forEach(doc => {
//             const data = doc.data();
            
//             // *** CRITICAL FIX HERE ***
//             // We save the REAL document ID (1ZaIwX...) as 'firestoreId'
//             // to avoid it being overwritten by the 'id' field ("seafoods") inside your data.
//             allCategories.push({ 
//                 firestoreId: doc.id, 
//                 ...data 
//             });
            
//             // Populate dropdowns (using data.id is fine here for value if that's what you store in products)
//             if(filterSelect) filterSelect.innerHTML += `<option value="${doc.id}">${data.name}</option>`;
//             if(modalSelect) modalSelect.innerHTML += `<option value="${doc.id}">${data.name}</option>`;
//         });

//         // Restore selection
//         if(filterSelect) filterSelect.value = currentFilter;
        
//         // If Category Manager is open, refresh the list in real-time
//         const managerModal = document.getElementById('categoryManagerModal');
//         if(managerModal && managerModal.style.display === 'flex') {
//             renderCategoryManager();
//         }
//     });

//     // --- 2. LIVE INVENTORY LISTENER ---
//     const prodQuery = query(collection(db, "products"), orderBy("name", "asc"));
//     onSnapshot(prodQuery, (snapshot) => {
//         inventoryData = [];
//         snapshot.forEach(doc => {
//             inventoryData.push({ id: doc.id, ...doc.data() });
//         });
//         updateDashboard(inventoryData);
//         renderTable(inventoryData);
//     }, (error) => {
//         console.error("Inventory Error:", error);
//         showToast("Error loading inventory", "error");
//     });

//     // --- 3. EVENT LISTENERS ---
//     document.getElementById('searchInput')?.addEventListener('keyup', filterInventory);
//     document.getElementById('categoryFilter')?.addEventListener('change', filterInventory);
//     document.getElementById('stockFilter')?.addEventListener('change', filterInventory);
// });

// // --- THEME ---
// function initTheme() {
//     const savedTheme = localStorage.getItem('theme');
//     if (savedTheme === 'dark') {
//         document.body.classList.add('dark-mode');
//     }
// }

// // --- CORE FUNCTIONS ---
// function updateDashboard(data) {
//     const totalItems = data.length;
//     const lowStock = data.filter(i => (i.quantity || 0) <= 10).length;
//     const totalValue = data.reduce((acc, i) => acc + ((i.quantity || 0) * (i.cost || 0)), 0);

//     document.getElementById('totalItemsCount').innerText = totalItems;
//     document.getElementById('lowStockCount').innerText = lowStock;
//     document.getElementById('totalInventoryValue').innerText = '₱' + totalValue.toLocaleString(undefined, {minimumFractionDigits: 2});
// }

// function renderTable(data) {
//     const tbody = document.getElementById('inventoryTableBody');
//     if(!tbody) return;
//     tbody.innerHTML = '';

//     if (data.length === 0) {
//         tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding: 30px; color:var(--text-grey);">No items found</td></tr>';
//         return;
//     }

//     data.forEach(item => {
//         // Find category name by matching IDs
//         const catObj = allCategories.find(c => c.firestoreId === item.category || c.id === item.category);
//         const catName = catObj ? catObj.name : 'General';
        
//         const stock = item.quantity || 0;
        
//         let statusBadge = '';
//         if (stock === 0) statusBadge = '<span class="status-badge out">Out of Stock</span>';
//         else if (stock <= 10) statusBadge = '<span class="status-badge low">Low Stock</span>';
//         else statusBadge = '<span class="status-badge good">Good</span>';

//         const row = `
//             <tr>
//                 <td style="font-weight:600;">${item.name}</td>
//                 <td>${catName}</td>
//                 <td style="font-weight:700; color: ${stock <= 10 ? '#f44336' : 'var(--navy)'}">${stock}</td>
//                 <td>${item.unit || 'pcs'}</td>
//                 <td>₱${parseFloat(item.cost || 0).toLocaleString()}</td>
//                 <td>${item.supplier || '--'}</td>
//                 <td>${statusBadge}</td>
//                 <td>
//                     <div class="actions">
//                         <button class="btn-icon edit" onclick="window.editItem('${item.id}')"><i class="fas fa-edit"></i></button>
//                         <button class="btn-icon delete" onclick="window.deleteItem('${item.id}')"><i class="fas fa-trash"></i></button>
//                     </div>
//                 </td>
//             </tr>
//         `;
//         tbody.innerHTML += row;
//     });
// }

// function filterInventory() {
//     const search = document.getElementById('searchInput').value.toLowerCase();
//     const category = document.getElementById('categoryFilter').value;
//     const stockStatus = document.getElementById('stockFilter').value;

//     const filtered = inventoryData.filter(item => {
//         const matchSearch = item.name.toLowerCase().includes(search);
//         const matchCategory = category === 'all' || item.category === category;
        
//         let matchStock = true;
//         const stock = item.quantity || 0;
//         if (stockStatus === 'low') matchStock = stock > 0 && stock <= 10;
//         if (stockStatus === 'out') matchStock = stock === 0;
//         if (stockStatus === 'good') matchStock = stock > 10;

//         return matchSearch && matchCategory && matchStock;
//     });

//     renderTable(filtered);
// }

// // --- CATEGORY MANAGER LOGIC (FIXED) ---

// // 1. Open Manager
// window.openCategoryManager = function() {
//     renderCategoryManager();
//     document.getElementById('categoryManagerModal').style.display = 'flex';
// };

// // 2. Render List
// function renderCategoryManager() {
//     const container = document.getElementById('categoryListContainer');
//     if (!container) return;
    
//     container.innerHTML = '';

//     if (allCategories.length === 0) {
//         container.innerHTML = '<p class="text-center" style="color:var(--text-grey);">No categories found.</p>';
//         return;
//     }

//     allCategories.forEach(cat => {
//         const div = document.createElement('div');
//         div.className = 'category-item';
//         // *** FIX: Use 'cat.firestoreId' (the real Key) instead of 'cat.id' ("seafoods") ***
//         div.innerHTML = `
//             <span>${cat.name}</span>
//             <button class="btn-sm-delete" onclick="window.deleteCategory('${cat.firestoreId}')">
//                 <i class="fas fa-trash"></i>
//             </button>
//         `;
//         container.appendChild(div);
//     });
// }

// // 3. Trigger Delete (Swaps Modals)
// window.deleteCategory = function(id) {
//     console.log("Selected Category ID to delete:", id); 
//     document.getElementById('deleteCatId').value = id;
//     document.getElementById('categoryManagerModal').style.display = 'none';
//     document.getElementById('deleteCategoryModal').style.display = 'flex';
// };

// // 4. Confirm Delete (The Fix)
// window.confirmDeleteCategory = async function() {
//     const id = document.getElementById('deleteCatId').value;
    
//     // Safety check for empty ID
//     if(!id) {
//         showToast("Error: No Category ID found", "error");
//         return;
//     }

//     try {
//         console.log("Deleting document from 'categories' collection, ID:", id);
        
//         // 1. Send delete command to Firebase using the REAL ID
//         await deleteDoc(doc(db, "categories", id));
        
//         // 2. OPTIMISTIC UPDATE
//         // Remove from local array immediately so UI updates fast
//         allCategories = allCategories.filter(cat => cat.firestoreId !== id);
        
//         showToast("Category deleted successfully");
        
//         // 3. Hide delete modal
//         document.getElementById('deleteCategoryModal').style.display = 'none';
        
//         // 4. Re-open manager modal with the Updated Array
//         window.openCategoryManager();
        
//     } catch (e) {
//         console.error("Delete Error:", e);
//         showToast("Error deleting: " + e.message, "error");
//     }
// };

// // --- ITEM MODAL ACTIONS ---

// window.openAddModal = function() {
//     document.getElementById('modalTitle').innerText = 'Add New Item';
//     document.getElementById('inventoryForm').reset();
//     document.getElementById('itemId').value = "";
//     document.getElementById('itemModal').style.display = 'flex';
// };

// window.editItem = function(id) {
//     const item = inventoryData.find(i => i.id === id);
//     if (!item) return;

//     document.getElementById('modalTitle').innerText = 'Edit Item';
//     document.getElementById('itemId').value = item.id;
//     document.getElementById('itemName').value = item.name;
//     document.getElementById('itemCategory').value = item.category;
//     document.getElementById('itemStock').value = item.quantity;
//     document.getElementById('itemUnit').value = item.unit || 'pcs';
//     document.getElementById('itemCost').value = item.cost || '';
//     document.getElementById('itemSupplier').value = item.supplier || '';

//     document.getElementById('itemModal').style.display = 'flex';
// };

// window.saveItem = async function() {
//     const id = document.getElementById('itemId').value;
//     const name = document.getElementById('itemName').value;
//     const category = document.getElementById('itemCategory').value;
//     const stock = parseInt(document.getElementById('itemStock').value);
//     const unit = document.getElementById('itemUnit').value;
//     const cost = parseFloat(document.getElementById('itemCost').value);
//     const supplier = document.getElementById('itemSupplier').value;

//     if (!name || !category || isNaN(stock)) {
//         showToast("Please fill in required fields", "error");
//         return;
//     }

//     const itemData = {
//         name, category, quantity: stock, unit, cost: cost || 0, supplier,
//         active: true, 
//         updatedAt: new Date()
//     };

//     try {
//         if (id) {
//             await updateDoc(doc(db, "products", id), itemData);
//             showToast("Inventory updated successfully");
//         } else {
//             itemData.createdAt = new Date();
//             itemData.price = 0; 
//             await addDoc(collection(db, "products"), itemData);
//             showToast("New item added to inventory");
//         }
//         window.closeModal();
//     } catch (e) {
//         showToast("Error saving item: " + e.message, "error");
//     }
// };

// window.deleteItem = function(id) {
//     document.getElementById('deleteItemId').value = id;
//     document.getElementById('deleteModal').style.display = 'flex';
// };

// window.confirmDelete = async function() {
//     const id = document.getElementById('deleteItemId').value;
//     if(!id) return;

//     try {
//         await deleteDoc(doc(db, "products", id));
//         showToast("Item deleted from inventory");
//         window.closeModal();
//     } catch (e) {
//         showToast("Error deleting: " + e.message, "error");
//     }
// };

// window.closeModal = function() {
//     document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
// };

// window.printInventory = function() {
//     window.print();
// };

// window.onclick = function(event) {
//     if (event.target.classList.contains('modal')) {
//         window.closeModal();
//     }
// };

// function showToast(message, type = 'success') {
//     const container = document.getElementById('toast-container');
//     const toast = document.createElement('div');
//     toast.className = `toast ${type}`;
//     const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
//     toast.innerHTML = `<i class="fas ${icon} toast-icon"></i><span class="toast-msg">${message}</span>`;
//     container.appendChild(toast);
//     setTimeout(() => {
//         toast.style.opacity = '0';
//         toast.style.transform = 'translateX(100%)';
//         setTimeout(() => toast.remove(), 300);
//     }, 3000);
// }


















// import { 
//     db, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, getDocs
// } from './firebase.js';

// let inventoryData = [];
// let allCategories = [];

// document.addEventListener('DOMContentLoaded', () => {
//     // 1. Date
//     const dateEl = document.getElementById('currentDate');
//     if(dateEl) dateEl.innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

//     // 2. Load Categories for Dropdown
//     loadCategories();

//     // 3. Load Inventory
//     loadInventory();

//     // 4. Form Submit
//     const form = document.getElementById('inventoryForm');
//     if(form) form.addEventListener('submit', handleFormSubmit);

//     // 5. Search Filter
//     document.getElementById('searchInput')?.addEventListener('keyup', filterInventory);
//     document.getElementById('categoryFilter')?.addEventListener('change', filterInventory);
// });

// async function loadCategories() {
//     try {
//         const q = query(collection(db, "categories"), orderBy("name", "asc"));
//         const snapshot = await getDocs(q);
//         const filterSelect = document.getElementById('categoryFilter');
//         const modalSelect = document.getElementById('itemCategory');
        
//         // Reset options but keep defaults
//         if(filterSelect) filterSelect.innerHTML = '<option value="all">All Categories</option>';
//         if(modalSelect) modalSelect.innerHTML = '<option value="" disabled selected>Select Category</option>';

//         snapshot.forEach(doc => {
//             const data = doc.data();
//             if(filterSelect) filterSelect.innerHTML += `<option value="${data.name}">${data.name}</option>`;
//             if(modalSelect) modalSelect.innerHTML += `<option value="${data.name}">${data.name}</option>`;
//         });
//     } catch (e) {
//         console.error("Error loading categories:", e);
//     }
// }

// function loadInventory() {
//     const q = query(collection(db, "products"));
//     onSnapshot(q, (snapshot) => {
//         inventoryData = [];
//         snapshot.forEach(docSnap => {
//             inventoryData.push({ id: docSnap.id, ...docSnap.data() });
//         });
//         renderInventory(inventoryData);
//         updateStats(inventoryData);
//     });
// }

// function renderInventory(data) {
//     const tbody = document.getElementById('inventoryTableBody');
//     if(!tbody) return;
//     tbody.innerHTML = '';

//     if (data.length === 0) {
//         tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;">No items found.</td></tr>';
//         return;
//     }

//     data.forEach(item => {
//         const stock = parseFloat(item.stock || 0);
//         const low = parseFloat(item.lowStockAlert || 5);
//         let status = stock > low ? 'OK' : 'Low Stock';
//         let statusClass = stock > low ? 'status-ok' : 'status-low';
        
//         if (stock === 0) { status = 'Out of Stock'; statusClass = 'status-low'; }

//         const row = `
//             <tr>
//                 <td><strong>${item.name}</strong></td>
//                 <td>${item.category || '-'}</td>
//                 <td>${stock} ${item.unit || ''}</td>
//                 <td>${item.unit || ''}</td>
//                 <td>₱${parseFloat(item.cost || 0).toFixed(2)}</td>
//                 <td><span class="status-badge ${statusClass}">${status}</span></td>
//                 <td>${item.lastUpdated ? new Date(item.lastUpdated.toDate()).toLocaleDateString() : '-'}</td>
//                 <td>
//                     <div class="actions">
//                         <button class="btn-icon" onclick="window.openEditModal('${item.id}')"><i class="fas fa-edit"></i></button>
//                         <button class="btn-icon" style="color:#f44336;" onclick="window.deleteItem('${item.id}')"><i class="fas fa-trash"></i></button>
//                     </div>
//                 </td>
//             </tr>
//         `;
//         tbody.innerHTML += row;
//     });
// }

// function updateStats(data) {
//     const totalItems = data.length;
//     let lowStock = 0;
//     let inStock = 0;
//     let totalValue = 0;

//     data.forEach(item => {
//         const stock = parseFloat(item.stock || 0);
//         const cost = parseFloat(item.cost || 0);
//         const low = parseFloat(item.lowStockAlert || 5);

//         if(stock <= low) lowStock++;
//         else inStock++;

//         totalValue += (stock * cost);
//     });

//     if(document.getElementById('totalItems')) document.getElementById('totalItems').innerText = totalItems;
//     if(document.getElementById('lowStockCount')) document.getElementById('lowStockCount').innerText = lowStock;
//     if(document.getElementById('inStockCount')) document.getElementById('inStockCount').innerText = inStock;
//     if(document.getElementById('totalValue')) document.getElementById('totalValue').innerText = '₱' + totalValue.toLocaleString(undefined, {minimumFractionDigits: 2});
// }

// // --- WINDOW FUNCTIONS ---

// window.openAddModal = function() {
//     document.getElementById('inventoryForm').reset();
//     document.getElementById('editItemId').value = "";
//     document.getElementById('modalTitle').innerText = "Add New Item";
//     document.getElementById('inventoryModal').style.display = 'flex';
// };

// window.openEditModal = function(id) {
//     const item = inventoryData.find(i => i.id === id);
//     if (!item) return;

//     document.getElementById('editItemId').value = item.id;
//     document.getElementById('itemName').value = item.name;
//     document.getElementById('itemCategory').value = item.category || '';
//     document.getElementById('itemUnit').value = item.unit || '';
//     document.getElementById('itemStock').value = item.stock || 0;
//     document.getElementById('itemLowStock').value = item.lowStockAlert || 5;
//     document.getElementById('itemCost').value = item.cost || 0;

//     document.getElementById('modalTitle').innerText = "Edit Item";
//     document.getElementById('inventoryModal').style.display = 'flex';
// };

// window.closeModal = function() {
//     document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
// };

// // NEW: Logout Modal Function
// window.openLogoutModal = function() {
//     const modal = document.getElementById('logoutModal');
//     if(modal) modal.style.display = 'flex';
// };

// async function handleFormSubmit(e) {
//     e.preventDefault();
//     const btn = document.getElementById('saveBtn');
//     btn.innerText = "Saving...";
//     btn.disabled = true;

//     const id = document.getElementById('editItemId').value;
//     const data = {
//         name: document.getElementById('itemName').value,
//         category: document.getElementById('itemCategory').value,
//         unit: document.getElementById('itemUnit').value,
//         stock: parseFloat(document.getElementById('itemStock').value),
//         lowStockAlert: parseFloat(document.getElementById('itemLowStock').value),
//         cost: parseFloat(document.getElementById('itemCost').value),
//         lastUpdated: new Date()
//     };

//     try {
//         if (id) {
//             await updateDoc(doc(db, "products", id), data);
//             showToast("Item updated successfully");
//         } else {
//             await addDoc(collection(db, "products"), data);
//             showToast("New item added to inventory");
//         }
//         window.closeModal();
//     } catch (e) {
//         showToast(e.message, "error");
//     } finally {
//         btn.innerText = "Save Item";
//         btn.disabled = false;
//     }
// }

// window.deleteItem = function(id) {
//     document.getElementById('deleteItemId').value = id;
//     document.getElementById('deleteModal').style.display = 'flex';
// };

// window.confirmDelete = async function() {
//     const id = document.getElementById('deleteItemId').value;
//     if(!id) return;

//     try {
//         await deleteDoc(doc(db, "products", id));
//         showToast("Item deleted");
//         window.closeModal();
//     } catch (e) {
//         showToast("Error deleting: " + e.message, "error");
//     }
// };

// function filterInventory() {
//     const term = document.getElementById('searchInput').value.toLowerCase();
//     const cat = document.getElementById('categoryFilter').value;

//     const filtered = inventoryData.filter(item => {
//         const matchesTerm = item.name.toLowerCase().includes(term);
//         const matchesCat = cat === 'all' || item.category === cat;
//         return matchesTerm && matchesCat;
//     });
//     renderInventory(filtered);
// }

// window.printInventory = function() {
//     window.print();
// };

// function showToast(message, type = 'success') {
//     const container = document.getElementById('toast-container');
//     const toast = document.createElement('div');
//     toast.className = `toast ${type}`;
//     toast.innerHTML = `<i class="fas ${type==='success'?'fa-check-circle':'fa-exclamation-circle'}"></i> <span>${message}</span>`;
//     container.appendChild(toast);
//     setTimeout(() => {
//         toast.style.opacity = '0';
//         setTimeout(() => toast.remove(), 300);
//     }, 3000);
// }












//NEW WORKING CODE 


// import { 
//     collection, 
//     addDoc, 
//     setDoc, 
//     updateDoc, 
//     deleteDoc, 
//     doc, 
//     onSnapshot, 
//     query, 
//     orderBy 
// } from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

// import { db } from './firebase.js';

// let inventoryData = [];
// const COLLECTION_NAME = "inventory";

// // --- INITIALIZATION ---
// document.addEventListener('DOMContentLoaded', () => {
//     // 1. Set Date
//     const dateEl = document.getElementById('currentDate');
//     if(dateEl) {
//         dateEl.innerText = new Date().toLocaleDateString('en-US', { 
//             weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
//         });
//     }

//     // 2. Load Data
//     loadCategories();
//     loadInventory();

//     // 3. Setup Listeners
//     setupFilters();
// });

// // --- LOAD DATA ---
// function loadCategories() {
//     const catQuery = query(collection(db, "categories"), orderBy("name", "asc"));
//     onSnapshot(catQuery, (snapshot) => {
//         const filterSelect = document.getElementById('categoryFilter');
//         const modalSelect = document.getElementById('itemCategory');
        
//         // Keep current selection
//         const currentFilter = filterSelect ? filterSelect.value : 'all';

//         // Clear & Default
//         if(filterSelect) filterSelect.innerHTML = '<option value="all">All Categories</option>';
//         if(modalSelect) modalSelect.innerHTML = '<option value="" disabled selected>Select Category</option>';

//         snapshot.forEach(doc => {
//             const cat = doc.data();
//             // Dropdown options
//             if(filterSelect) filterSelect.innerHTML += `<option value="${cat.name}">${cat.name}</option>`;
//             if(modalSelect) modalSelect.innerHTML += `<option value="${cat.id}">${cat.name}</option>`;
//         });

//         if(filterSelect) filterSelect.value = currentFilter;
//     });
// }

// function loadInventory() {
//     // Order by 'updatedAt' descending so newest edits appear first
//     const q = query(collection(db, COLLECTION_NAME), orderBy("updatedAt", "desc"));
    
//     onSnapshot(q, (snapshot) => {
//         inventoryData = [];
//         snapshot.forEach((doc) => {
//             inventoryData.push({ id: doc.id, ...doc.data() });
//         });
//         renderTable(inventoryData);
//     }, (error) => {
//         console.error("Error loading inventory:", error);
//         showToast("Error loading data", "error");
//     });
// }

// // --- RENDER ---
// function renderTable(data) {
//     const tbody = document.getElementById('inventoryTableBody');
//     if(!tbody) return;
//     tbody.innerHTML = '';

//     if (data.length === 0) {
//         tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No items found.</td></tr>';
//         return;
//     }

//     data.forEach(item => {
//         const stock = Number(item.currentStock) || 0;
//         const minStock = Number(item.minimumStock) || 0;
//         const cost = Number(item.unitCost) || 0;

//         // Status Logic
//         let statusBadge = '';
//         if (stock === 0) {
//             statusBadge = '<span class="status-badge status-out" style="background:#ffebee; color:#c62828; padding:4px 8px; border-radius:4px;">Out of Stock</span>';
//         } else if (stock <= minStock) {
//             statusBadge = '<span class="status-badge status-low" style="background:#fff3e0; color:#ef6c00; padding:4px 8px; border-radius:4px;">Low Stock</span>';
//         } else {
//             statusBadge = '<span class="status-badge status-in" style="background:#e8f5e9; color:#2e7d32; padding:4px 8px; border-radius:4px;">In Stock</span>';
//         }

//         // Date Format
//         let lastRestock = '-';
//         if (item.lastRestocked && item.lastRestocked.seconds) {
//             lastRestock = new Date(item.lastRestocked.seconds * 1000).toLocaleDateString();
//         }

//         const tr = document.createElement('tr');
//         tr.innerHTML = `
//             <td><strong>${item.name}</strong><br><small style="color:#888;">${item.description || ''}</small></td>
//             <td>${item.categoryName || 'Uncategorized'}</td>
//             <td>${stock} ${item.unit || ''}</td>
//             <td>₱${cost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
//             <td>${statusBadge}</td>
//             <td>${lastRestock}</td>
//             <td>
//                 <button class="action-btn" onclick="window.editItem('${item.id}')" style="color:#2196F3; border:none; background:none; cursor:pointer; margin-right:10px;"><i class="fas fa-edit"></i></button>
//                 <button class="action-btn" onclick="window.askDelete('${item.id}')" style="color:#F44336; border:none; background:none; cursor:pointer;"><i class="fas fa-trash"></i></button>
//             </td>
//         `;
//         tbody.appendChild(tr);
//     });
// }

// // --- SAVE (Create/Update) ---
// async function saveItem(e) {
//     e.preventDefault();
    
//     // Inputs
//     const idInput = document.getElementById('itemId');
//     const nameInput = document.getElementById('itemName');
//     const catSelect = document.getElementById('itemCategory');
//     const stockInput = document.getElementById('itemStock');
//     const minStockInput = document.getElementById('itemMinStock');
//     const priceInput = document.getElementById('itemPrice'); // Maps to unitCost
//     const unitInput = document.getElementById('itemUnit');
//     const descInput = document.getElementById('itemDesc');
    
//     // Logic
//     let categoryName = "Uncategorized";
//     if (catSelect.selectedIndex > -1) {
//         categoryName = catSelect.options[catSelect.selectedIndex].text;
//     }

//     const currentStock = Number(stockInput.value);

//     // Data Object (Matches your Schema)
//     const itemData = {
//         name: nameInput.value,
//         categoryId: catSelect.value,
//         categoryName: categoryName,
//         currentStock: currentStock,
//         minimumStock: Number(minStockInput.value),
//         unitCost: Number(priceInput.value),
//         unit: unitInput.value,
//         description: descInput.value,
//         status: currentStock > 0 ? "In Stock" : "Out of Stock",
//         isActive: true,
//         updatedAt: new Date(),
//         reorderQuantity: 2 // Default
//     };

//     const docId = idInput.value;

//     try {
//         if (docId) {
//             // Update
//             await updateDoc(doc(db, COLLECTION_NAME, docId), itemData);
//             showToast("Item updated successfully");
//         } else {
//             // Create New with Custom ID
//             const newId = "inv_" + Date.now();
            
//             itemData.id = newId;
//             itemData.createdAt = new Date();
//             itemData.lastRestocked = currentStock > 0 ? new Date() : null;
//             itemData.nextRestockDate = null;
//             itemData.color = "#2196F3"; // Default color

//             await setDoc(doc(db, COLLECTION_NAME, newId), itemData);
//             showToast("Item added successfully");
//         }
//         closeModal();
//     } catch (error) {
//         console.error("Save Error:", error);
//         showToast("Error: " + error.message, "error");
//     }
// }

// // --- ACTIONS ---
// function openModal() {
//     const form = document.getElementById('itemForm');
//     if(form) form.reset();
//     document.getElementById('itemId').value = '';
//     document.getElementById('modalTitle').innerText = 'Add New Item';
//     document.getElementById('itemModal').style.display = 'flex';
// }

// function editItem(id) {
//     const item = inventoryData.find(i => i.id === id);
//     if (!item) return;

//     document.getElementById('itemId').value = item.id;
//     document.getElementById('itemName').value = item.name;
//     document.getElementById('itemStock').value = item.currentStock;
//     document.getElementById('itemMinStock').value = item.minimumStock;
//     document.getElementById('itemPrice').value = item.unitCost;
//     document.getElementById('itemUnit').value = item.unit;
//     document.getElementById('itemDesc').value = item.description;
    
//     const catSelect = document.getElementById('itemCategory');
//     if(item.categoryId) catSelect.value = item.categoryId;

//     document.getElementById('modalTitle').innerText = 'Edit Item';
//     document.getElementById('itemModal').style.display = 'flex';
// }

// function askDelete(id) {
//     document.getElementById('deleteItemId').value = id;
//     document.getElementById('deleteModal').style.display = 'flex';
// }

// async function confirmDelete() {
//     const id = document.getElementById('deleteItemId').value;
//     if(!id) return;
//     try {
//         await deleteDoc(doc(db, COLLECTION_NAME, id));
//         showToast("Item Deleted");
//         closeModal();
//     } catch(e) {
//         showToast("Error: " + e.message, "error");
//     }
// }

// function closeModal() {
//     document.getElementById('itemModal').style.display = 'none';
//     document.getElementById('deleteModal').style.display = 'none';
// }

// function showToast(message, type = 'success') {
//     const container = document.getElementById('toast-container');
//     if(!container) return;
    
//     const toast = document.createElement('div');
//     toast.className = `toast ${type}`; // Ensure your CSS has .toast.success and .toast.error
//     // Fallback styles
//     toast.style.background = type === 'error' ? '#ffebee' : '#e8f5e9';
//     toast.style.color = type === 'error' ? '#c62828' : '#2e7d32';
//     toast.style.padding = '12px 20px';
//     toast.style.margin = '10px';
//     toast.style.borderRadius = '5px';
    
//     toast.innerHTML = `<span>${message}</span>`;
//     container.appendChild(toast);
//     setTimeout(() => toast.remove(), 3000);
// }

// function setupFilters() {
//     // Search
//     const search = document.getElementById('searchInput');
//     if(search) {
//         search.addEventListener('input', (e) => {
//             const term = e.target.value.toLowerCase();
//             const filtered = inventoryData.filter(item => 
//                 item.name.toLowerCase().includes(term) || 
//                 (item.categoryName && item.categoryName.toLowerCase().includes(term))
//             );
//             renderTable(filtered);
//         });
//     }

//     // Category
//     const cat = document.getElementById('categoryFilter');
//     if(cat) {
//         cat.addEventListener('change', (e) => {
//             const val = e.target.value;
//             if(val === 'all') renderTable(inventoryData);
//             else renderTable(inventoryData.filter(i => i.categoryName === val));
//         });
//     }
// }

// // Global Exports
// window.openModal = openModal;
// window.closeModal = closeModal;
// window.saveItem = saveItem;
// window.editItem = editItem;
// window.askDelete = askDelete;
// window.confirmDelete = confirmDelete;






import { 
    collection, 
    addDoc, 
    setDoc, 
    updateDoc, 
    deleteDoc, 
    doc, 
    onSnapshot, 
    query, 
    where, 
    orderBy 
} from "https://www.gstatic.com/firebasejs/10.7.0/firebase-firestore.js";

import { db } from './firebase.js';

// --- CONFIGURATION ---
const COLLECTION_NAME = "inventory";
const CATEGORY_COLLECTION = "categories";
const LOGS_COLLECTION = "inventory_logs";
let inventoryData = [];
let categoryData = []; 

// Variables for Custom Modals
let currentEditCatId = null;
let currentDeleteCatId = null;

// --- INITIALIZATION ---
document.addEventListener('DOMContentLoaded', () => {
    console.log("Inventory System Started...");

    // 1. Inject Custom Modals (Edit/Delete UI)
    injectCategoryModals();

    // 2. Set Date
    const dateEl = document.getElementById('currentDate');
    if(dateEl) {
        dateEl.innerText = new Date().toLocaleDateString('en-US', { 
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' 
        });
    }

    // 3. Load Data
    loadCategories();
    loadInventory();
    
    // 4. Setup Listeners
    setupEventListeners();
});

// ============================================================
// 1. DATA LOADING & DISPLAY
// ============================================================

function loadInventory() {
    const q = query(collection(db, COLLECTION_NAME));
    
    onSnapshot(q, (snapshot) => {
        inventoryData = [];
        snapshot.forEach((doc) => {
            inventoryData.push({ id: doc.id, ...doc.data() });
        });
        updateDashboardStats(inventoryData);
        filterAndRender(); 
    }, (error) => {
        console.error("Error loading inventory:", error);
    });
}

function loadCategories() {
    const q = query(collection(db, CATEGORY_COLLECTION), orderBy("name"));
    
    onSnapshot(q, (snapshot) => {
        categoryData = [];
        const filterSelect = document.getElementById('categoryFilter');
        const modalSelect = document.getElementById('itemCategory');
        const managerList = document.getElementById('categoryListBody');
        
        let optionsHTML = '<option value="all">All Categories</option>';
        let modalHTML = '<option value="" disabled selected>Select Category</option>';
        let listHTML = '';

        if (snapshot.empty && managerList) {
            managerList.innerHTML = '<tr><td style="text-align:center; padding:15px; color:#888;">No categories yet.</td></tr>';
        }

        snapshot.forEach(doc => {
            const cat = { id: doc.id, ...doc.data() };
            categoryData.push(cat);

            // Populate Dropdowns
            optionsHTML += `<option value="${cat.name}">${cat.name}</option>`;
            modalHTML += `<option value="${cat.id}">${cat.name}</option>`;

            // Populate Manager List 
            const safeName = cat.name.replace(/'/g, "\\'"); 
            
            // Buttons aligned to the right, slightly closer to text
            listHTML += `
                <tr style="border-bottom: 1px solid #f0f0f0;">
                    <td style="padding: 12px 10px;">
                        <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                            
                            <span style="font-weight: 500; font-size: 15px; color: #333; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 15px;">${cat.name}</span>
                            
                            <div style="display: flex; gap: 8px; flex-shrink: 0; margin-right: 45px;"> 
                                <button onclick="openEditCatModal('${cat.id}', '${safeName}')" 
                                        title="Edit Name"
                                        style="color: #3498db; border: none; background: #eaf6ff; width:32px; height:32px; border-radius:6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;">
                                    <i class="fas fa-pencil-alt" style="font-size: 14px;"></i>
                                </button>

                                <button onclick="openDeleteCatModal('${cat.id}')" 
                                        title="Delete Category"
                                        style="color: #e74a3b; border: none; background: #fee2e2; width:32px; height:32px; border-radius:6px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: all 0.2s;">
                                    <i class="fas fa-trash" style="font-size: 14px;"></i>
                                </button>
                            </div>

                        </div>
                    </td>
                </tr>
            `;
        });

        if(filterSelect) filterSelect.innerHTML = optionsHTML;
        if(modalSelect) modalSelect.innerHTML = modalHTML;
        if(managerList && !snapshot.empty) managerList.innerHTML = listHTML; 
    });
}

function updateDashboardStats(data) {
    const totalItems = data.length;
    const lowStockCount = data.filter(item => (Number(item.currentStock)||0) <= (Number(item.minimumStock)||0)).length;
    const totalValue = data.reduce((sum, item) => sum + ((Number(item.currentStock)||0) * (Number(item.unitCost)||0)), 0);

    const elTotal = document.getElementById('stat-total-items');
    const elLow = document.getElementById('stat-low-stock');
    const elValue = document.getElementById('stat-total-value');

    if(elTotal) elTotal.innerText = totalItems;
    if(elLow) elLow.innerText = lowStockCount;
    if(elValue) elValue.innerText = '₱' + totalValue.toLocaleString(undefined, {minimumFractionDigits: 2});
}

// ============================================================
// 2. CSV EXPORT (NEW)
// ============================================================

function exportToCSV() {
    if (inventoryData.length === 0) {
        showToast("No data to export", "error");
        return;
    }

    // Define Headers
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Name,Category,Current Stock,Unit,Cost (PHP),Total Value,Status,Last Restocked,Description\n";

    // Loop through data rows
    inventoryData.forEach(item => {
        const stock = Number(item.currentStock) || 0;
        const cost = Number(item.unitCost) || 0;
        const totalVal = stock * cost;
        const lastRestock = item.lastRestocked ? new Date(item.lastRestocked.seconds * 1000).toLocaleDateString() : '-';

        // Escape commas in text fields to prevent CSV breaking
        const name = (item.name || "").replace(/,/g, " ");
        const cat = (item.categoryName || "Uncategorized").replace(/,/g, " ");
        const desc = (item.description || "").replace(/,/g, " ");

        const row = [
            name,
            cat,
            stock,
            item.unit || "",
            cost.toFixed(2),
            totalVal.toFixed(2),
            item.status || "Unknown",
            lastRestock,
            desc
        ].join(",");

        csvContent += row + "\n";
    });

    // Create Download Link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Inventory_Report_" + new Date().toISOString().split('T')[0] + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("Export Downloaded!");
}

// ============================================================
// 3. UI HELPERS & INJECTION
// ============================================================

function injectCategoryModals() {
    const modalHTML = `
    <style>
        .custom-ui-overlay {
            position: fixed; top: 0; left: 0; width: 100%; height: 100%;
            background: rgba(0,0,0,0.5); z-index: 9999; display: none;
            justify-content: center; align-items: center;
        }
        .custom-ui-box {
            background: white; width: 90%; max-width: 400px; padding: 25px;
            border-radius: 12px; box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            text-align: center; font-family: sans-serif;
        }
        .custom-ui-title { margin-top: 0; font-size: 18px; color: #333; margin-bottom: 15px;}
        .custom-ui-input { width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 6px; margin-bottom: 20px; box-sizing: border-box; }
        .custom-ui-btns { display: flex; justify-content: center; gap: 10px; }
        .btn-ui { padding: 10px 20px; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
        .btn-ui-save { background: #27ae60; color: white; }
        .btn-ui-del { background: #c0392b; color: white; }
        .btn-ui-cancel { background: #ecf0f1; color: #7f8c8d; }
    </style>

    <div id="ui-edit-cat-modal" class="custom-ui-overlay">
        <div class="custom-ui-box">
            <h3 class="custom-ui-title">Edit Category Name</h3>
            <input type="text" id="ui-edit-cat-input" class="custom-ui-input" placeholder="Enter new name...">
            <div class="custom-ui-btns">
                <button onclick="closeCustomUI()" class="btn-ui btn-ui-cancel">Cancel</button>
                <button onclick="confirmEditCategory()" class="btn-ui btn-ui-save">Save Changes</button>
            </div>
        </div>
    </div>

    <div id="ui-delete-cat-modal" class="custom-ui-overlay">
        <div class="custom-ui-box">
            <div style="color: #e74a3b; font-size: 40px; margin-bottom: 10px;"><i class="fas fa-exclamation-circle"></i></div>
            <h3 class="custom-ui-title">Delete this Category?</h3>
            <p style="color: #666; font-size: 14px; margin-bottom: 20px;">
                Items in this category will become <b>"Uncategorized"</b>. This action cannot be undone.
            </p>
            <div class="custom-ui-btns">
                <button onclick="closeCustomUI()" class="btn-ui btn-ui-cancel">Cancel</button>
                <button onclick="confirmDeleteCategory()" class="btn-ui btn-ui-del">Yes, Delete</button>
            </div>
        </div>
    </div>
    `;
    document.body.insertAdjacentHTML('beforeend', modalHTML);
}

function closeCustomUI() {
    document.getElementById('ui-edit-cat-modal').style.display = 'none';
    document.getElementById('ui-delete-cat-modal').style.display = 'none';
    currentEditCatId = null;
    currentDeleteCatId = null;
}

// ============================================================
// 4. CATEGORY ACTIONS
// ============================================================

window.openEditCatModal = function(id, currentName) {
    currentEditCatId = id;
    const input = document.getElementById('ui-edit-cat-input');
    input.value = currentName;
    document.getElementById('ui-edit-cat-modal').style.display = 'flex';
    input.focus();
}

window.confirmEditCategory = async function() {
    const newName = document.getElementById('ui-edit-cat-input').value.trim();
    if (!newName) { showToast("Name cannot be empty", "error"); return; }
    
    try {
        await updateDoc(doc(db, CATEGORY_COLLECTION, currentEditCatId), { name: newName });
        showToast("Category Updated");
        closeCustomUI();
    } catch (error) {
        console.error("Edit Error", error);
        showToast("Update failed", "error");
    }
}

window.openDeleteCatModal = function(id) {
    currentDeleteCatId = id;
    document.getElementById('ui-delete-cat-modal').style.display = 'flex';
}

window.confirmDeleteCategory = async function() {
    try {
        await deleteDoc(doc(db, CATEGORY_COLLECTION, currentDeleteCatId));
        showToast("Category Deleted");
        closeCustomUI();
    } catch (error) {
        console.error("Delete Error", error);
        showToast("Delete failed", "error");
    }
}

async function addCategory() {
    const input = document.getElementById('newCategoryInput');
    const btn = document.getElementById('btnAddCategory');
    const name = input.value.trim();

    if(!name) { showToast("Enter a category name", "error"); return; }
    setLoading(btn, true);

    try {
        await addDoc(collection(db, CATEGORY_COLLECTION), { name: name, createdAt: new Date() });
        input.value = ''; 
        showToast("Category Added");
    } catch (error) {
        showToast("Failed to add category", "error");
    } finally {
        setLoading(btn, false);
    }
}

// ============================================================
// 5. ITEM MANAGEMENT & TABLE RENDERING
// ============================================================

function setupEventListeners() {
    const searchInput = document.getElementById('searchInput');
    const catFilter = document.getElementById('categoryFilter');
    if(searchInput) searchInput.addEventListener('input', filterAndRender);
    if(catFilter) catFilter.addEventListener('change', filterAndRender);
}

function filterAndRender() {
    const searchInput = document.getElementById('searchInput');
    const catFilter = document.getElementById('categoryFilter');
    const searchTerm = searchInput ? searchInput.value.toLowerCase() : "";
    const selectedCat = catFilter ? catFilter.value : "all";

    const filteredData = inventoryData.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm);
        const matchesCat = selectedCat === "all" || item.categoryName === selectedCat;
        return matchesSearch && matchesCat;
    });
    renderTable(filteredData);
}

function renderTable(data) {
    const tbody = document.getElementById('inventoryTableBody');
    if(!tbody) return;
    tbody.innerHTML = '';

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 20px;">No items found.</td></tr>';
        return;
    }
    
    // Sort recently updated first
    data.sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));

    data.forEach(item => {
        const stock = Number(item.currentStock) || 0;
        const minStock = Number(item.minimumStock) || 0;
        const cost = Number(item.unitCost) || 0;

        let statusBadge = stock === 0 ? '<span class="status-badge out">Out of Stock</span>' 
                        : (stock <= minStock ? '<span class="status-badge low">Low Stock</span>' 
                        : '<span class="status-badge good">In Stock</span>');

        const lastRestock = item.lastRestocked 
            ? new Date(item.lastRestocked.seconds * 1000).toLocaleDateString() : '-';

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>
                <strong>${item.name}</strong>
                <div style="font-size:11px; color:#888;">${item.description || ''}</div>
            </td>
            <td>${item.categoryName || 'Uncategorized'}</td>
            <td>${stock} ${item.unit || ''}</td>
            <td>₱${cost.toLocaleString()}</td>
            <td>${statusBadge}</td>
            <td>${lastRestock}</td>
            <td>
                <div class="actions">
                    <button onclick="window.editItem('${item.id}')" class="btn-icon edit"><i class="fas fa-edit"></i></button>
                    <button onclick="window.viewHistory('${item.id}')" class="btn-icon"><i class="fas fa-history"></i></button>
                    <button onclick="window.askDelete('${item.id}')" class="btn-icon delete"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

// ============================================================
// 6. SAVE / EDIT / DELETE ITEMS
// ============================================================

async function saveItem(e) {
    e.preventDefault();
    const saveBtn = document.getElementById('btnSave') || document.querySelector('#itemForm button[type="submit"]');
    setLoading(saveBtn, true);

    const idInput = document.getElementById('itemId'); 
    const nameInput = document.getElementById('itemName');
    const catSelect = document.getElementById('itemCategory');
    const stockInput = document.getElementById('itemStock');
    const minStockInput = document.getElementById('itemMinStock');
    const priceInput = document.getElementById('itemPrice'); 
    const unitInput = document.getElementById('itemUnit');
    const descInput = document.getElementById('itemDesc');
    
    let categoryName = catSelect.selectedIndex > -1 ? catSelect.options[catSelect.selectedIndex].text : "Uncategorized";
    const newStock = Number(stockInput.value);
    const docId = idInput.value; 

    const itemData = {
        name: nameInput.value,
        categoryId: catSelect.value,
        categoryName: categoryName,
        currentStock: newStock,
        minimumStock: Number(minStockInput.value),
        unitCost: Number(priceInput.value),
        unit: unitInput.value,
        description: descInput.value,
        status: newStock > 0 ? "In Stock" : "Out of Stock",
        isActive: true,
        updatedAt: new Date()
    };

    try {
        if (docId) {
            const oldItem = inventoryData.find(i => i.id === docId);
            const stockDiff = newStock - (oldItem ? Number(oldItem.currentStock) : 0);
            if (stockDiff > 0) itemData.lastRestocked = new Date(); 
            await updateDoc(doc(db, COLLECTION_NAME, docId), itemData);
            if (stockDiff !== 0) await recordLog(docId, itemData.name, stockDiff > 0 ? "Stock In (Edit)" : "Stock Out (Edit)", stockDiff, newStock);
            showToast("Item updated successfully");
        } else {
            const newId = "inv_" + Date.now();
            itemData.id = newId;
            itemData.createdAt = new Date();
            itemData.lastRestocked = newStock > 0 ? new Date() : null;
            await setDoc(doc(db, COLLECTION_NAME, newId), itemData);
            await recordLog(newId, itemData.name, "Item Created", newStock, newStock);
            showToast("Item added successfully");
        }
        closeModal();
    } catch (error) {
        showToast("Error saving: " + error.message, "error");
    } finally {
        setLoading(saveBtn, false);
    }
}

async function recordLog(itemId, itemName, action, change, remaining) {
    try {
        await addDoc(collection(db, LOGS_COLLECTION), {
            itemId, itemName, action, changeAmount: Number(change), 
            remainingStock: Number(remaining), timestamp: new Date(), user: "Admin" 
        });
    } catch (e) { console.error("Log failed", e); }
}

function openModal() {
    document.getElementById('itemForm').reset();
    document.getElementById('itemId').value = ''; 
    document.getElementById('modalTitle').innerText = 'Add New Item';
    document.getElementById('itemModal').style.display = 'flex';
}

function editItem(id) {
    const item = inventoryData.find(i => i.id === id);
    if (!item) return;
    document.getElementById('itemId').value = item.id;
    document.getElementById('itemName').value = item.name;
    document.getElementById('itemStock').value = item.currentStock;
    document.getElementById('itemMinStock').value = item.minimumStock;
    document.getElementById('itemPrice').value = item.unitCost;
    document.getElementById('itemUnit').value = item.unit;
    document.getElementById('itemDesc').value = item.description;
    const catSelect = document.getElementById('itemCategory');
    if(catSelect) catSelect.value = item.categoryId || ""; 
    document.getElementById('modalTitle').innerText = 'Edit Item';
    document.getElementById('itemModal').style.display = 'flex';
}

function closeModal() {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
}

function askDelete(id) {
    document.getElementById('deleteItemId').value = id;
    document.getElementById('deleteModal').style.display = 'flex';
}

async function confirmDelete() {
    const id = document.getElementById('deleteItemId').value;
    if(!id) return;
    const delBtn = document.getElementById('btnConfirmDelete'); 
    setLoading(delBtn, true);
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, id));
        showToast("Item Deleted");
        closeModal();
    } catch(e) { showToast("Delete failed", "error"); }
    finally { setLoading(delBtn, false); }
}

function setLoading(btn, isLoading) {
    if (!btn) return;
    btn.disabled = isLoading;
    isLoading ? btn.classList.add('btn-loading') : btn.classList.remove('btn-loading');
}

function showToast(msg, type='success') {
    const c = document.getElementById('toast-container');
    if(!c) return;
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    t.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle'}"></i><span>${msg}</span>`;
    t.style.borderLeft = type === 'success' ? '5px solid #2e7d32' : '5px solid #c62828';
    c.appendChild(t);
    setTimeout(() => t.remove(), 3000);
}

// ============================================================
// 7. EXPORTS
// ============================================================
window.openModal = openModal;
window.closeModal = closeModal;
window.saveItem = saveItem;
window.editItem = editItem;
window.askDelete = askDelete;
window.confirmDelete = confirmDelete;
window.openCategoryModal = () => document.getElementById('categoryModal').style.display = 'flex';
window.addCategory = addCategory;
window.closeCustomUI = closeCustomUI;

// Added Export Function
window.exportToCSV = exportToCSV;
window.exportCSV = exportToCSV; // Safety alias in case your HTML calls exportCSV()