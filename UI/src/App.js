import React, { useState, useEffect, useCallback } from 'react';

const GATEWAY_URL = 'http://localhost:8082';
const CATEGORY_STORAGE_KEY = 'sabina_item_categories';
const ORDER_TIMESTAMPS_KEY = 'sabina_order_timestamps';
const LOCAL_SALES_LOG_KEY = 'sabina_local_sales_log';
const ITEM_META_STORAGE_KEY = 'sabina_item_meta';
const SESSION_TOKEN_KEY = 'sabina_auth_token';
const SESSION_USER_KEY = 'sabina_auth_user';
const ADMIN_USERS = ['fridom', 'admin'];

const APP_STYLES = `
  * {
    box-sizing: border-box;
  }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    background-color: #f1f5f9;
    color: #0f172a;
  }
  .login-page {
    position: relative;
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    overflow: hidden;
    background: #0f172a;
  }
  .login-bg-art {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    pointer-events: none;
  }
  .login-bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    pointer-events: none;
    background: radial-gradient(
      circle at center,
      rgba(15, 23, 42, 0.42) 0%,
      rgba(15, 23, 42, 0.68) 100%
    );
  }
  .login-card {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 410px;
    background: rgba(255, 255, 255, 0.94);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    border-radius: 20px;
    border: 1px solid rgba(255, 255, 255, 0.65);
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.45);
    padding: 32px 28px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 12px;
  }
  .login-brand-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    width: fit-content;
    padding: 4px 11px;
    border-radius: 999px;
    background: linear-gradient(90deg, #e0f2fe 0%, #fce7f3 100%);
    color: #1e293b;
    font-size: 0.74rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .login-footer-note {
    margin-top: 6px;
    padding-top: 10px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    font-size: 0.76rem;
    color: #64748b;
  }
  .login-copyright {
    text-align: center;
    font-size: 0.74rem;
    color: #64748b;
    margin-top: 2px;
  }
  .shop-footer {
    margin-top: 28px;
    padding-top: 14px;
    border-top: 1px solid #cbd5e1;
    text-align: center;
    font-size: 0.8rem;
    color: #64748b;
  }
  .login-title {
    margin: 2px 0 0;
    font-size: 1.55rem;
    color: #0f172a;
  }
  .login-subtitle {
    margin: 0 0 6px 0;
    font-size: 0.9rem;
    color: #475569;
  }
  .field-label {
    font-size: 0.85rem;
    font-weight: 600;
    color: #334155;
    margin-top: 4px;
  }
  .error-banner {
    background-color: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 10px 12px;
    font-size: 0.86rem;
  }
  .shop-page {
    min-height: 100vh;
    background-color: #f1f5f9;
    padding: 20px 16px 48px;
  }
  .shop-container {
    max-width: 1280px;
    margin: 0 auto;
  }
  .shop-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 18px;
  }
  .shop-title {
    margin: 0;
    font-size: 1.65rem;
    color: #0f172a;
  }
  .shop-subtitle {
    margin: 4px 0 0;
    font-size: 0.85rem;
    color: #64748b;
  }
  .header-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
    gap: 12px;
    margin-bottom: 18px;
  }
  .summary-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }
  .summary-label {
    font-size: 0.78rem;
    font-weight: 600;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .summary-value {
    font-size: 1.45rem;
    color: #0f172a;
  }
  .summary-cash {
    color: #059669;
  }
  .add-form {
    display: flex;
    align-items: center;
    gap: 10px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 16px;
  }
  .toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 14px;
  }
  .toolbar-right {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .filter-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .input {
    padding: 9px 12px;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    font-size: 0.92rem;
    background: #ffffff;
    color: #0f172a;
    outline: none;
  }
  .input:focus {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.12);
  }
  .input-name {
    flex: 1 1 220px;
  }
  .input-small {
    width: 105px;
  }
  .input-search {
    width: 240px;
  }
  .input-inline {
    padding: 5px 8px;
    font-size: 0.85rem;
  }
  .input-price-inline {
    width: 85px;
  }
  .btn {
    padding: 9px 14px;
    border-radius: 8px;
    border: 1px solid transparent;
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.15s ease, opacity 0.15s ease;
  }
  .btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
  }
  .btn-sm {
    padding: 6px 10px;
    font-size: 0.82rem;
  }
  .btn-full {
    width: 100%;
    margin-top: 6px;
  }
  .btn-primary {
    background-color: #2563eb;
    color: #ffffff;
  }
  .btn-primary:hover:not(:disabled) {
    background-color: #1d4ed8;
  }
  .btn-secondary {
    background-color: #ffffff;
    color: #334155;
    border-color: #cbd5e1;
  }
  .btn-secondary:hover:not(:disabled) {
    background-color: #f8fafc;
  }
  .btn-success {
    background-color: #059669;
    color: #ffffff;
  }
  .btn-success:hover:not(:disabled) {
    background-color: #047857;
  }
  .btn-info {
    background-color: #0284c7;
    color: #ffffff;
  }
  .btn-info:hover:not(:disabled) {
    background-color: #0369a1;
  }
  .btn-danger {
    background-color: #dc2626;
    color: #ffffff;
  }
  .btn-danger:hover:not(:disabled) {
    background-color: #b91c1c;
  }
  .btn-danger-outline {
    background-color: #ffffff;
    color: #dc2626;
    border-color: #fca5a5;
  }
  .btn-danger-outline:hover:not(:disabled) {
    background-color: #fef2f2;
  }
  .btn-ghost {
    background-color: transparent;
    color: #475569;
  }
  .btn-ghost:hover:not(:disabled) {
    background-color: #e2e8f0;
  }
  .btn-filter {
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #334155;
    font-size: 0.84rem;
    font-weight: 500;
    cursor: pointer;
  }
  .btn-filter.active {
    background-color: #2563eb;
    color: #ffffff;
    border-color: #2563eb;
  }
  .table-wrapper {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-x: auto;
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.04);
  }
  .inventory-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 0.9rem;
  }
  .inventory-table th,
  .inventory-table td {
    padding: 12px 14px;
    text-align: left;
    border-bottom: 1px solid #e2e8f0;
  }
  .inventory-table th {
    background-color: #f8fafc;
    font-size: 0.78rem;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    color: #475569;
  }
  .inventory-table tbody tr:last-child td {
    border-bottom: none;
  }
  .actions-col {
    min-width: 260px;
  }
  .empty-row {
    text-align: center !important;
    color: #64748b;
    padding: 28px 16px !important;
  }
  .item-name {
    font-weight: 600;
    color: #0f172a;
  }
  .badge {
    display: inline-block;
    padding: 3px 9px;
    border-radius: 999px;
    font-size: 0.76rem;
    font-weight: 600;
  }
  .badge-electronics {
    background-color: #e0f2fe;
    color: #0369a1;
  }
  .badge-cosmetics {
    background-color: #fce7f3;
    color: #be185d;
  }
  .stock-count {
    font-weight: 700;
  }
  .stock-ok {
    color: #059669;
  }
  .stock-low {
    color: #d97706;
  }
  .stock-out {
    color: #dc2626;
  }
  .cash-cell {
    font-weight: 600;
    color: #047857;
  }
  .row-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .toast {
    position: fixed;
    bottom: 20px;
    right: 20px;
    z-index: 1100;
    background-color: #0f172a;
    color: #ffffff;
    padding: 12px 16px;
    border-radius: 10px;
    font-size: 0.88rem;
    font-weight: 500;
    box-shadow: 0 10px 25px rgba(15, 23, 42, 0.2);
  }
  .toast-error {
    background-color: #dc2626;
  }
`;

export default function App() {
  // Authentication & role state
  const [token, setToken] = useState(
    () => sessionStorage.getItem(SESSION_TOKEN_KEY) || ''
  );
  const [signedInUser, setSignedInUser] = useState(
    () => sessionStorage.getItem(SESSION_USER_KEY) || ''
  );
  const [username, setUsername] = useState('Fridom');
  const [password, setPassword] = useState('password123');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const isAdmin = checkIsAdmin(token, signedInUser);

  // Core backend data state
  const [products, setProducts] = useState([]);
  const [inventoryList, setInventoryList] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Local metadata state (categories, order timestamps, cost/expiry/batch)
  const [savedCategories, setSavedCategories] = useState(() =>
    loadSavedCategories()
  );
  const [orderTimestamps, setOrderTimestamps] = useState(() =>
    loadOrderTimestamps()
  );
  const [localSalesLog, setLocalSalesLog] = useState(() =>
    loadLocalSalesLog()
  );
  const [itemMeta, setItemMeta] = useState(() => loadItemMeta());
  const [showSalesLog, setShowSalesLog] = useState(false);
  const [, setMinuteTick] = useState(0);

  // Auto-refresh minute-by-minute timestamps & "Today" rollover every 60 seconds
  useEffect(() => {
    const timer = window.setInterval(() => {
      setMinuteTick((t) => t + 1);
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  // Add-item form state (Admin only)
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newPrice, setNewPrice] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newBatchCode, setNewBatchCode] = useState('');
  const [lastAddedItem, setLastAddedItem] = useState(null);

  // Admin inline edit & delete confirmation state
  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Electronics');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editBatchCode, setEditBatchCode] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Filtering, search & closing report period state
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterExpiringOnly, setFilterExpiringOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [salesPeriod, setSalesPeriod] = useState('Today');

  // Multi-item cash cart & printable receipt state
  const [cart, setCart] = useState([]);
  const [cashReceived, setCashReceived] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // Toast feedback state
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, isError = false) => {
    setToast({ message, isError });
    window.clearTimeout(window.__sabinaToastTimer);
    window.__sabinaToastTimer = window.setTimeout(() => {
      setToast(null);
    }, 3500);
  }, []);

  const authHeaders = useCallback(
    (extra = {}) => ({
      Authorization: `Bearer ${token}`,
      ...extra,
    }),
    [token]
  );

  // =========================================================================
  // DATA SYNC (Product, Inventory, Order microservices via API Gateway)
  // =========================================================================
  const loadShopData = useCallback(
    async (tagNewOrderIds = false) => {
      if (!token) return;
      setIsLoading(true);
      try {
        const [prodRes, invRes, initialOrdRes] = await Promise.all([
          fetch(`${GATEWAY_URL}/api/products`, { headers: authHeaders() }),
          fetch(`${GATEWAY_URL}/api/inventory/all`, { headers: authHeaders() }),
          fetch(`${GATEWAY_URL}/api/orders`, { headers: authHeaders() }),
        ]);

        // Fallback to /api/orders/all if OrderController uses /all like InventoryController
        let ordRes = initialOrdRes;
        if (!ordRes.ok && ordRes.status !== 401) {
          const fallbackOrdRes = await fetch(`${GATEWAY_URL}/api/orders/all`, {
            headers: authHeaders(),
          }).catch(() => null);
          if (fallbackOrdRes && fallbackOrdRes.ok) {
            ordRes = fallbackOrdRes;
          }
        }

        if (
          prodRes.status === 401 ||
          invRes.status === 401 ||
          ordRes.status === 401
        ) {
          sessionStorage.removeItem(SESSION_TOKEN_KEY);
          sessionStorage.removeItem(SESSION_USER_KEY);
          setToken('');
          setSignedInUser('');
          setAuthError('Session expired. Please sign in again.');
          return;
        }

        const prodData = prodRes.ok ? await prodRes.json() : [];
        const invData = invRes.ok ? await invRes.json() : [];
        const ordData = ordRes.ok ? await ordRes.json() : [];

        const safeProducts = Array.isArray(prodData) ? prodData : [];
        const safeInventory = Array.isArray(invData) ? invData : [];
        const safeOrders = Array.isArray(ordData) ? ordData : [];
        const totalInventorySold = safeInventory.reduce(
          (sum, inv) => sum + Number(inv.soldCount || 0),
          0
        );

        if (safeProducts.length === 0) {
          setLastAddedItem(null);
        }

        // If MySQL was reset to zero (even if GET /api/orders is unavailable), clear all local cache
        if (
          prodRes.ok &&
          invRes.ok &&
          safeProducts.length === 0 &&
          safeInventory.length === 0
        ) {
          localStorage.removeItem(CATEGORY_STORAGE_KEY);
          localStorage.removeItem(ORDER_TIMESTAMPS_KEY);
          localStorage.removeItem(LOCAL_SALES_LOG_KEY);
          localStorage.removeItem(ITEM_META_STORAGE_KEY);
          setSavedCategories({});
          setOrderTimestamps({});
          setLocalSalesLog([]);
          setItemMeta({});
          setLastAddedItem(null);
        } else if (
          (ordRes.ok && safeOrders.length === 0) ||
          (invRes.ok && totalInventorySold === 0)
        ) {
          // If MySQL orders or inventory sold counts were truncated/reset, clear stale sales cache
          localStorage.removeItem(ORDER_TIMESTAMPS_KEY);
          localStorage.removeItem(LOCAL_SALES_LOG_KEY);
          setOrderTimestamps({});
          setLocalSalesLog([]);
        } else if (tagNewOrderIds) {
          const existingMap = loadOrderTimestamps();
          const nowIso = new Date().toISOString();
          let updated = false;
          safeOrders.forEach((ord) => {
            const key = getOrderKey(ord);
            if (key && !existingMap[key]) {
              saveOrderTimestampLocally(key, nowIso);
              existingMap[key] = nowIso;
              updated = true;
            }
          });
          if (updated) {
            setOrderTimestamps({ ...existingMap });
          }
        }

        setProducts(safeProducts);
        setInventoryList(safeInventory);
        setOrders(safeOrders);
        setLastSyncedAt(new Date());
      } catch (err) {
        showToast(
          `Could not reach API Gateway (${err.message || 'offline'})`,
          true
        );
      } finally {
        setIsLoading(false);
      }
    },
    [token, authHeaders, showToast]
  );

  useEffect(() => {
    if (token) {
      loadShopData(false);
    }
  }, [token, loadShopData]);

  // =========================================================================
  // AUTH HANDLERS
  // =========================================================================
  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const params = new URLSearchParams({
        username: username.trim(),
        password,
      });
      const res = await fetch(
        `${GATEWAY_URL}/auth/login?${params.toString()}`,
        { method: 'POST' }
      );
      if (!res.ok) {
        const msg = await res.text();
        setAuthError(msg || 'Invalid username or password.');
        return;
      }
      const rawText = (await res.text()).trim();
      let jwt = rawText;
      try {
        const parsed = JSON.parse(rawText);
        jwt = parsed.token || parsed.jwt || rawText;
      } catch {
        // Plain text JWT token
      }
      sessionStorage.setItem(SESSION_TOKEN_KEY, jwt);
      sessionStorage.setItem(SESSION_USER_KEY, username.trim());
      setToken(jwt);
      setSignedInUser(username.trim());
      setAdminEditMode(false);
    } catch (err) {
      setAuthError(
        `Cannot reach login server at ${GATEWAY_URL}. Make sure Sabina Shop containers are running.`
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = () => {
    sessionStorage.removeItem(SESSION_TOKEN_KEY);
    sessionStorage.removeItem(SESSION_USER_KEY);
    setToken('');
    setSignedInUser('');
    setAdminEditMode(false);
    setEditingId(null);
    setConfirmDeleteId(null);
    setLastAddedItem(null);
    setCart([]);
    setCashReceived('');
    setLastCompletedSale(null);
    setShowReceiptModal(false);
  };

  const handleClearLocalSalesLog = () => {
    localStorage.removeItem(LOCAL_SALES_LOG_KEY);
    localStorage.removeItem(ORDER_TIMESTAMPS_KEY);
    setLocalSalesLog([]);
    setOrderTimestamps({});
    setLastCompletedSale(null);
    showToast('Cleared browser local sales log.');
  };

  // =========================================================================
  // PRODUCT / INVENTORY / META LOOKUPS
  // =========================================================================
  const getCategory = useCallback(
    (product) => {
      const pid = product.productId || String(product.id);
      if (savedCategories[pid]) return savedCategories[pid];
      if (product.category) return product.category;
      const lower = normalizeName(product.name);
      if (
        lower.includes('lipstick') ||
        lower.includes('perfume') ||
        lower.includes('cream') ||
        lower.includes('lotion') ||
        lower.includes('serum') ||
        lower.includes('makeup') ||
        lower.includes('mascara') ||
        lower.includes('cosmetic')
      ) {
        return 'Cosmetics';
      }
      return 'Electronics';
    },
    [savedCategories]
  );

  const getProductMeta = useCallback(
    (product) => {
      const pid = product.productId || String(product.id);
      return itemMeta[pid] || {};
    },
    [itemMeta]
  );

  const getInventoryRecord = useCallback(
    (product) => {
      const pid = product.productId || String(product.id);
      const normName = normalizeName(product.name);
      const consistentId = toConsistentProductId(product.name);
      const match = inventoryList.find(
        (inv) =>
          String(inv.productId) === String(pid) ||
          String(inv.productId) === consistentId ||
          normalizeName(inv.productName) === normName
      );
      return {
        record: match || null,
        stock: Number(match?.stock ?? match?.quantity ?? 0),
        soldCount: Number(match?.soldCount ?? 0),
        restockedCount: Number(match?.restockedCount ?? 0),
      };
    },
    [inventoryList]
  );

  const getExpiryStatus = useCallback((expiryDateStr) => {
    if (!expiryDateStr) {
      return {
        status: 'none',
        daysLeft: null,
        label: '',
        color: '',
        bg: '',
        border: '',
        rowBg: '',
      };
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const [y, m, d] = String(expiryDateStr).split('-').map(Number);
    if (!y || !m || !d) {
      return {
        status: 'none',
        daysLeft: null,
        label: '',
        color: '',
        bg: '',
        border: '',
        rowBg: '',
      };
    }
    const expDate = new Date(y, m - 1, d);
    const diffDays = Math.ceil(
      (expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (diffDays < 0) {
      return {
        status: 'expired',
        daysLeft: diffDays,
        label: `EXPIRED (${expiryDateStr})`,
        color: '#991b1b',
        bg: '#fee2e2',
        border: '#fca5a5',
        rowBg: '#fef2f2',
      };
    }
    if (diffDays <= 30) {
      return {
        status: 'urgent',
        daysLeft: diffDays,
        label: `Expires in ${diffDays}d (${expiryDateStr})`,
        color: '#991b1b',
        bg: '#fee2e2',
        border: '#fca5a5',
        rowBg: '#fef2f2',
      };
    }
    if (diffDays <= 60) {
      return {
        status: 'warning',
        daysLeft: diffDays,
        label: `Expires in ${diffDays}d (${expiryDateStr})`,
        color: '#9a3412',
        bg: '#ffedd5',
        border: '#fdba74',
        rowBg: '#fff7ed',
      };
    }
    return {
      status: 'ok',
      daysLeft: diffDays,
      label: `Exp: ${expiryDateStr}`,
      color: '#334155',
      bg: '#f1f5f9',
      border: '#cbd5e1',
      rowBg: '',
    };
  }, []);

  // =========================================================================
  // ADMIN CRUD HANDLERS (Add, Edit, Delete, Restock)
  // =========================================================================
  const addInventoryToBackend = async (pid, productName, qty) => {
    const res = await fetch(`${GATEWAY_URL}/api/inventory/add`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        productId: pid,
        productName,
        quantity: qty,
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(
        `InventoryService /add returned ${res.status}${
          errText ? `: ${errText}` : ''
        }`
      );
    }

    return res.json().catch(() => null);
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const trimmedName = newName.trim();
    const parsedPrice = parseFloat(newPrice);
    const parsedQty = parseInt(newQty, 10);
    const parsedCost =
      newCostPrice.trim() !== '' ? parseFloat(newCostPrice) : null;

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid item name and price.', true);
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      showToast('Please enter a valid starting quantity.', true);
      return;
    }

    const pid = toConsistentProductId(trimmedName) || `item-${Date.now()}`;

    try {
      const prodRes = await fetch(`${GATEWAY_URL}/api/products`, {
        method: 'POST',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          productId: pid,
          name: trimmedName,
          price: parsedPrice,
          category: newCategory,
        }),
      });
      if (!prodRes.ok) {
        throw new Error(`Product service returned ${prodRes.status}`);
      }

      const createdProduct = await prodRes.json().catch(() => ({}));
      const finalPid = createdProduct.productId || String(createdProduct.id || pid);

      if (parsedQty > 0) {
        await addInventoryToBackend(finalPid, trimmedName, parsedQty);
      }

      saveCategoryLocally(finalPid, newCategory);
      setSavedCategories(loadSavedCategories());

      const updatedMeta = saveItemMetaLocally(finalPid, {
        costPrice:
          parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
        expiryDate: newCategory === 'Cosmetics' ? newExpiryDate : '',
        batchCode: newCategory === 'Cosmetics' ? newBatchCode.trim() : '',
      });
      setItemMeta(updatedMeta);

      setLastAddedItem({
        productId: finalPid,
        name: trimmedName,
        category: newCategory,
      });

      setNewName('');
      setNewPrice('');
      setNewCostPrice('');
      setNewQty('1');
      setNewExpiryDate('');
      setNewBatchCode('');

      await loadShopData(false);
      showToast(`Added "${trimmedName}" (${parsedQty} in stock)`);
    } catch (err) {
      showToast(`Failed to add item: ${err.message}`, true);
    }
  };

  const startEditing = (product) => {
    const pid = product.productId || String(product.id);
    const meta = getProductMeta(product);
    setEditingId(pid);
    setEditName(product.name || '');
    setEditCategory(getCategory(product));
    setEditPrice(String(product.price ?? ''));
    setEditCostPrice(
      meta.costPrice != null && !Number.isNaN(Number(meta.costPrice))
        ? String(meta.costPrice)
        : ''
    );
    setEditExpiryDate(meta.expiryDate || '');
    setEditBatchCode(meta.batchCode || '');
    setConfirmDeleteId(null);
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleSaveEdit = async (product) => {
    if (!isAdmin) return;
    const pid = product.productId || String(product.id);
    const trimmedName = editName.trim();
    const parsedPrice = parseFloat(editPrice);
    const parsedCost =
      editCostPrice.trim() !== '' ? parseFloat(editCostPrice) : null;

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid name and price.', true);
      return;
    }

    try {
      const targetId = product.id ?? pid;
      const res = await fetch(`${GATEWAY_URL}/api/products/${targetId}`, {
        method: 'PUT',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          ...product,
          name: trimmedName,
          price: parsedPrice,
          category: editCategory,
        }),
      });
      if (!res.ok) {
        throw new Error(`Update failed (${res.status})`);
      }

      saveCategoryLocally(pid, editCategory);
      setSavedCategories(loadSavedCategories());

      const updatedMeta = saveItemMetaLocally(pid, {
        costPrice:
          parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
        expiryDate: editCategory === 'Cosmetics' ? editExpiryDate : '',
        batchCode: editCategory === 'Cosmetics' ? editBatchCode.trim() : '',
      });
      setItemMeta(updatedMeta);

      setEditingId(null);
      await loadShopData(false);
      showToast(`Updated "${trimmedName}"`);
    } catch (err) {
      showToast(`Could not save changes: ${err.message}`, true);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!isAdmin) return;
    const pid = product.productId || String(product.id);
    const targetId = product.id ?? pid;
    const invStats = getInventoryRecord(product);
    const invPid =
      invStats.record?.productId ||
      product.productId ||
      toConsistentProductId(product.name);

    try {
      // 1. Delete from ProductService (product_db.products)
      const res = await fetch(`${GATEWAY_URL}/api/products/${targetId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        throw new Error(`Product delete failed (${res.status})`);
      }

      // 2. Delete matching stock row from InventoryService (inventory_db.inventory_item)
      let inventoryDeleted = false;
      let invStatus = null;
      try {
        const invRes = await fetch(
          `${GATEWAY_URL}/api/inventory/${encodeURIComponent(invPid)}`,
          {
            method: 'DELETE',
            headers: authHeaders(),
          }
        );
        invStatus = invRes.status;
        inventoryDeleted = invRes.ok || invRes.status === 404;
      } catch {
        inventoryDeleted = false;
      }

      // 3. Remove local category & cost/expiry metadata for this item
      removeCategoryLocally(pid);
      removeItemMetaLocally(pid);
      setSavedCategories(loadSavedCategories());
      setItemMeta(loadItemMeta());

      // Clear Last Added card if it was showing this deleted item
      setLastAddedItem((prev) =>
        prev &&
        (String(prev.productId) === String(pid) ||
          normalizeName(prev.name) === normalizeName(product.name))
          ? null
          : prev
      );

      setConfirmDeleteId(null);
      setCart((prev) => prev.filter((item) => item.pid !== pid));
      await loadShopData(false);

      showToast(
        inventoryDeleted
          ? `Removed "${product.name}" from Products & Inventory DB`
          : `Removed from Products, but InventoryService returned ${invStatus || 'error'} — rebuild inventory-service in Docker`,
        !inventoryDeleted
      );
    } catch (err) {
      showToast(`Could not remove item: ${err.message}`, true);
    }
  };

  const handleRestock = async (product, qty = 1) => {
    if (!isAdmin) return;
    const invStats = getInventoryRecord(product);
    const pid =
      invStats.record?.productId ||
      product.productId ||
      toConsistentProductId(product.name);

    try {
      await addInventoryToBackend(pid, product.name, qty);
      await loadShopData(false);
      showToast(`Restocked +${qty} ${product.name}`);
    } catch (err) {
      showToast(`Restock failed: ${err.message}`, true);
    }
  };

  // =========================================================================
  // CASH SALE & MULTI-ITEM CART HANDLERS
  // =========================================================================
  const recordSingleSaleToBackend = async (product, qty) => {
    const invStats = getInventoryRecord(product);
    const pid =
      invStats.record?.productId ||
      product.productId ||
      toConsistentProductId(product.name);
    const unitPrice = Number(product.price || 0);
    const lineTotal = unitPrice * qty;

    // 1. Deduct stock from InventoryService (@RequestBody StockRequest)
    const deductRes = await fetch(`${GATEWAY_URL}/api/inventory/deduct`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        productId: pid,
        productName: product.name,
        quantity: qty,
      }),
    });
    if (!deductRes.ok) {
      throw new Error(`Inventory deduction failed (${deductRes.status})`);
    }
    const deducted = await deductRes.json().catch(() => false);
    if (deducted === false) {
      throw new Error(`Not enough stock in InventoryService for ${product.name}`);
    }

    // 2. Log cash order in OrderService (clean payload compatible with Order.java)
    const orderRes = await fetch(`${GATEWAY_URL}/api/orders`, {
      method: 'POST',
      headers: authHeaders({ 'Content-Type': 'application/json' }),
      body: JSON.stringify({
        productName: product.name,
        quantity: qty,
        price: lineTotal,
      }),
    });
    if (!orderRes.ok) {
      throw new Error(`Order logging failed (${orderRes.status})`);
    }

    const nowIso = new Date().toISOString();
    let createdOrderId = null;
    try {
      const created = await orderRes.json();
      const key = getOrderKey(created);
      if (key) {
        createdOrderId = key;
        saveOrderTimestampLocally(key, nowIso);
        setOrderTimestamps((prev) => ({ ...prev, [key]: nowIso }));
      }
    } catch {
      // Plain text response handled by tagNewOrderIds in loadShopData
    }

    // Always record a minute-accurate local ledger entry for instant Today / By-Minute tracking
    const updatedLog = saveLocalSaleEntry({
      id: createdOrderId || `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: pid,
      productName: product.name,
      quantity: qty,
      price: lineTotal,
      cashier: signedInUser || 'Staff',
      timestamp: nowIso,
    });
    setLocalSalesLog(updatedLog);
  };

  const handleCashSale = async (product, qty = 1) => {
    const invStats = getInventoryRecord(product);
    if (invStats.stock < qty) {
      showToast(`Not enough stock for ${product.name}`, true);
      return;
    }

    try {
      await recordSingleSaleToBackend(product, qty);
      const unitPrice = Number(product.price || 0);
      const total = unitPrice * qty;
      const now = new Date();
      setLastCompletedSale({
        receiptNumber: generateReceiptNumber(now),
        timestamp: now,
        cashier: signedInUser,
        items: [
          {
            pid: product.productId || String(product.id),
            name: product.name,
            price: unitPrice,
            quantity: qty,
            lineTotal: total,
          },
        ],
        total,
        cashReceived: total,
        changeDue: 0,
      });

      await loadShopData(true);
      showToast(`Sold ${qty}x ${product.name} ($${total.toFixed(2)})`);
    } catch (err) {
      showToast(`Sale failed: ${err.message}`, true);
    }
  };

  const handleAddToCart = (product) => {
    const pid = product.productId || String(product.id);
    const stock = getInventoryRecord(product).stock;
    setCart((prev) => {
      const existing = prev.find((i) => i.pid === pid);
      const currentQty = existing ? existing.quantity : 0;
      if (currentQty >= stock) {
        showToast(`Only ${stock} in stock for ${product.name}`, true);
        return prev;
      }
      if (existing) {
        return prev.map((i) =>
          i.pid === pid ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          pid,
          product,
          name: product.name,
          price: Number(product.price || 0),
          quantity: 1,
        },
      ];
    });
  };

  const handleUpdateCartQty = (pid, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.pid !== pid) return item;
          const maxStock = getInventoryRecord(item.product).stock;
          const nextQty = item.quantity + delta;
          if (nextQty > maxStock) {
            showToast(`Only ${maxStock} in stock for ${item.name}`, true);
            return item;
          }
          return { ...item, quantity: nextQty };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (pid) => {
    setCart((prev) => prev.filter((item) => item.pid !== pid));
  };

  const handleClearCart = () => {
    setCart([]);
    setCashReceived('');
  };

  const handleCompleteCartCheckout = async () => {
    if (cart.length === 0 || isCheckingOut) return;
    const total = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const paid =
      cashReceived.trim() === '' ? total : parseFloat(cashReceived);

    if (Number.isNaN(paid) || paid < total) {
      showToast('Cash received is less than the cart total.', true);
      return;
    }

    setIsCheckingOut(true);
    try {
      for (const item of cart) {
        await recordSingleSaleToBackend(item.product, item.quantity);
      }

      const now = new Date();
      const change = Math.max(0, paid - total);
      setLastCompletedSale({
        receiptNumber: generateReceiptNumber(now),
        timestamp: now,
        cashier: signedInUser,
        items: cart.map((item) => ({
          pid: item.pid,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          lineTotal: item.price * item.quantity,
        })),
        total,
        cashReceived: paid,
        changeDue: change,
      });

      setCart([]);
      setCashReceived('');
      await loadShopData(true);
      showToast(
        `Cash sale complete! Total $${total.toFixed(2)} · Change due $${change.toFixed(
          2
        )}`
      );
    } catch (err) {
      showToast(`Checkout failed: ${err.message}`, true);
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  // =========================================================================
  // CLOSING REPORT, EXPIRY ALERTS & CSV EXPORT CALCULATIONS
  // =========================================================================
  const getOrderDateObj = useCallback(
    (ord) => {
      const rawDate =
        ord.orderDate ||
        ord.createdAt ||
        ord.timestamp ||
        orderTimestamps[getOrderKey(ord)];
      if (!rawDate) return null;
      const d = new Date(rawDate);
      return Number.isNaN(d.getTime()) ? null : d;
    },
    [orderTimestamps]
  );

  const nowDate = new Date();
  const isSameDay = (d) =>
    d &&
    d.getFullYear() === nowDate.getFullYear() &&
    d.getMonth() === nowDate.getMonth() &&
    d.getDate() === nowDate.getDate();

  const isSameMonth = (d) =>
    d &&
    d.getFullYear() === nowDate.getFullYear() &&
    d.getMonth() === nowDate.getMonth();

  const matchesSalesPeriod = (ord) => {
    if (salesPeriod === 'All') return true;
    const d = getOrderDateObj(ord);
    if (!d) return false;
    return salesPeriod === 'Today' ? isSameDay(d) : isSameMonth(d);
  };

  // Map normalized product name -> unit cost (Admin-only profit calculations)
  const costByName = {};
  products.forEach((p) => {
    const meta = getProductMeta(p);
    if (meta.costPrice != null && !Number.isNaN(Number(meta.costPrice))) {
      costByName[normalizeName(p.name)] = Number(meta.costPrice);
    }
  });

  // Use MySQL orders when available; fall back to local minute-accurate sales log
  // if OrderService GET returns empty or has no timestamps for today's sales.
  const mysqlTodayCount = orders.filter((ord) =>
    isSameDay(getOrderDateObj(ord))
  ).length;
  const localTodaySales = localSalesLog.filter((entry) =>
    isSameDay(getOrderDateObj(entry))
  );
  const effectiveOrders =
    orders.length > 0 && (salesPeriod !== 'Today' || mysqlTodayCount > 0 || localTodaySales.length === 0)
      ? orders
      : localSalesLog;

  // Today's Sales Log feed (minute-accurate)
  let todayCashTotal = 0;
  let todayUnitsSold = 0;
  let todayProfitTotal = 0;

  const todayOrdersSource =
    mysqlTodayCount > 0 ? orders : localSalesLog;

  const todaySalesFeed = [];
  todayOrdersSource.forEach((ord, idx) => {
    const d = getOrderDateObj(ord);
    if (!isSameDay(d)) return;
    const qty = Number(ord.quantity || 1);
    const cash = Number(ord.price || 0);
    const nameKey = normalizeName(ord.productName);
    const unitCost = costByName[nameKey] ?? 0;
    todayUnitsSold += qty;
    todayCashTotal += cash;
    todayProfitTotal += cash - unitCost * qty;
    todaySalesFeed.push({
      key: `${getOrderKey(ord) || idx}-${d.getTime()}`,
      time: d,
      productName: ord.productName || 'Item',
      quantity: qty,
      price: cash,
      cashier: ord.cashier || signedInUser || 'Staff',
    });
  });
  todaySalesFeed.sort((a, b) => b.time.getTime() - a.time.getTime());

  // Period-filtered salesMap by normalized product name
  const matchingOrders = effectiveOrders.filter(matchesSalesPeriod);
  const salesMap = {};
  matchingOrders.forEach((ord) => {
    const nameKey = normalizeName(ord.productName);
    const qty = Number(ord.quantity || 1);
    const cash = Number(ord.price || 0);
    const unitCost = costByName[nameKey] ?? 0;
    const profit = cash - unitCost * qty;
    if (!salesMap[nameKey]) {
      salesMap[nameKey] = { sold: 0, cash: 0, profit: 0 };
    }
    salesMap[nameKey].sold += qty;
    salesMap[nameKey].cash += cash;
    salesMap[nameKey].profit += profit;
  });

  // Category stock totals & expiry alerts count
  let allInStock = 0;
  let electronicsInStock = 0;
  let cosmeticsInStock = 0;
  let expiringAlertCount = 0;

  products.forEach((p) => {
    const stock = getInventoryRecord(p).stock;
    const cat = getCategory(p);
    allInStock += stock;
    if (cat === 'Cosmetics') {
      cosmeticsInStock += stock;
    } else {
      electronicsInStock += stock;
    }
    const expiry = getExpiryStatus(getProductMeta(p).expiryDate);
    if (
      expiry.status === 'expired' ||
      expiry.status === 'urgent' ||
      expiry.status === 'warning'
    ) {
      expiringAlertCount += 1;
    }
  });

  const filteredProducts = products.filter((p) => {
    const cat = getCategory(p);
    if (filterExpiringOnly) {
      const expiry = getExpiryStatus(getProductMeta(p).expiryDate);
      if (
        expiry.status !== 'expired' &&
        expiry.status !== 'urgent' &&
        expiry.status !== 'warning'
      ) {
        return false;
      }
    } else if (filterCategory !== 'All' && cat !== filterCategory) {
      return false;
    }
    if (searchTerm.trim()) {
      const q = normalizeName(searchTerm);
      const batch = normalizeName(getProductMeta(p).batchCode);
      if (!normalizeName(p.name).includes(q) && !batch.includes(q)) {
        return false;
      }
    }
    return true;
  });

  const activeInStock = filteredProducts.reduce(
    (sum, p) => sum + getInventoryRecord(p).stock,
    0
  );
  const activeSold = filteredProducts.reduce((sum, p) => {
    const key = normalizeName(p.name);
    const saleInfo = salesMap[key] || { sold: 0 };
    const invStats = getInventoryRecord(p);
    return (
      sum +
      (salesPeriod === 'All'
        ? Math.max(invStats.soldCount, saleInfo.sold)
        : saleInfo.sold)
    );
  }, 0);
  const activeCash = filteredProducts.reduce((sum, p) => {
    const key = normalizeName(p.name);
    return sum + (salesMap[key]?.cash || 0);
  }, 0);
  const activeProfit = filteredProducts.reduce((sum, p) => {
    const key = normalizeName(p.name);
    return sum + (salesMap[key]?.profit || 0);
  }, 0);

  const periodLabel =
    salesPeriod === 'Today'
      ? 'Today'
      : salesPeriod === 'Month'
      ? 'This Month'
      : 'All Time';
  const scopeLabel = filterExpiringOnly
    ? 'Expiry Alerts'
    : searchTerm.trim()
    ? 'Search'
    : filterCategory;

  const handleExportSalesCSV = () => {
    const escapeCSV = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = isAdmin
      ? ['Date', 'Order ID', 'Item Name', 'Qty', 'Cash Total ($)', 'Unit Cost ($)', 'Net Profit ($)']
      : ['Date', 'Order ID', 'Item Name', 'Qty', 'Cash Total ($)'];

    let totalQty = 0;
    let totalCash = 0;
    let totalProfit = 0;

    const rows = matchingOrders.map((ord, idx) => {
      const d = getOrderDateObj(ord);
      const dateText = d ? d.toLocaleString() : 'Recorded';
      const qty = Number(ord.quantity || 1);
      const cash = Number(ord.price || 0);
      const nameKey = normalizeName(ord.productName);
      const unitCost = costByName[nameKey] ?? 0;
      const profit = cash - unitCost * qty;

      totalQty += qty;
      totalCash += cash;
      totalProfit += profit;

      const baseCols = [
        dateText,
        ord.id ?? idx + 1,
        ord.productName || 'Item',
        qty,
        cash.toFixed(2),
      ];
      if (isAdmin) {
        baseCols.push(unitCost.toFixed(2), profit.toFixed(2));
      }
      return baseCols.map(escapeCSV).join(',');
    });

    const summaryRow = isAdmin
      ? ['TOTAL', '', `${matchingOrders.length} sale(s)`, totalQty, totalCash.toFixed(2), '', totalProfit.toFixed(2)]
      : ['TOTAL', '', `${matchingOrders.length} sale(s)`, totalQty, totalCash.toFixed(2)];

    const csvContent = [
      headers.map(escapeCSV).join(','),
      ...rows,
      summaryRow.map(escapeCSV).join(','),
    ].join('\n');

    const pad = (n) => String(n).padStart(2, '0');
    const dateStamp = `${nowDate.getFullYear()}-${pad(
      nowDate.getMonth() + 1
    )}-${pad(nowDate.getDate())}`;
    const periodSlug =
      salesPeriod === 'Today'
        ? 'today'
        : salesPeriod === 'Month'
        ? 'this-month'
        : 'all-time';
    const filename = `sabina-cash-report-${periodSlug}-${dateStamp}.csv`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    showToast(`Exported ${matchingOrders.length} sale(s) to ${filename}`);
  };

  // Only show the Last Added card if that product still exists in product_db
  const visibleLastAddedItem =
    lastAddedItem &&
    products.some(
      (p) =>
        String(p.productId || p.id) === String(lastAddedItem.productId) ||
        normalizeName(p.name) === normalizeName(lastAddedItem.name)
    )
      ? lastAddedItem
      : null;

  const lastAddedStock = visibleLastAddedItem
    ? getInventoryRecord(visibleLastAddedItem).stock
    : null;

  // Derived Multi-Item Cart & Change Calculator totals
  const cartQtyByPid = cart.reduce((acc, item) => {
    acc[item.pid] = item.quantity;
    return acc;
  }, {});
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const hasCashInput = cashReceived.trim() !== '';
  const parsedCashReceived = hasCashInput ? parseFloat(cashReceived) : NaN;
  const isCashEnough =
    !hasCashInput ||
    (!Number.isNaN(parsedCashReceived) && parsedCashReceived >= cartTotal);
  const changeDue =
    hasCashInput && !Number.isNaN(parsedCashReceived)
      ? parsedCashReceived - cartTotal
      : null;

  /**
   * Shared receipt layout used for both the on-screen Preview Modal
   * and the hidden @media print container.
   */
  const renderReceiptBody = (sale) => (
    <div
      style={{
        fontFamily: "'Courier New', Courier, monospace",
        color: '#111827',
        fontSize: '0.86rem',
        lineHeight: 1.45,
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '10px' }}>
        <div
          style={{
            fontSize: '1.15rem',
            fontWeight: 700,
            letterSpacing: '0.04em',
          }}
        >
          SABINA SHOP
        </div>
        <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
          Electronics &amp; Cosmetics
        </div>
        <div style={{ fontSize: '0.78rem', color: '#4b5563' }}>
          CASH SALES RECEIPT
        </div>
      </div>

      <div
        style={{
          borderTop: '1px dashed #9ca3af',
          borderBottom: '1px dashed #9ca3af',
          padding: '6px 0',
          marginBottom: '10px',
          fontSize: '0.78rem',
        }}
      >
        <div>Receipt #: {sale.receiptNumber}</div>
        <div>
          Date: {sale.timestamp.toLocaleDateString()}{' '}
          {sale.timestamp.toLocaleTimeString()}
        </div>
        <div>Cashier: {sale.cashier || 'Staff'}</div>
        <div>Payment: CASH</div>
      </div>

      <table
        style={{
          width: '100%',
          borderCollapse: 'collapse',
          marginBottom: '10px',
          fontSize: '0.82rem',
        }}
      >
        <thead>
          <tr style={{ borderBottom: '1px solid #d1d5db' }}>
            <th style={{ textAlign: 'left', paddingBottom: '4px' }}>Item</th>
            <th style={{ textAlign: 'center', paddingBottom: '4px' }}>Qty</th>
            <th style={{ textAlign: 'right', paddingBottom: '4px' }}>Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, idx) => (
            <tr key={`${item.pid}-${idx}`}>
              <td style={{ padding: '4px 4px 4px 0' }}>
                <div>{item.name}</div>
                <div style={{ fontSize: '0.74rem', color: '#6b7280' }}>
                  @ ${Number(item.price || 0).toFixed(2)}
                </div>
              </td>
              <td style={{ textAlign: 'center', verticalAlign: 'top', paddingTop: '4px' }}>
                {item.quantity}
              </td>
              <td style={{ textAlign: 'right', verticalAlign: 'top', paddingTop: '4px' }}>
                ${Number(item.lineTotal || 0).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div
        style={{
          borderTop: '1px dashed #9ca3af',
          paddingTop: '8px',
          marginBottom: '12px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontWeight: 700,
            fontSize: '0.96rem',
          }}
        >
          <span>TOTAL</span>
          <span>${Number(sale.total || 0).toFixed(2)}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '4px',
          }}
        >
          <span>Cash Paid</span>
          <span>${Number(sale.cashReceived || 0).toFixed(2)}</span>
        </div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            marginTop: '2px',
            fontWeight: 700,
          }}
        >
          <span>Change Due</span>
          <span>${Number(sale.changeDue || 0).toFixed(2)}</span>
        </div>
      </div>

      <div
        style={{
          borderTop: '1px dashed #9ca3af',
          paddingTop: '8px',
          textAlign: 'center',
          fontSize: '0.74rem',
          color: '#4b5563',
        }}
      >
        <div style={{ fontWeight: 700, marginBottom: '4px', color: '#111827' }}>
          Thank you for shopping at Sabina Shop!
        </div>
        <div>Electronics: Keep receipt for warranty service.</div>
        <div>Cosmetics: Final sale once opened.</div>
      </div>
    </div>
  );

  // =========================================================================
  // LOGIN VIEW
  // =========================================================================
  if (!token) {
    return (
      <div className="login-page">
        <style>{APP_STYLES}</style>

        {/* Full-Page Offline Electronics & Cosmetics Background Artwork */}
        <svg
          className="login-bg-art"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          role="img"
          aria-label="Sabina Shop Electronics and Cosmetics full-page background"
        >
          <defs>
            <linearGradient id="fullSplitBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#082f49" />
              <stop offset="48%" stopColor="#1e1b4b" />
              <stop offset="100%" stopColor="#500724" />
            </linearGradient>
            <radialGradient id="cyanGlow" cx="22%" cy="48%" r="42%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="pinkGlow" cx="78%" cy="50%" r="42%">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="laptopScreen" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#6366f1" />
            </linearGradient>
            <linearGradient id="perfumeBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
            <linearGradient id="serumBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#e9d5ff" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>

          {/* Base Split Backdrop & Ambient Glows */}
          <rect width="1440" height="900" fill="url(#fullSplitBg)" />
          <rect width="1440" height="900" fill="url(#cyanGlow)" />
          <rect width="1440" height="900" fill="url(#pinkGlow)" />

          {/* Subtle Decorative Circles */}
          <circle cx="240" cy="450" r="290" fill="none" stroke="#38bdf8" strokeOpacity="0.14" strokeWidth="2" />
          <circle cx="1200" cy="450" r="290" fill="none" stroke="#f472b6" strokeOpacity="0.14" strokeWidth="2" />

          {/* LEFT SIDE: ELECTRONICS SHOWCASE */}
          <g transform="translate(55, 160)">
            <text
              x="20"
              y="26"
              fill="#7dd3fc"
              fontSize="22"
              fontWeight="700"
              letterSpacing="4"
              opacity="0.85"
            >
              ELECTRONICS
            </text>

            {/* Laptop */}
            <rect x="20" y="130" width="310" height="205" rx="18" fill="#0f172a" stroke="#7dd3fc" strokeWidth="5" />
            <rect x="38" y="148" width="274" height="169" rx="8" fill="url(#laptopScreen)" opacity="0.92" />
            <circle cx="105" cy="215" r="26" fill="#ffffff" opacity="0.22" />
            <rect x="85" y="255" width="180" height="14" rx="7" fill="#ffffff" opacity="0.55" />
            <rect x="115" y="279" width="120" height="10" rx="5" fill="#ffffff" opacity="0.35" />
            <path d="M-4 345 H354 L334 368 H16 Z" fill="#cbd5e1" />

            {/* Wireless Headphones */}
            <g transform="translate(215, 20)">
              <path
                d="M40 92 C40 16 184 16 184 92"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <rect x="22" y="76" width="32" height="62" rx="14" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" />
              <rect x="170" y="76" width="32" height="62" rx="14" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="3" />
            </g>

            {/* Smartphone */}
            <g transform="translate(285, 290)">
              <rect x="0" y="0" width="122" height="225" rx="22" fill="#0f172a" stroke="#93c5fd" strokeWidth="5" />
              <rect x="12" y="22" width="98" height="172" rx="10" fill="#0284c7" opacity="0.9" />
              <rect x="26" y="46" width="70" height="14" rx="7" fill="#e0f2fe" opacity="0.7" />
              <rect x="26" y="72" width="48" height="12" rx="6" fill="#bae6fd" opacity="0.5" />
              <circle cx="61" cy="208" r="6" fill="#e2e8f0" />
            </g>

            {/* Smartwatch */}
            <g transform="translate(65, 420)">
              <rect x="34" y="0" width="44" height="156" rx="14" fill="#334155" />
              <rect x="12" y="34" width="88" height="88" rx="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="4" />
              <circle cx="56" cy="78" r="26" fill="none" stroke="#38bdf8" strokeWidth="4" opacity="0.85" />
              <path d="M56 78 V62 M56 78 L68 84" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
            </g>
          </g>

          {/* RIGHT SIDE: COSMETICS SHOWCASE */}
          <g transform="translate(955, 150)">
            <text
              x="210"
              y="36"
              fill="#fbcfe8"
              fontSize="22"
              fontWeight="700"
              letterSpacing="4"
              opacity="0.88"
            >
              COSMETICS
            </text>

            {/* Luxury Perfume Bottle */}
            <g transform="translate(20, 120)">
              <rect x="64" y="0" width="82" height="36" rx="10" fill="#fde68a" />
              <rect x="78" y="34" width="54" height="34" rx="4" fill="#f59e0b" />
              <rect x="14" y="66" width="182" height="205" rx="34" fill="url(#perfumeBody)" stroke="#fce7f3" strokeWidth="5" />
              <rect x="50" y="118" width="110" height="78" rx="12" fill="#ffffff" opacity="0.88" />
              <line x1="72" y1="146" x2="138" y2="146" stroke="#be185d" strokeWidth="4" strokeLinecap="round" />
              <line x1="84" y1="166" x2="126" y2="166" stroke="#f472b6" strokeWidth="3.5" strokeLinecap="round" />
            </g>

            {/* Matte Lipstick */}
            <g transform="translate(240, 210)">
              <path d="M24 92 L24 26 C24 8 76 0 76 34 L76 92 Z" fill="#e11d48" />
              <rect x="16" y="92" width="68" height="48" rx="4" fill="#f59e0b" />
              <rect x="8" y="138" width="84" height="145" rx="10" fill="#0f172a" stroke="#f9a8d4" strokeWidth="4" />
            </g>

            {/* Skincare Serum Bottle */}
            <g transform="translate(135, 395)">
              <rect x="46" y="0" width="28" height="44" rx="12" fill="#1e293b" />
              <rect x="34" y="38" width="52" height="32" rx="6" fill="#f8fafc" />
              <rect x="8" y="68" width="104" height="155" rx="24" fill="url(#serumBody)" stroke="#f3e8ff" strokeWidth="4" />
              <rect x="26" y="112" width="68" height="60" rx="8" fill="#ffffff" opacity="0.82" />
            </g>

            {/* Compact Powder / Blush */}
            <g transform="translate(295, 470)">
              <circle cx="62" cy="62" r="58" fill="#1e293b" stroke="#f9a8d4" strokeWidth="4" />
              <circle cx="62" cy="62" r="42" fill="#fb7185" opacity="0.9" />
            </g>

            {/* Sparkles */}
            <circle cx="245" cy="115" r="8" fill="#fde68a" opacity="0.85" />
            <circle cx="385" cy="175" r="6" fill="#fbcfe8" opacity="0.8" />
            <circle cx="30" cy="440" r="7" fill="#f9a8d4" opacity="0.75" />
          </g>
        </svg>

        {/* Subtle Vignette Overlay for Card Readability */}
        <div className="login-bg-overlay" />

        {/* Centered Login Card Inside the Full-Page Artwork */}
        <form className="login-card" onSubmit={handleLogin}>
          <span className="login-brand-pill">Electronics &amp; Cosmetics</span>
          <h1 className="login-title">Sabina Shop</h1>
          <p className="login-subtitle">
            Sign in to open your offline cash counter &amp; inventory
          </p>

          <div className="filter-group">
            <button
              type="button"
              className={`btn-filter ${
                ADMIN_USERS.includes(normalizeName(username)) ? 'active' : ''
              }`}
              onClick={() => {
                setUsername('Fridom');
                setPassword('password123');
                setAuthError('');
              }}
            >
              Admin
            </button>
            <button
              type="button"
              className={`btn-filter ${
                !ADMIN_USERS.includes(normalizeName(username)) ? 'active' : ''
              }`}
              onClick={() => {
                setUsername('employee');
                setPassword('emp123');
                setAuthError('');
              }}
            >
              Employee
            </button>
          </div>

          {authError && <div className="error-banner">{authError}</div>}

          <label className="field-label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />

          <label className="field-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={isLoggingIn}
          >
            {isLoggingIn ? 'Signing In...' : 'Sign In'}
          </button>

          <div className="login-footer-note">
            <span>100% Offline Ready</span>
            <span>Local MySQL Sync</span>
          </div>
          <div className="login-copyright">
            &copy; 2026 Fridom Araya. All rights reserved.
          </div>
        </form>
      </div>
    );
  }

  // =========================================================================
  // MAIN INVENTORY LIST VIEW
  // =========================================================================
  return (
    <div className="shop-page">
      <style>{APP_STYLES}</style>
      {/* Offline Print Styles: prints only the receipt cleanly on 80mm thermal or standard paper */}
      <style>{`
        @media screen {
          .sabina-print-only {
            display: none !important;
          }
        }
        @media print {
          body * {
            visibility: hidden !important;
          }
          #sabina-printable-receipt,
          #sabina-printable-receipt * {
            visibility: visible !important;
          }
          #sabina-printable-receipt {
            display: block !important;
            position: fixed;
            left: 0;
            top: 0;
            width: 80mm;
            max-width: 100%;
            padding: 8px;
            background: #ffffff;
            color: #000000;
          }
        }
      `}</style>

      <div className="shop-container">
        {toast && (
          <div className={`toast ${toast.isError ? 'toast-error' : ''}`}>
            {toast.message}
          </div>
        )}

        <header className="shop-header">
          <div>
            <h1 className="shop-title">Sabina Shop</h1>
            <p className="shop-subtitle">
              Signed in as <strong>{signedInUser}</strong> (
              {isAdmin ? 'Admin' : 'Employee — Sell Only'})
              {lastSyncedAt
                ? ` · Synced ${lastSyncedAt.toLocaleTimeString()}`
                : ''}
            </p>
          </div>

          <div className="header-actions">
            {isAdmin && (
              <button
                type="button"
                className={`btn btn-sm ${
                  adminEditMode ? 'btn-primary' : 'btn-secondary'
                }`}
                onClick={() => {
                  setAdminEditMode((prev) => !prev);
                  setEditingId(null);
                  setConfirmDeleteId(null);
                }}
              >
                {adminEditMode ? 'Done Editing' : 'Admin Edit'}
              </button>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => loadShopData(false)}
              disabled={isLoading}
            >
              {isLoading ? 'Syncing...' : 'Refresh DB'}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={handleSignOut}
            >
              Sign Out
            </button>
          </div>
        </header>

        {/* Daily Closing Report Bar (Today / This Month / All Time + Sales Log + CSV Export) */}
        <section
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            backgroundColor: '#ffffff',
            border: '1px solid #e2e8f0',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '16px',
            boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '8px',
            }}
          >
            <strong style={{ fontSize: '0.9rem', color: '#334155' }}>
              Closing Report:
            </strong>
            {[
              { key: 'Today', label: 'Today' },
              { key: 'Month', label: 'This Month' },
              { key: 'All', label: 'All Time' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`btn-filter ${salesPeriod === key ? 'active' : ''}`}
                onClick={() => setSalesPeriod(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                fontSize: '0.84rem',
                fontWeight: 600,
                color: '#047857',
                backgroundColor: '#ecfdf5',
                border: '1px solid #a7f3d0',
                padding: '5px 10px',
                borderRadius: '999px',
              }}
            >
              Today&apos;s Cash Drawer: ${todayCashTotal.toFixed(2)} (
              {todayUnitsSold} sold)
            </span>
            {isAdmin && (
              <span
                style={{
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#1d4ed8',
                  backgroundColor: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  padding: '5px 10px',
                  borderRadius: '999px',
                }}
              >
                Today&apos;s Net Profit: ${todayProfitTotal.toFixed(2)}
              </span>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setShowSalesLog((prev) => !prev)}
            >
              {showSalesLog
                ? 'Hide Sales Log'
                : `Sales Log (${todaySalesFeed.length})`}
            </button>

            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleExportSalesCSV}
            >
              Export CSV ({periodLabel})
            </button>
          </div>
        </section>

        {/* Minute-by-Minute Today's Sales Log */}
        {showSalesLog && (
          <section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #e2e8f0',
              borderRadius: '12px',
              padding: '14px 16px',
              marginBottom: '16px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '10px',
              }}
            >
              <strong style={{ fontSize: '0.95rem' }}>
                Today&apos;s Sales Log (Tracked by Minute)
              </strong>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <span className="shop-subtitle">
                  {todayUnitsSold} unit(s) · ${todayCashTotal.toFixed(2)} cash
                </span>
                {isAdmin && localSalesLog.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-outline"
                    onClick={handleClearLocalSalesLog}
                  >
                    Clear Local Log
                  </button>
                )}
              </div>
            </div>

            {todaySalesFeed.length === 0 ? (
              <div className="shop-subtitle">
                No sales recorded today yet. Sell an item to see minute-by-minute
                entries here.
              </div>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px',
                  maxHeight: '220px',
                  overflowY: 'auto',
                }}
              >
                {todaySalesFeed.map((entry) => (
                  <div
                    key={entry.key}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '6px 10px',
                      backgroundColor: '#f8fafc',
                      borderRadius: '8px',
                      border: '1px solid #e2e8f0',
                      fontSize: '0.86rem',
                    }}
                  >
                    <div>
                      <strong style={{ color: '#2563eb', marginRight: '8px' }}>
                        {formatSaleTime(entry.time)}
                      </strong>
                      <strong>
                        {entry.quantity}x {entry.productName}
                      </strong>
                      <span className="shop-subtitle" style={{ marginLeft: '8px' }}>
                        ({entry.cashier})
                      </span>
                    </div>
                    <strong style={{ color: '#059669' }}>
                      ${entry.price.toFixed(2)}
                    </strong>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Summary Cards (Scoped to Active Category / Search & Closing Period) */}
        <section className="summary-grid">
          <div className="summary-card">
            <span className="summary-label">Items ({scopeLabel})</span>
            <strong className="summary-value">{filteredProducts.length}</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">In Stock ({scopeLabel})</span>
            <strong className="summary-value">{activeInStock}</strong>
            <span className="shop-subtitle">
              All: {allInStock} · Elec: {electronicsInStock} · Cosm:{' '}
              {cosmeticsInStock}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">
              Units Sold ({periodLabel} · {scopeLabel})
            </span>
            <strong className="summary-value">{activeSold}</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">
              Cash Sales ({periodLabel} · {scopeLabel})
            </span>
            <strong className="summary-value summary-cash">
              ${activeCash.toFixed(2)}
            </strong>
          </div>
          {isAdmin && (
            <div className="summary-card">
              <span className="summary-label">
                Net Profit ({periodLabel} · {scopeLabel})
              </span>
              <strong
                className="summary-value"
                style={{ color: activeProfit >= 0 ? '#1d4ed8' : '#dc2626' }}
              >
                ${activeProfit.toFixed(2)}
              </strong>
              <span className="shop-subtitle">Admin-only (after cost)</span>
            </div>
          )}
          {visibleLastAddedItem && (
            <div className="summary-card">
              <span className="summary-label">
                Last Added ({visibleLastAddedItem.category})
              </span>
              <strong className="summary-value">{lastAddedStock}</strong>
              <span className="shop-subtitle">{visibleLastAddedItem.name}</span>
            </div>
          )}
        </section>

        {/* Add New Item Form (Admin Only) */}
        {isAdmin && (
          <form
            className="add-form"
            onSubmit={handleAddItem}
            style={{ flexWrap: 'wrap' }}
          >
            <input
              className="input input-name"
              type="text"
              placeholder="Item name (e.g., USB-C Charger, Matte Lipstick)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <select
              className="input"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            >
              <option value="Electronics">Electronics</option>
              <option value="Cosmetics">Cosmetics</option>
            </select>
            <input
              className="input input-small"
              type="number"
              step="0.01"
              min="0"
              placeholder="Sell ($)"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              required
            />
            <input
              className="input input-small"
              type="number"
              step="0.01"
              min="0"
              placeholder="Cost ($)"
              title="Wholesale Cost Price (Admin-only, hidden from Employees)"
              value={newCostPrice}
              onChange={(e) => setNewCostPrice(e.target.value)}
            />
            <input
              className="input input-small"
              type="number"
              min="0"
              placeholder="Qty"
              value={newQty}
              onChange={(e) => setNewQty(e.target.value)}
              required
            />
            {newCategory === 'Cosmetics' && (
              <>
                <input
                  className="input"
                  type="date"
                  title="Optional Expiry Date (Alerts 30-60 days early)"
                  value={newExpiryDate}
                  onChange={(e) => setNewExpiryDate(e.target.value)}
                  style={{ width: '150px' }}
                />
                <input
                  className="input input-small"
                  type="text"
                  placeholder="Batch #"
                  title="Optional Cosmetics Batch / Lot Code"
                  value={newBatchCode}
                  onChange={(e) => setNewBatchCode(e.target.value)}
                />
              </>
            )}
            <button type="submit" className="btn btn-primary">
              + Add Item
            </button>
          </form>
        )}

        {/* Filter & Search Toolbar */}
        <div className="toolbar">
          <div className="filter-group">
            {[
              { key: 'All', stock: allInStock },
              { key: 'Electronics', stock: electronicsInStock },
              { key: 'Cosmetics', stock: cosmeticsInStock },
            ].map(({ key, stock }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilterCategory(key);
                  setFilterExpiringOnly(false);
                }}
                className={`btn-filter ${
                  !filterExpiringOnly && filterCategory === key ? 'active' : ''
                }`}
              >
                {key} ({stock})
              </button>
            ))}

            {expiringAlertCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterExpiringOnly((prev) => !prev)}
                className={`btn-filter ${filterExpiringOnly ? 'active' : ''}`}
                style={
                  filterExpiringOnly
                    ? undefined
                    : {
                        backgroundColor: '#ffedd5',
                        color: '#c2410c',
                        borderColor: '#fdba74',
                        fontWeight: 600,
                      }
                }
              >
                Expiry Alerts ({expiringAlertCount})
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <input
              className="input input-search"
              type="text"
              placeholder="Search items..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Multi-Item Cash Cart & Change Calculator */}
        {(cart.length > 0 || lastCompletedSale) && (
          <section
            style={{
              backgroundColor: '#ffffff',
              border: '1px solid #d1d5db',
              borderRadius: '12px',
              padding: '16px 20px',
              marginBottom: '18px',
              boxShadow: '0 2px 8px rgba(15, 23, 42, 0.06)',
            }}
          >
            {cart.length > 0 ? (
              <>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '12px',
                  }}
                >
                  <div>
                    <h2 style={{ margin: 0, fontSize: '1.08rem' }}>
                      Cash Cart ({cartItemCount}{' '}
                      {cartItemCount === 1 ? 'item' : 'items'})
                    </h2>
                    <span className="shop-subtitle">
                      Add multiple items and enter cash received to calculate
                      change due
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={handleClearCart}
                    disabled={isCheckingOut}
                  >
                    Clear Cart
                  </button>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px',
                    marginBottom: '14px',
                  }}
                >
                  {cart.map((item) => (
                    <div
                      key={item.pid}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px',
                        padding: '8px 12px',
                        backgroundColor: '#f8fafc',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0',
                      }}
                    >
                      <div style={{ minWidth: '160px', flex: '1 1 180px' }}>
                        <strong>{item.name}</strong>{' '}
                        <span className="shop-subtitle">
                          (${item.price.toFixed(2)} each)
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px',
                        }}
                      >
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleUpdateCartQty(item.pid, -1)}
                          disabled={isCheckingOut}
                        >
                          -
                        </button>
                        <strong
                          style={{ minWidth: '24px', textAlign: 'center' }}
                        >
                          {item.quantity}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleUpdateCartQty(item.pid, 1)}
                          disabled={isCheckingOut}
                        >
                          +
                        </button>
                        <strong
                          style={{
                            minWidth: '80px',
                            textAlign: 'right',
                            color: '#047857',
                          }}
                        >
                          ${(item.price * item.quantity).toFixed(2)}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger-outline"
                          onClick={() => handleRemoveFromCart(item.pid)}
                          disabled={isCheckingOut}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Totals & Change Calculator Row */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-end',
                    flexWrap: 'wrap',
                    gap: '14px',
                    paddingTop: '12px',
                    borderTop: '1px solid #e5e7eb',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'flex-end',
                      gap: '12px',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontSize: '0.78rem',
                          color: '#6b7280',
                          marginBottom: '4px',
                        }}
                      >
                        Cart Total
                      </div>
                      <strong
                        style={{
                          fontSize: '1.35rem',
                          color: '#111827',
                        }}
                      >
                        ${cartTotal.toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <label
                        htmlFor="cash-received-input"
                        style={{
                          display: 'block',
                          fontSize: '0.78rem',
                          color: '#6b7280',
                          marginBottom: '4px',
                        }}
                      >
                        Cash Received ($)
                      </label>
                      <input
                        id="cash-received-input"
                        className="input"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={cartTotal.toFixed(2)}
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        style={{ width: '130px' }}
                        disabled={isCheckingOut}
                      />
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        gap: '6px',
                        flexWrap: 'wrap',
                      }}
                    >
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => setCashReceived(cartTotal.toFixed(2))}
                        disabled={isCheckingOut}
                      >
                        Exact
                      </button>
                      {[10, 20, 50, 100].map((bill) => (
                        <button
                          key={bill}
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => setCashReceived(String(bill))}
                          disabled={isCheckingOut}
                        >
                          ${bill}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '14px',
                      flexWrap: 'wrap',
                    }}
                  >
                    {changeDue !== null && (
                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontSize: '0.78rem',
                            color: '#6b7280',
                          }}
                        >
                          {changeDue < 0 ? 'Short By' : 'Change Due'}
                        </div>
                        <strong
                          style={{
                            fontSize: '1.3rem',
                            color: changeDue < 0 ? '#dc2626' : '#059669',
                          }}
                        >
                          ${Math.abs(changeDue).toFixed(2)}
                        </strong>
                      </div>
                    )}

                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={handleCompleteCartCheckout}
                      disabled={isCheckingOut || !isCashEnough}
                    >
                      {isCheckingOut
                        ? 'Processing Sale...'
                        : `Complete Cash Sale ($${cartTotal.toFixed(2)})`}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              lastCompletedSale && (
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                  }}
                >
                  <div>
                    <strong style={{ color: '#059669', fontSize: '1rem' }}>
                      Last Cash Sale ({lastCompletedSale.receiptNumber}) —
                      Total: ${lastCompletedSale.total.toFixed(2)} · Cash Paid:
                      ${lastCompletedSale.cashReceived.toFixed(2)} · Change Due:
                      ${lastCompletedSale.changeDue.toFixed(2)}
                    </strong>
                    <div className="shop-subtitle">
                      {lastCompletedSale.items
                        .map((i) => `${i.quantity}x ${i.name}`)
                        .join(', ')}{' '}
                      · {lastCompletedSale.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      flexWrap: 'wrap',
                    }}
                  >
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => setShowReceiptModal(true)}
                    >
                      Preview Receipt
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={handlePrintReceipt}
                    >
                      Print Receipt
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        setLastCompletedSale(null);
                        setShowReceiptModal(false);
                      }}
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              )
            )}
          </section>
        )}

        {/* Inventory Table */}
        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Category</th>
                <th>Price</th>
                {isAdmin && <th>Cost (Admin)</th>}
                <th>In Stock</th>
                <th>Sold</th>
                <th>Restocked</th>
                <th>Cash Total</th>
                <th className="actions-col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 9 : 8} className="empty-row">
                    {filterExpiringOnly
                      ? 'No items are expired or expiring within 60 days.'
                      : isAdmin
                      ? 'No items yet. Use the form above to add electronics or cosmetics manually.'
                      : 'No items in inventory yet. Ask an Admin to add items.'}
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => {
                  const pid = product.productId || String(product.id);
                  const pNameKey = normalizeName(product.name);
                  const invStats = getInventoryRecord(product);
                  const stock = invStats.stock;
                  const saleInfo = salesMap[pNameKey] || {
                    sold: 0,
                    cash: 0,
                    profit: 0,
                  };
                  const displaySold =
                    salesPeriod === 'All'
                      ? Math.max(invStats.soldCount, saleInfo.sold)
                      : saleInfo.sold;
                  const cat = getCategory(product);
                  const meta = getProductMeta(product);
                  const expiry = getExpiryStatus(meta.expiryDate);
                  const sellPriceNum = Number(product.price || 0);
                  const hasCost =
                    meta.costPrice != null &&
                    !Number.isNaN(Number(meta.costPrice));
                  const costPriceNum = hasCost ? Number(meta.costPrice) : null;
                  const unitMargin = hasCost
                    ? sellPriceNum - costPriceNum
                    : null;
                  const canAdminEdit = isAdmin && adminEditMode;
                  const isEditing = canAdminEdit && editingId === pid;
                  const isConfirmingDelete =
                    canAdminEdit && confirmDeleteId === pid;

                  return (
                    <tr
                      key={pid}
                      style={
                        expiry.rowBg
                          ? { backgroundColor: expiry.rowBg }
                          : undefined
                      }
                    >
                      <td>
                        {isEditing ? (
                          <div
                            style={{
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '6px',
                            }}
                          >
                            <input
                              className="input input-inline"
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                            {editCategory === 'Cosmetics' && (
                              <div
                                style={{
                                  display: 'flex',
                                  gap: '6px',
                                  flexWrap: 'wrap',
                                }}
                              >
                                <input
                                  className="input input-inline"
                                  type="date"
                                  title="Expiry Date"
                                  value={editExpiryDate}
                                  onChange={(e) =>
                                    setEditExpiryDate(e.target.value)
                                  }
                                  style={{ width: '140px' }}
                                />
                                <input
                                  className="input input-inline"
                                  type="text"
                                  placeholder="Batch #"
                                  value={editBatchCode}
                                  onChange={(e) =>
                                    setEditBatchCode(e.target.value)
                                  }
                                  style={{ width: '90px' }}
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <span className="item-name">{product.name}</span>
                            {(expiry.status !== 'none' || meta.batchCode) && (
                              <div
                                style={{
                                  display: 'flex',
                                  flexWrap: 'wrap',
                                  gap: '6px',
                                  marginTop: '4px',
                                }}
                              >
                                {expiry.status !== 'none' && (
                                  <span
                                    style={{
                                      fontSize: '0.74rem',
                                      fontWeight: 600,
                                      padding: '2px 7px',
                                      borderRadius: '999px',
                                      color: expiry.color,
                                      backgroundColor: expiry.bg,
                                      border: `1px solid ${expiry.border}`,
                                    }}
                                  >
                                    {expiry.label}
                                  </span>
                                )}
                                {meta.batchCode && (
                                  <span
                                    style={{
                                      fontSize: '0.74rem',
                                      padding: '2px 7px',
                                      borderRadius: '999px',
                                      color: '#475569',
                                      backgroundColor: '#f1f5f9',
                                      border: '1px solid #cbd5e1',
                                    }}
                                  >
                                    Batch: {meta.batchCode}
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <select
                            className="input input-inline"
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                          >
                            <option value="Electronics">Electronics</option>
                            <option value="Cosmetics">Cosmetics</option>
                          </select>
                        ) : (
                          <span
                            className={`badge ${
                              cat === 'Cosmetics'
                                ? 'badge-cosmetics'
                                : 'badge-electronics'
                            }`}
                          >
                            {cat}
                          </span>
                        )}
                      </td>

                      <td>
                        {isEditing ? (
                          <input
                            className="input input-inline input-price-inline"
                            type="number"
                            step="0.01"
                            min="0"
                            value={editPrice}
                            onChange={(e) => setEditPrice(e.target.value)}
                          />
                        ) : (
                          `$${sellPriceNum.toFixed(2)}`
                        )}
                      </td>

                      {isAdmin && (
                        <td>
                          {isEditing ? (
                            <input
                              className="input input-inline input-price-inline"
                              type="number"
                              step="0.01"
                              min="0"
                              placeholder="Cost"
                              value={editCostPrice}
                              onChange={(e) => setEditCostPrice(e.target.value)}
                            />
                          ) : hasCost ? (
                            <div>
                              <div>${costPriceNum.toFixed(2)}</div>
                              <div
                                style={{
                                  fontSize: '0.74rem',
                                  color:
                                    unitMargin >= 0 ? '#1d4ed8' : '#dc2626',
                                }}
                              >
                                {unitMargin >= 0 ? '+' : '-'}$
                                {Math.abs(unitMargin).toFixed(2)}/ea
                              </div>
                            </div>
                          ) : (
                            <span className="shop-subtitle">—</span>
                          )}
                        </td>
                      )}

                      <td>
                        <span
                          className={`stock-count ${
                            stock === 0
                              ? 'stock-out'
                              : stock <= 3
                              ? 'stock-low'
                              : 'stock-ok'
                          }`}
                        >
                          {stock}
                        </span>
                      </td>

                      <td>{displaySold}</td>
                      <td>{invStats.restockedCount}</td>
                      <td className="cash-cell">
                        ${saleInfo.cash.toFixed(2)}
                      </td>

                      <td>
                        <div
                          className="row-actions"
                          style={{ alignItems: 'center' }}
                        >
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => handleSaveEdit(product)}
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={cancelEditing}
                              >
                                Cancel
                              </button>
                            </>
                          ) : isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteProduct(product)}
                              >
                                Confirm
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                onClick={() => handleAddToCart(product)}
                                disabled={
                                  stock <= 0 ||
                                  (cartQtyByPid[pid] || 0) >= stock
                                }
                              >
                                {cartQtyByPid[pid]
                                  ? `Add Cart (${cartQtyByPid[pid]})`
                                  : 'Add Cart'}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => handleCashSale(product, 1)}
                                disabled={stock <= 0}
                              >
                                - Sell 1
                              </button>
                              {isAdmin && (
                                <button
                                  type="button"
                                  className="btn btn-sm btn-info"
                                  onClick={() => handleRestock(product, 1)}
                                >
                                  + Restock
                                </button>
                              )}
                              <span
                                className={`stock-count ${
                                  stock === 0
                                    ? 'stock-out'
                                    : stock <= 3
                                    ? 'stock-low'
                                    : 'stock-ok'
                                }`}
                                style={{
                                  padding: '4px 10px',
                                  borderRadius: '999px',
                                  backgroundColor: '#f3f4f6',
                                  fontSize: '0.82rem',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                In Stock: {stock}
                              </span>
                              {canAdminEdit && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => startEditing(product)}
                                  >
                                    Edit
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger-outline"
                                    onClick={() => setConfirmDeleteId(pid)}
                                  >
                                    Remove
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="shop-footer">
          &copy; 2026 Fridom Araya &middot; Sabina Shop. All rights reserved.
        </footer>
      </div>

      {/* On-Screen Receipt Preview Modal */}
      {showReceiptModal && lastCompletedSale && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 1000,
          }}
          onClick={() => setShowReceiptModal(false)}
        >
          <div
            style={{
              backgroundColor: '#ffffff',
              borderRadius: '12px',
              padding: '20px',
              width: '100%',
              maxWidth: '340px',
              maxHeight: '90vh',
              overflowY: 'auto',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.25)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {renderReceiptBody(lastCompletedSale)}

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '16px',
                paddingTop: '12px',
                borderTop: '1px solid #e5e7eb',
              }}
            >
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setShowReceiptModal(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handlePrintReceipt}
              >
                Print Receipt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Offline Printable Receipt Container (visible only when printing) */}
      {lastCompletedSale && (
        <div id="sabina-printable-receipt" className="sabina-print-only">
          {renderReceiptBody(lastCompletedSale)}
        </div>
      )}
    </div>
  );
}

// =============================================================================
// Helper Functions
// =============================================================================

function normalizeName(name) {
  return String(name || '')
    .trim()
    .toLowerCase();
}

function getOrderKey(order) {
  if (!order) return '';
  if (order.id != null) return String(order.id);
  if (order.orderId != null) return String(order.orderId);
  return `${normalizeName(order.productName)}-${order.quantity || 0}-${
    order.price || 0
  }`;
}

function toConsistentProductId(name) {
  return normalizeName(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function checkIsAdmin(jwt, username) {
  if (ADMIN_USERS.includes(normalizeName(username))) return true;
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length < 2) return false;
    const payload = JSON.parse(
      atob(parts[1].replace(/-/g, '+').replace(/_/g, '/'))
    );
    const role = String(
      payload.role || payload.roles || payload.authority || ''
    ).toUpperCase();
    const sub = normalizeName(payload.sub || '');
    return role.includes('ADMIN') || ADMIN_USERS.includes(sub);
  } catch {
    return false;
  }
}

function loadSavedCategories() {
  try {
    const raw = localStorage.getItem(CATEGORY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveCategoryLocally(productId, category) {
  try {
    const existing = loadSavedCategories();
    existing[productId] = category;
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

function removeCategoryLocally(productId) {
  try {
    const existing = loadSavedCategories();
    delete existing[String(productId)];
    localStorage.setItem(CATEGORY_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

function loadLocalSalesLog() {
  try {
    const raw = localStorage.getItem(LOCAL_SALES_LOG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalSaleEntry(entry) {
  try {
    const existing = loadLocalSalesLog();
    const updated = [...existing, entry];
    localStorage.setItem(LOCAL_SALES_LOG_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return loadLocalSalesLog();
  }
}

function formatSaleTime(dateObj) {
  if (!dateObj || Number.isNaN(dateObj.getTime())) return '--:--';
  return dateObj.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function loadItemMeta() {
  try {
    const raw = localStorage.getItem(ITEM_META_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveItemMetaLocally(productId, patch) {
  try {
    const existing = loadItemMeta();
    existing[String(productId)] = {
      ...(existing[String(productId)] || {}),
      ...patch,
    };
    localStorage.setItem(ITEM_META_STORAGE_KEY, JSON.stringify(existing));
    return existing;
  } catch {
    return loadItemMeta();
  }
}

function removeItemMetaLocally(productId) {
  try {
    const existing = loadItemMeta();
    delete existing[String(productId)];
    localStorage.setItem(ITEM_META_STORAGE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

function loadOrderTimestamps() {
  try {
    const raw = localStorage.getItem(ORDER_TIMESTAMPS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function saveOrderTimestampLocally(orderKey, isoString) {
  try {
    const existing = loadOrderTimestamps();
    existing[String(orderKey)] = isoString;
    localStorage.setItem(ORDER_TIMESTAMPS_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage errors
  }
}

function generateReceiptNumber(dateObj = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const y = dateObj.getFullYear();
  const m = pad(dateObj.getMonth() + 1);
  const d = pad(dateObj.getDate());
  const hh = pad(dateObj.getHours());
  const mm = pad(dateObj.getMinutes());
  const ss = pad(dateObj.getSeconds());
  return `SB-${y}${m}${d}-${hh}${mm}${ss}`;
}