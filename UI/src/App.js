import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';

// =============================================================================
// SABINA SHOP — COMPLETE SINGLE-FILE FRONTEND (UI/src/App.js)
// Features:
//   - Offline Split Electronics & Cosmetics SVG Login Artwork
//     (phones, washing machine, cables, perfume, lipstick, wig)
//   - Bilingual UI: English (EN) & Tigrinya (ትግርኛ)
//   - Role-Based Access: Admin & Employee (+ Change Login Modal)
//   - Product/Inventory/Order sync via API Gateway (local MySQL backend)
//   - USB/Bluetooth HID Barcode Scanner + Manual Entry + Offline Camera Scanner
//     for BOTH Checkout (+1 to cart) and Register/Edit (duplicate check)
//   - Cash Cart with % Off / $ Off Discounts, Cash Received, Change Due
//   - Quick Restock (+N) & Damaged/Expired Write-Off Modal (no cash sale created)
//   - Cosmetics Expiry Alerts & Batch Tracking
//   - Low Stock (<= 3) Shopping List Modal
//   - Printable Receipt Preview Modal & Void/Return History
//   - Copyright © 2026 Freedom Araya
// =============================================================================

// Guard process.env so this file runs safely in both CRA Docker builds and esbuild previews
const API_BASE =
  (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_URL) ||
  `${window.location.protocol}//${window.location.hostname}:8082`;

const STORAGE_KEYS = {
  TOKEN: 'sabina_token',
  USER: 'sabina_user',
  ROLE: 'sabina_role',
  LANG: 'sabina_lang',
  META: 'sabina_item_meta_v1',
  SALES: 'sabina_sales_history_v1',
  WRITEOFFS: 'sabina_writeoffs_v1',
  LOCAL_CREDS: 'sabina_local_creds_v1',
};

// -----------------------------------------------------------------------------
// Embedded CSS (keeps UI/src/App.js 100% self-contained with zero CSS imports)
// -----------------------------------------------------------------------------
const APP_STYLES = `
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    color: #0f172a;
    background-color: #f1f5f9;
  }

  /* Language Toggle */
  .lang-toggle {
    display: inline-flex;
    align-items: center;
    border: 1px solid #cbd5e1;
    border-radius: 999px;
    padding: 2px;
    background: #f8fafc;
    gap: 2px;
  }
  .lang-toggle-btn {
    border: none;
    background: transparent;
    color: #334155;
    font-size: 12px;
    font-weight: 700;
    padding: 5px 10px;
    border-radius: 999px;
    cursor: pointer;
    line-height: 1.1;
  }
  .lang-toggle-btn.active { background: #0f172a; color: #ffffff; }

  /* Login View */
  .login-page {
    position: relative;
    min-height: 100vh;
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 24px 16px;
    overflow: hidden;
    background-color: #0f172a;
  }
  .login-bg-art {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    z-index: 0;
    pointer-events: none;
  }
  .login-bg-overlay {
    position: fixed;
    inset: 0;
    z-index: 1;
    background: radial-gradient(circle at center, rgba(15, 23, 42, 0.14) 0%, rgba(15, 23, 42, 0.48) 100%);
    pointer-events: none;
  }
  .login-card {
    position: relative;
    z-index: 2;
    width: 100%;
    max-width: 420px;
    background: rgba(255, 255, 255, 0.96);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.65);
    border-radius: 14px;
    padding: 28px 26px 22px;
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.5);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .login-top-row { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .login-brand-pill {
    align-self: flex-start;
    background: #eef2ff;
    color: #3730a3;
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
  }
  .login-title { margin: 4px 0 0; font-size: 26px; color: #0f172a; }
  .login-subtitle { margin: 0 0 6px; color: #475569; font-size: 14px; }
  .login-footer-note {
    margin-top: 8px;
    padding-top: 10px;
    border-top: 1px solid #e2e8f0;
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    color: #64748b;
  }
  .login-copyright { text-align: center; font-size: 11px; color: #94a3b8; margin-top: 2px; }

  /* Dashboard Layout */
  .shop-page { min-height: 100vh; background: #f1f5f9; padding: 24px 16px 40px; }
  .shop-container { max-width: 1320px; margin: 0 auto; }
  .shop-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 16px;
  }
  .shop-title { margin: 0; font-size: 26px; color: #0f172a; }
  .shop-subtitle { margin: 2px 0 0; color: #475569; font-size: 13px; }
  .header-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }

  /* Summary Cards */
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(185px, 1fr));
    gap: 12px;
    margin-bottom: 16px;
  }
  .summary-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px 16px;
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .summary-card--clickable { cursor: pointer; transition: border-color 0.15s ease; }
  .summary-card--clickable:hover { border-color: #2563eb; }
  .summary-label { font-size: 12px; color: #64748b; font-weight: 600; }
  .summary-value { font-size: 24px; color: #0f172a; }
  .summary-sub { font-size: 11px; color: #64748b; }

  /* Form Inputs & Buttons */
  .field-label { font-size: 13px; font-weight: 600; color: #334155; }
  .input, .select {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 9px 12px;
    font-size: 14px;
    background: #ffffff;
    color: #0f172a;
  }
  .input:focus, .select:focus { outline: 2px solid #93c5fd; border-color: #2563eb; }
  .input-full { width: 100%; }
  .input-name { flex: 1.4 1 180px; }
  .input-small { width: 110px; }
  .input-expiry { width: 145px; }
  .input-barcode { width: 170px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  .input-search { width: 260px; max-width: 100%; }
  .input-inline { padding: 6px 8px; font-size: 13px; }
  .input-edit-barcode { width: 145px; font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
  .input-edit-date { width: 140px; }
  .input-edit-batch { width: 100px; }

  .btn {
    border: none;
    border-radius: 8px;
    padding: 9px 14px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
  }
  .btn:disabled { opacity: 0.55; cursor: not-allowed; }
  .btn-sm { padding: 6px 10px; font-size: 12px; }
  .btn-full { width: 100%; margin-top: 6px; }
  .btn-primary { background: #2563eb; color: #ffffff; }
  .btn-secondary { background: #e2e8f0; color: #0f172a; }
  .btn-success { background: #059669; color: #ffffff; }
  .btn-warning { background: #d97706; color: #ffffff; }
  .btn-danger { background: #dc2626; color: #ffffff; }
  .btn-scanner-tool { background: #1e293b; color: #f8fafc; border: 1px solid #334155; }

  /* Add Item Form */
  .add-form {
    display: flex;
    gap: 8px;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px;
    margin-bottom: 14px;
    align-items: center;
  }
  .add-form-wrap { flex-wrap: wrap; }

  /* Scanner Bar */
  .scanner-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    background: #0f172a;
    color: #f8fafc;
    border-radius: 12px;
    padding: 10px 14px;
    margin-bottom: 14px;
  }
  .scanner-status { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; font-size: 13px; font-weight: 600; }
  .scanner-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.25);
    flex-shrink: 0;
  }
  .scanner-last {
    font-size: 12px;
    font-weight: 600;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(148, 163, 184, 0.2);
    color: #e2e8f0;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .scanner-last--error { background: rgba(239, 68, 68, 0.25); color: #fecaca; }
  .scanner-last--ok { background: rgba(34, 197, 94, 0.22); color: #bbf7d0; }
  .scanner-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .scanner-mode-group {
    display: inline-flex;
    background: #1e293b;
    border: 1px solid #334155;
    border-radius: 999px;
    padding: 2px;
    gap: 2px;
  }
  .scanner-mode-btn {
    border: none;
    background: transparent;
    color: #cbd5e1;
    font-size: 12px;
    font-weight: 700;
    padding: 5px 10px;
    border-radius: 999px;
    cursor: pointer;
  }
  .scanner-mode-btn.active { background: #2563eb; color: #ffffff; }
  .scanner-mode-btn.active-register { background: #0284c7; color: #ffffff; }
  .scanner-form { display: flex; align-items: center; gap: 6px; }
  .input-scanner {
    width: 210px;
    padding: 7px 10px;
    font-size: 13px;
    border: 1px solid #334155;
    background: #1e293b;
    color: #f8fafc;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .input-scanner::placeholder { color: #94a3b8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }

  /* Toolbar & Filters */
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }
  .toolbar-right { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
  .filter-group { display: flex; flex-wrap: wrap; gap: 6px; }
  .btn-filter {
    border: 1px solid #cbd5e1;
    background: #ffffff;
    color: #334155;
    border-radius: 999px;
    padding: 6px 12px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
  }
  .btn-filter.active { background: #0f172a; color: #ffffff; border-color: #0f172a; }

  /* Banners & Toasts */
  .toast {
    margin-bottom: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
  }
  .error-banner {
    margin-bottom: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
  }

  /* Cash Cart Box */
  .cart-panel {
    background: #eff6ff;
    border: 1px solid #93c5fd;
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 14px;
  }
  .cart-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px; }
  .cart-items { display: flex; flex-direction: column; gap: 8px; margin-bottom: 12px; }
  .cart-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
    background: #ffffff;
    border: 1px solid #dbeafe;
    border-radius: 8px;
    padding: 8px 12px;
    font-size: 13px;
  }
  .cart-checkout-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    padding-top: 10px;
    border-top: 1px solid #bfdbfe;
  }
  .cart-metrics { display: flex; flex-wrap: wrap; align-items: center; gap: 12px; font-size: 13px; }
  .inline-group { display: inline-flex; align-items: center; gap: 6px; }

  /* Table */
  .table-wrapper {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    overflow-x: auto;
    margin-bottom: 18px;
  }
  .inventory-table { width: 100%; border-collapse: collapse; font-size: 14px; }
  .inventory-table th, .inventory-table td {
    padding: 11px 12px;
    border-bottom: 1px solid #f1f5f9;
    text-align: left;
    vertical-align: middle;
  }
  .inventory-table th {
    background: #f8fafc;
    color: #475569;
    font-size: 12px;
    text-transform: uppercase;
    letter-spacing: 0.03em;
  }
  .row-expired { background: #fef2f2; }
  .item-name { font-weight: 700; color: #0f172a; }
  .meta-tags { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 4px; }
  .barcode-pill {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 999px;
    background: #e0f2fe;
    color: #075985;
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  }
  .batch-pill { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 999px; background: #eef2ff; color: #3730a3; }
  .expiry-pill { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; }
  .expiry-pill--expired { background: #fee2e2; color: #b91c1c; }
  .expiry-pill--soon { background: #fef3c7; color: #b45309; }
  .expiry-pill--ok { background: #dcfce7; color: #166534; }
  .edit-stack { display: flex; flex-direction: column; gap: 6px; }
  .edit-subrow { display: flex; flex-wrap: wrap; gap: 6px; }
  .stock-ok { color: #047857; font-weight: 700; }
  .stock-low { color: #b45309; font-weight: 700; }
  .stock-out { color: #dc2626; font-weight: 700; }
  .action-group { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }

  .section-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    padding: 14px 16px;
    margin-bottom: 16px;
  }
  .section-title { margin: 0 0 10px; font-size: 16px; color: #0f172a; }
  .void-badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 999px;
    background: #fee2e2;
    color: #b91c1c;
    font-size: 11px;
    font-weight: 700;
    margin-left: 6px;
  }

  /* Modals */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .modal-card {
    width: 100%;
    max-width: 460px;
    background: #ffffff;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 24px 60px rgba(2, 6, 23, 0.35);
    display: flex;
    flex-direction: column;
    gap: 12px;
    max-height: 90vh;
    overflow-y: auto;
  }
  .modal-card--wide { max-width: 620px; }
  .modal-card--receipt { max-width: 400px; }
  .modal-header { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
  .modal-title { margin: 0; font-size: 18px; color: #0f172a; }
  .modal-footer { display: flex; justify-content: flex-end; gap: 8px; padding-top: 8px; border-top: 1px solid #e2e8f0; }

  /* Camera Preview */
  .camera-preview-box {
    position: relative;
    width: 100%;
    background: #020617;
    border-radius: 10px;
    overflow: hidden;
    aspect-ratio: 4 / 3;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .camera-video { width: 100%; height: 100%; object-fit: cover; }
  .camera-target-box {
    position: absolute;
    width: 72%;
    height: 36%;
    border: 2px solid #38bdf8;
    border-radius: 8px;
    box-shadow: 0 0 0 999px rgba(2, 6, 23, 0.35);
    pointer-events: none;
  }

  /* Printable Receipt */
  .receipt-box {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 12px;
    background: #f8fafc;
    border: 1px dashed #94a3b8;
    border-radius: 8px;
    padding: 14px;
    color: #0f172a;
    line-height: 1.5;
  }
  .receipt-line { display: flex; justify-content: space-between; gap: 8px; }
  .receipt-divider { border-top: 1px dashed #94a3b8; margin: 8px 0; }
  .shop-footer { text-align: center; font-size: 12px; color: #64748b; margin-top: 16px; }
  .sabina-print-only { display: none; }

  /* Error Boundary Fallback */
  .error-fallback {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f1f5f9;
    padding: 24px;
  }
  .error-fallback-card {
    max-width: 440px;
    width: 100%;
    background: #ffffff;
    border: 1px solid #fecaca;
    border-radius: 14px;
    padding: 24px;
    box-shadow: 0 12px 30px rgba(15, 23, 42, 0.08);
    text-align: center;
  }

  @media print {
    body * { visibility: hidden; }
    #sabina-printable-receipt, #sabina-printable-receipt * { visibility: visible; }
    #sabina-printable-receipt {
      display: block !important;
      position: fixed;
      inset: 0;
      width: 80mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 10px;
    }
  }
`;

// -----------------------------------------------------------------------------
// Bilingual Text Dictionary (EN / ትግርኛ)
// -----------------------------------------------------------------------------
const TRANSLATIONS = {
  en: {
    brandPill: 'Electronics & Cosmetics',
    shopTitle: 'Sabina Shop',
    loginSubtitle: 'Sign in to open your offline cash counter & inventory',
    admin: 'Admin',
    employee: 'Employee',
    username: 'Username',
    password: 'Password',
    signIn: 'Sign In',
    signingIn: 'Signing In...',
    offlineReady: '100% Offline Ready',
    mysqlSync: 'Local MySQL Sync',
    copyright: '© 2026 Freedom Araya. All rights reserved.',
    refresh: 'Refresh',
    changeLogin: 'Change Login',
    lowStockList: 'Low Stock List',
    signOut: 'Sign Out',
    todaysCash: "Today's Cash Drawer",
    todaysProfit: "Today's Net Profit",
    totalItems: 'Total Items',
    lowStockLabel: 'Low Stock (<= 3)',
    expiryAlerts: 'Expiry Alerts',
    itemNamePlaceholder: 'Item name',
    pricePlaceholder: 'Price $',
    costPlaceholder: 'Cost $',
    qtyPlaceholder: 'Qty',
    batchPlaceholder: 'Batch #',
    batchLabel: 'Batch',
    addItemBtn: '+ Add Item',
    searchPlaceholder: 'Search name, batch, or barcode...',
    all: 'All',
    electronics: 'Electronics',
    cosmetics: 'Cosmetics',
    expiringFilter: 'Expiring / Expired',
    cashCart: 'Cash Cart',
    clearCart: 'Clear Cart',
    subtotal: 'Subtotal',
    discount: 'Discount',
    total: 'Total',
    cashReceived: 'Cash Received ($)',
    changeDue: 'Change Due',
    completeSale: 'Complete Cash Sale',
    addCart: 'Add Cart',
    restock: '+ Restock',
    writeOff: 'Damaged / Exp',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    confirmDelete: 'Confirm?',
    recentSales: 'Recent Cash Sales',
    writeOffLog: 'Damaged / Expired Write-Off Log',
    receipt: 'Receipt',
    printReceipt: 'Print Receipt',
    voidReturn: 'Void / Return',
    close: 'Close',
    receiptElectronicsNote: 'Electronics: Keep receipt for warranty service.',
    receiptCosmeticsNote: 'Cosmetics: Final sale once opened.',
    staff: 'Staff',
    barcodePlaceholder: 'Barcode (optional)',
    barcodeLabel: 'Barcode',
    scannerReady: 'Scanner Ready',
    scanModeCheckout: 'Checkout',
    scanModeRegister: 'Register',
    scanInputPlaceholder: 'Scan or type barcode...',
    scanBtn: 'Scan',
    cameraScan: 'Camera',
    soundOn: 'Beep On',
    soundOff: 'Muted',
    cameraModalTitle: 'Camera Barcode Scanner',
    cameraHint: 'Point your camera at a barcode to scan automatically.',
    cameraUnsupported:
      'Live camera barcode detection is not supported in this browser. Use Chrome/Edge, a USB/Bluetooth barcode scanner, or type the barcode manually.',
  },
  ti: {
    brandPill: 'ኤሌክትሮኒክስን ኮስሜቲክስን',
    shopTitle: 'ሳቢና ሾፕ',
    loginSubtitle: 'ናይ ድኳን መሸጣን ንብረትን ንምኽፋት እተዉ',
    admin: 'ኣመሓዳሪ',
    employee: 'ሰራሕተኛ',
    username: 'ስም ተጠቃሚ',
    password: 'መሕለፊ ቃል',
    signIn: 'እተዉ',
    signingIn: 'ይኣቱ ኣሎ...',
    offlineReady: '100% ብዘይ ኢንተርኔት',
    mysqlSync: 'ሎካል MySQL ሲንክ',
    copyright: '© 2026 Freedom Araya. All rights reserved.',
    refresh: 'ኣሐድስ',
    changeLogin: 'መእተዊ ቀይር',
    lowStockList: 'ዝወሓደ ንብረት',
    signOut: 'ውጻእ',
    todaysCash: 'ናይ ሎሚ ገንዘብ',
    todaysProfit: 'ናይ ሎሚ መኽሰብ',
    totalItems: 'ጠቕላላ ኣቑሑት',
    lowStockLabel: 'ዝወሓደ (<= 3)',
    expiryAlerts: 'መጠንቀቕታ ግዜ ምውዳእ',
    itemNamePlaceholder: 'ስም ኣቑሑት',
    pricePlaceholder: 'ዋጋ $',
    costPlaceholder: 'ዋጋ መግዝኢ $',
    qtyPlaceholder: 'ብዝሒ',
    batchPlaceholder: 'ባች #',
    batchLabel: 'ባች',
    addItemBtn: '+ ኣቑሑት ወስኽ',
    searchPlaceholder: 'ስም፣ ባች ወይ ባርኮድ ድለ...',
    all: 'ኩሉ',
    electronics: 'ኤሌክትሮኒክስ',
    cosmetics: 'ኮስሜቲክስ',
    expiringFilter: 'ግዜኡ ዝቐረበ / ዝወደቐ',
    cashCart: 'ካርት መሸጣ',
    clearCart: 'ኣጽሪ',
    subtotal: 'ንኡስ ድምር',
    discount: 'ቅናሽ',
    total: 'ድምር',
    cashReceived: 'ዝተቐበልካዮ ($)',
    changeDue: 'ምላሽ',
    completeSale: 'መሸጣ ወድእ',
    addCart: 'ናብ ካርት',
    restock: '+ ወስኽ',
    writeOff: 'ዝተበላሸወ / ዝወደቐ',
    edit: 'ኣርም',
    save: 'ዓቅብ',
    cancel: 'ኣትርፍ',
    delete: 'ደምስስ',
    confirmDelete: 'ርግጸኛ?',
    recentSales: 'ናይ ቀረባ መሸጣታት',
    writeOffLog: 'ዝተበላሸወ / ዝወደቐ መዝገብ',
    receipt: 'ደረሰኝ',
    printReceipt: 'ደረሰኝ ሕተም',
    voidReturn: 'ሰርዝ / ምለስ',
    close: 'ዕጸው',
    receiptElectronicsNote: 'ኤሌክትሮኒክስ: ንዋራንቲ ደረሰኝ ዓቅቡ።',
    receiptCosmeticsNote: 'ኮስሜቲክስ: ምስ ተኸፍተ ኣይምለስን።',
    staff: 'ሰራሕተኛ',
    barcodePlaceholder: 'ባርኮድ (ኣማራጺ)',
    barcodeLabel: 'ባርኮድ',
    scannerReady: 'ስካነር ድሉው',
    scanModeCheckout: 'መሸጣ',
    scanModeRegister: 'ምዝገባ',
    scanInputPlaceholder: 'ባርኮድ ስካን ወይ ጽሓፍ...',
    scanBtn: 'ስካን',
    cameraScan: 'ካሜራ',
    soundOn: 'ድምጺ ክፉት',
    soundOff: 'ድምጺ ዕጹው',
    cameraModalTitle: 'ካሜራ ባርኮድ ስካነር',
    cameraHint: 'ባርኮድ ኣብ ቅድሚ ካሜራ ኣርኢ።',
    cameraUnsupported:
      'እዚ ብራውዘር ካሜራ ስካነር ኣይድግፍን። USB/Bluetooth ስካነር ወይ ብኢድ ምእታው ተጠቐም።',
  },
};

// -----------------------------------------------------------------------------
// Helper Functions
// -----------------------------------------------------------------------------
function normalizeName(str) {
  return String(str || '').trim().toLowerCase();
}

function toConsistentProductId(name) {
  return String(name || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function safeReadJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

function saveItemMetaLocally(productId, entry) {
  const existing = safeReadJson(STORAGE_KEYS.META, {});
  const updated = {
    ...existing,
    [productId]: { ...(existing[productId] || {}), ...entry },
  };
  safeWriteJson(STORAGE_KEYS.META, updated);
  return updated;
}

function getCategory(product) {
  const cat = String(product?.category || product?.description || '').toLowerCase();
  return cat.includes('cosmetic') ? 'Cosmetics' : 'Electronics';
}

function getExpiryStatus(expiryDate) {
  if (!expiryDate) return { status: 'none', label: '' };
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const target = new Date(`${expiryDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return { status: 'none', label: '' };
    const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
    if (diffDays < 0) return { status: 'expired', label: `Expired (${expiryDate})` };
    if (diffDays <= 30) return { status: 'soon', label: `Exp in ${diffDays}d` };
    return { status: 'ok', label: `Exp ${expiryDate}` };
  } catch {
    return { status: 'none', label: '' };
  }
}

function decodeJwtPayload(jwtToken) {
  try {
    const parts = String(jwtToken || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

function getDefaultLocalCreds() {
  return safeReadJson(STORAGE_KEYS.LOCAL_CREDS, {
    admin: { username: 'Fridom', password: 'password123' },
    employee: { username: 'employee', password: 'emp123' },
  });
}

// -----------------------------------------------------------------------------
// Offline Split Background Artwork (Electronics & Cosmetics)
// -----------------------------------------------------------------------------
function LoginBackgroundArt() {
  return (
    <svg
      className="login-bg-art"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Sabina Shop Electronics (phones, washing machine, cables) and Cosmetics (perfume, lipstick, wig) background"
    >
      <defs>
        <linearGradient id="fullSplitBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#061f36" />
          <stop offset="48%" stopColor="#171738" />
          <stop offset="100%" stopColor="#450a26" />
        </linearGradient>
        <radialGradient id="cyanGlow" cx="20%" cy="48%" r="44%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pinkGlow" cx="80%" cy="50%" r="44%">
          <stop offset="0%" stopColor="#f472b6" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#f472b6" stopOpacity="0" />
        </radialGradient>
        <filter id="studioShadow" x="-15%" y="-15%" width="130%" height="135%">
          <feDropShadow dx="0" dy="14" stdDeviation="12" floodColor="#020617" floodOpacity="0.48" />
        </filter>
        <linearGradient id="phoneTitanium" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#64748b" />
          <stop offset="50%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="phoneBackGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#334155" />
          <stop offset="45%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="phoneOled" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="45%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <radialGradient id="cameraLens" cx="35%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="40%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id="washerBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="washerChrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="35%" stopColor="#94a3b8" />
          <stop offset="65%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <radialGradient id="washerDrum" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
        <linearGradient id="cableMetal" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cbd5e1" />
          <stop offset="50%" stopColor="#f8fafc" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
        <linearGradient id="perfumeGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
          <stop offset="30%" stopColor="#fce7f3" stopOpacity="0.88" />
          <stop offset="100%" stopColor="#f472b6" stopOpacity="0.82" />
        </linearGradient>
        <linearGradient id="perfumeLiquid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fda4af" />
          <stop offset="55%" stopColor="#ec4899" />
          <stop offset="100%" stopColor="#9d174d" />
        </linearGradient>
        <linearGradient id="goldMetallic" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#b45309" />
          <stop offset="30%" stopColor="#fde68a" />
          <stop offset="65%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="lipstickRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9f1239" />
          <stop offset="38%" stopColor="#f43f5e" />
          <stop offset="65%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <linearGradient id="lipstickTube" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="35%" stopColor="#334155" />
          <stop offset="70%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
        <linearGradient id="wigHairBase" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stopColor="#451a03" />
          <stop offset="35%" stopColor="#291206" />
          <stop offset="70%" stopColor="#1c0d07" />
          <stop offset="100%" stopColor="#0c0705" />
        </linearGradient>
        <linearGradient id="wigHighlight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b45309" stopOpacity="0.72" />
          <stop offset="50%" stopColor="#f59e0b" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#78350f" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="mannequinHead" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fde8d7" />
          <stop offset="100%" stopColor="#d6a584" />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#fullSplitBg)" />
      <rect width="1440" height="900" fill="url(#cyanGlow)" />
      <rect width="1440" height="900" fill="url(#pinkGlow)" />
      <circle cx="240" cy="450" r="320" fill="none" stroke="#38bdf8" strokeOpacity="0.12" strokeWidth="2" />
      <circle cx="1200" cy="450" r="320" fill="none" stroke="#f472b6" strokeOpacity="0.12" strokeWidth="2" />

      <text x="58" y="82" fill="#7dd3fc" fontSize="22" fontWeight="700" letterSpacing="4" opacity="0.88">ELECTRONICS</text>

      {/* Smartphones (rear triple-camera + front OLED) */}
      <g transform="translate(52, 114)" filter="url(#studioShadow)">
        <g transform="translate(110, 12) rotate(7)">
          <rect x="0" y="0" width="130" height="248" rx="24" fill="url(#phoneBackGlass)" stroke="#94a3b8" strokeWidth="3.5" />
          <rect x="14" y="14" width="60" height="62" rx="14" fill="#0f172a" stroke="#64748b" strokeWidth="1.8" />
          <circle cx="31" cy="30" r="11" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="31" cy="30" r="6.5" fill="url(#cameraLens)" />
          <circle cx="29" cy="28" r="2" fill="#ffffff" opacity="0.7" />
          <circle cx="31" cy="59" r="11" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="31" cy="59" r="6.5" fill="url(#cameraLens)" />
          <circle cx="29" cy="57" r="2" fill="#ffffff" opacity="0.7" />
          <circle cx="57" cy="45" r="11" fill="#1e293b" stroke="#cbd5e1" strokeWidth="2" />
          <circle cx="57" cy="45" r="6.5" fill="url(#cameraLens)" />
          <circle cx="55" cy="43" r="2" fill="#ffffff" opacity="0.7" />
          <circle cx="57" cy="24" r="4" fill="#fef08a" />
          <circle cx="57" cy="64" r="3.5" fill="#020617" stroke="#475569" strokeWidth="1" />
          <path d="M18 110 L114 48 L114 96 L18 160 Z" fill="#ffffff" opacity="0.06" />
          <circle cx="65" cy="134" r="12" fill="#94a3b8" opacity="0.28" />
        </g>
        <g transform="translate(0, 0)">
          <rect x="-3" y="54" width="3" height="22" rx="1.5" fill="#94a3b8" />
          <rect x="-3" y="84" width="3" height="32" rx="1.5" fill="#94a3b8" />
          <rect x="134" y="68" width="3" height="40" rx="1.5" fill="#94a3b8" />
          <rect x="0" y="0" width="134" height="258" rx="25" fill="url(#phoneTitanium)" stroke="#cbd5e1" strokeWidth="3" />
          <rect x="7" y="7" width="120" height="244" rx="19" fill="url(#phoneOled)" />
          <circle cx="94" cy="84" r="40" fill="#fde047" opacity="0.22" />
          <circle cx="38" cy="172" r="46" fill="#38bdf8" opacity="0.32" />
          <rect x="46" y="15" width="42" height="10" rx="5" fill="#020617" />
          <circle cx="79" cy="20" r="2.6" fill="#1e3a8a" />
          <text x="67" y="68" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="700" opacity="0.95">9:41</text>
          <rect x="26" y="82" width="82" height="10" rx="5" fill="#ffffff" opacity="0.35" />
          <rect x="19" y="198" width="20" height="20" rx="5" fill="#ffffff" opacity="0.88" />
          <rect x="45" y="198" width="20" height="20" rx="5" fill="#38bdf8" opacity="0.92" />
          <rect x="71" y="198" width="20" height="20" rx="5" fill="#34d399" opacity="0.92" />
          <rect x="97" y="198" width="20" height="20" rx="5" fill="#f472b6" opacity="0.92" />
          <rect x="44" y="238" width="46" height="4" rx="2" fill="#ffffff" opacity="0.85" />
          <path d="M12 24 L118 8 L124 72 L12 146 Z" fill="#ffffff" opacity="0.14" />
        </g>
      </g>

      {/* Front-Load Washing Machine */}
      <g transform="translate(48, 424)" filter="url(#studioShadow)">
        <rect x="22" y="346" width="24" height="10" rx="3" fill="#1e293b" />
        <rect x="214" y="346" width="24" height="10" rx="3" fill="#1e293b" />
        <rect x="0" y="0" width="260" height="348" rx="16" fill="url(#washerBody)" stroke="#94a3b8" strokeWidth="3" />
        <rect x="4" y="4" width="252" height="66" rx="12" fill="#1e293b" />
        <rect x="14" y="14" width="76" height="44" rx="6" fill="#e2e8f0" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="28" y="44" width="48" height="6" rx="3" fill="#94a3b8" />
        <circle cx="132" cy="36" r="20" fill="url(#washerChrome)" stroke="#475569" strokeWidth="2" />
        <circle cx="132" cy="36" r="13" fill="#0f172a" />
        <line x1="132" y1="24" x2="132" y2="32" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <rect x="166" y="15" width="78" height="42" rx="6" fill="#020617" stroke="#334155" strokeWidth="1.5" />
        <text x="205" y="37" textAnchor="middle" fill="#38bdf8" fontSize="16" fontWeight="700" fontFamily="monospace">0:45</text>
        <circle cx="182" cy="48" r="2.8" fill="#22c55e" />
        <circle cx="195" cy="48" r="2.8" fill="#38bdf8" />
        <circle cx="208" cy="48" r="2.8" fill="#94a3b8" />
        <circle cx="226" cy="48" r="4" fill="#ef4444" />
        <line x1="6" y1="76" x2="254" y2="76" stroke="#cbd5e1" strokeWidth="2" />
        <circle cx="130" cy="202" r="96" fill="url(#washerChrome)" stroke="#64748b" strokeWidth="3" />
        <circle cx="130" cy="202" r="80" fill="#0f172a" />
        <circle cx="130" cy="202" r="70" fill="url(#washerDrum)" />
        <circle cx="130" cy="202" r="48" fill="none" stroke="#64748b" strokeWidth="2" strokeDasharray="4 6" opacity="0.65" />
        <circle cx="130" cy="202" r="26" fill="none" stroke="#94a3b8" strokeWidth="2" strokeDasharray="3 6" opacity="0.55" />
        <path d="M90 164 L112 186" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
        <path d="M172 170 L150 190" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
        <path d="M130 256 L130 230" stroke="#cbd5e1" strokeWidth="7" strokeLinecap="round" opacity="0.45" />
        <path d="M68 220 Q100 205 130 220 T192 216 A70 70 0 0 1 68 220 Z" fill="#38bdf8" opacity="0.28" />
        <path d="M84 156 A68 68 0 0 1 174 152 Q132 178 84 156 Z" fill="#ffffff" opacity="0.24" />
        <rect x="206" y="182" width="12" height="40" rx="6" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
        <rect x="36" y="186" width="8" height="32" rx="4" fill="#64748b" />
        <rect x="188" y="308" width="52" height="24" rx="5" fill="#cbd5e1" stroke="#94a3b8" strokeWidth="1.5" />
      </g>

      {/* Coiled Braided Charging Cables */}
      <g transform="translate(320, 210)" filter="url(#studioShadow)">
        <ellipse cx="92" cy="185" rx="64" ry="86" fill="none" stroke="#0f172a" strokeWidth="15" />
        <ellipse cx="92" cy="185" rx="64" ry="86" fill="none" stroke="#38bdf8" strokeWidth="9" strokeDasharray="6 4" opacity="0.85" />
        <ellipse cx="96" cy="189" rx="52" ry="74" fill="none" stroke="#1e293b" strokeWidth="13" />
        <ellipse cx="96" cy="189" rx="52" ry="74" fill="none" stroke="#e2e8f0" strokeWidth="7" opacity="0.82" />
        <rect x="20" y="174" width="38" height="18" rx="5" fill="#0284c7" stroke="#bae6fd" strokeWidth="1.5" />
        <path d="M88 99 C88 45, 138 56, 138 14" fill="none" stroke="#0f172a" strokeWidth="13" strokeLinecap="round" />
        <path d="M88 99 C88 45, 138 56, 138 14" fill="none" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
        <g transform="translate(124, -46)">
          <rect x="8" y="48" width="12" height="16" rx="3" fill="#334155" />
          <line x1="8" y1="53" x2="20" y2="53" stroke="#94a3b8" strokeWidth="1.5" />
          <line x1="8" y1="58" x2="20" y2="58" stroke="#94a3b8" strokeWidth="1.5" />
          <rect x="3" y="20" width="22" height="30" rx="5" fill="#0f172a" stroke="#7dd3fc" strokeWidth="2" />
          <circle cx="14" cy="35" r="3.5" fill="#38bdf8" />
          <rect x="7" y="2" width="14" height="19" rx="3" fill="url(#cableMetal)" stroke="#64748b" strokeWidth="1.2" />
          <rect x="10" y="6" width="8" height="3" rx="1" fill="#475569" />
        </g>
        <path d="M112 268 C132 315, 76 335, 76 378" fill="none" stroke="#1e293b" strokeWidth="13" strokeLinecap="round" />
        <path d="M112 268 C132 315, 76 335, 76 378" fill="none" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" />
        <g transform="translate(60, 376)">
          <rect x="10" y="0" width="12" height="14" rx="3" fill="#475569" />
          <rect x="2" y="12" width="28" height="34" rx="5" fill="#f8fafc" stroke="#94a3b8" strokeWidth="2" />
          <rect x="6" y="46" width="20" height="24" rx="2" fill="url(#cableMetal)" stroke="#64748b" strokeWidth="1.5" />
          <rect x="10" y="54" width="4" height="6" rx="1" fill="#1e293b" />
          <rect x="18" y="54" width="4" height="6" rx="1" fill="#1e293b" />
        </g>
      </g>

      <text x="1165" y="82" fill="#fbcfe8" fontSize="22" fontWeight="700" letterSpacing="4" opacity="0.88">COSMETICS</text>

      {/* Faceted Perfume Bottle */}
      <g transform="translate(952, 168)" filter="url(#studioShadow)">
        <rect x="52" y="0" width="66" height="44" rx="10" fill="url(#perfumeGlass)" stroke="#ffffff" strokeWidth="2.5" />
        <rect x="66" y="8" width="14" height="28" rx="4" fill="#ffffff" opacity="0.45" />
        <rect x="64" y="44" width="42" height="22" rx="4" fill="url(#goldMetallic)" stroke="#fef08a" strokeWidth="1.2" />
        <rect x="58" y="64" width="54" height="10" rx="3" fill="url(#goldMetallic)" />
        <rect x="14" y="74" width="142" height="186" rx="26" fill="url(#perfumeGlass)" stroke="#fce7f3" strokeWidth="4" />
        <rect x="24" y="104" width="122" height="134" rx="16" fill="url(#perfumeLiquid)" opacity="0.92" />
        <ellipse cx="85" cy="105" rx="58" ry="6" fill="#ffe4e6" opacity="0.65" />
        <path d="M85 74 L85 234 Q85 240 94 242" fill="none" stroke="#ffffff" strokeWidth="2.2" opacity="0.55" />
        <rect x="40" y="132" width="90" height="72" rx="8" fill="#fffaf0" stroke="#f59e0b" strokeWidth="2" />
        <text x="85" y="160" textAnchor="middle" fill="#9d174d" fontSize="13" fontWeight="800" letterSpacing="2">SABINA</text>
        <line x1="56" y1="170" x2="114" y2="170" stroke="#f59e0b" strokeWidth="1.5" />
        <text x="85" y="186" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="600" letterSpacing="1.5">EAU DE PARFUM</text>
        <rect x="22" y="84" width="10" height="156" rx="5" fill="#ffffff" opacity="0.35" />
        <rect x="138" y="92" width="6" height="140" rx="3" fill="#ffffff" opacity="0.22" />
      </g>

      {/* Styled Wig on Boutique Stand */}
      <g transform="translate(1134, 118)" filter="url(#studioShadow)">
        <ellipse cx="136" cy="366" rx="68" ry="15" fill="url(#goldMetallic)" stroke="#fef08a" strokeWidth="1.5" />
        <rect x="128" y="294" width="16" height="72" rx="4" fill="url(#goldMetallic)" />
        <path d="M98 280 Q136 306 174 280 L158 242 L114 242 Z" fill="url(#mannequinHead)" opacity="0.92" />
        <path d="M66 130 C38 190, 26 266, 48 338 C68 352, 92 346, 104 328 L168 328 C182 348, 206 352, 224 334 C248 264, 234 186, 206 130 Z" fill="#140905" />
        <ellipse cx="136" cy="176" rx="46" ry="62" fill="url(#mannequinHead)" />
        <path d="M114 176 Q122 182 130 176" fill="none" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <path d="M142 176 Q150 182 158 176" fill="none" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
        <path d="M126 206 Q136 213 146 206" fill="none" stroke="#be185d" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        <path d="M136 44 C82 44, 52 90, 48 156 C44 220, 32 274, 54 330 C74 342, 98 318, 98 278 C98 232, 92 176, 102 134 C110 108, 124 94, 136 92 C148 94, 162 108, 170 134 C180 176, 174 232, 174 278 C174 318, 198 342, 218 330 C240 274, 228 220, 224 156 C220 90, 190 44, 136 44 Z" fill="url(#wigHairBase)" stroke="#78350f" strokeWidth="2" />
        <path d="M136 48 L136 92" stroke="#fde8d7" strokeWidth="2.5" strokeLinecap="round" opacity="0.75" />
        <path d="M108 72 C74 108, 62 182, 72 252 C76 280, 62 304, 56 320" fill="none" stroke="url(#wigHighlight)" strokeWidth="11" strokeLinecap="round" />
        <path d="M164 72 C198 108, 210 182, 200 252 C196 280, 210 304, 216 320" fill="none" stroke="url(#wigHighlight)" strokeWidth="11" strokeLinecap="round" />
        <path d="M90 120 C76 168, 86 216, 78 274" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" opacity="0.38" />
        <path d="M182 120 C196 168, 186 216, 194 274" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" opacity="0.38" />
        <path d="M122 58 C92 74, 70 118, 66 166" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
        <path d="M150 58 C180 74, 202 118, 206 166" fill="none" stroke="#fde68a" strokeWidth="2.5" strokeLinecap="round" opacity="0.3" />
      </g>

      {/* Open Lipstick + Cap */}
      <g transform="translate(1032, 520)" filter="url(#studioShadow)">
        <g transform="translate(0, 0)">
          <path d="M36 96 L36 32 C36 8, 84 4, 84 40 L84 96 Z" fill="url(#lipstickRed)" />
          <ellipse cx="60" cy="24" rx="22" ry="12" transform="rotate(-24 60 24)" fill="#fb7185" opacity="0.92" />
          <path d="M46 38 L46 90" stroke="#ffe4e6" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
          <rect x="28" y="96" width="64" height="58" rx="4" fill="url(#goldMetallic)" stroke="#fef08a" strokeWidth="1.2" />
          <rect x="38" y="102" width="10" height="46" rx="3" fill="#ffffff" opacity="0.32" />
          <rect x="20" y="152" width="80" height="150" rx="10" fill="url(#lipstickTube)" stroke="#f9a8d4" strokeWidth="2.5" />
          <rect x="20" y="160" width="80" height="8" fill="url(#goldMetallic)" />
          <rect x="32" y="176" width="10" height="114" rx="5" fill="#ffffff" opacity="0.12" />
        </g>
        <g transform="translate(142, 178) rotate(24)">
          <rect x="0" y="0" width="76" height="122" rx="10" fill="url(#lipstickTube)" stroke="#f9a8d4" strokeWidth="2.2" />
          <rect x="0" y="102" width="76" height="10" fill="url(#goldMetallic)" />
          <rect x="14" y="14" width="10" height="80" rx="5" fill="#ffffff" opacity="0.14" />
        </g>
        <circle cx="152" cy="74" r="6" fill="#fde68a" opacity="0.82" />
        <circle cx="242" cy="126" r="4.5" fill="#fbcfe8" opacity="0.78" />
        <circle cx="-18" cy="232" r="5" fill="#f9a8d4" opacity="0.72" />
      </g>
    </svg>
  );
}

// -----------------------------------------------------------------------------
// Error Boundary (prevents blank screen on unexpected runtime errors)
// -----------------------------------------------------------------------------
class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected application error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <>
          <style>{APP_STYLES}</style>
          <div className="error-fallback">
            <div className="error-fallback-card">
              <h2 style={{ marginTop: 0, color: '#b91c1c' }}>Something went wrong</h2>
              <p style={{ fontSize: 13, color: '#475569' }}>{this.state.message}</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => this.setState({ hasError: false, message: '' })}
              >
                Reload Screen
              </button>
            </div>
          </div>
        </>
      );
    }
    return this.props.children;
  }
}

// -----------------------------------------------------------------------------
// Main Shop Application Component
// -----------------------------------------------------------------------------
function SabinaShopApp() {
  const [lang, setLang] = useState(() => window.localStorage.getItem(STORAGE_KEYS.LANG) || 'en');
  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const [token, setToken] = useState(() => window.localStorage.getItem(STORAGE_KEYS.TOKEN) || '');
  const [username, setUsername] = useState(() => window.localStorage.getItem(STORAGE_KEYS.USER) || '');
  const [role, setRole] = useState(() => window.localStorage.getItem(STORAGE_KEYS.ROLE) || 'ADMIN');

  // Login Form State
  const [loginRolePick, setLoginRolePick] = useState('admin');
  const [loginUser, setLoginUser] = useState('Fridom');
  const [loginPass, setLoginPass] = useState('password123');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // Backend Data & Local Metadata State
  const [products, setProducts] = useState([]);
  const [inventoryMap, setInventoryMap] = useState({});
  const [itemMeta, setItemMeta] = useState(() => safeReadJson(STORAGE_KEYS.META, {}));
  const [salesHistory, setSalesHistory] = useState(() => safeReadJson(STORAGE_KEYS.SALES, []));
  const [writeOffLog, setWriteOffLog] = useState(() => safeReadJson(STORAGE_KEYS.WRITEOFFS, []));
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Filters & Search
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');

  // Add Item Form State (Admin)
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newPrice, setNewPrice] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newBatchCode, setNewBatchCode] = useState('');
  const [newBarcode, setNewBarcode] = useState('');

  // Inline Edit & Delete State (Admin)
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Electronics');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editBatchCode, setEditBatchCode] = useState('');
  const [editBarcode, setEditBarcode] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // Cash Cart & Discounts State
  const [cart, setCart] = useState([]);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  // Modals State
  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [stockModalMode, setStockModalMode] = useState('restock');
  const [stockModalQty, setStockModalQty] = useState('10');
  const [stockModalReason, setStockModalReason] = useState('Damaged');

  const [lastCompletedSale, setLastCompletedSale] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [showAdminCredsModal, setShowAdminCredsModal] = useState(false);
  const [newAdminUser, setNewAdminUser] = useState('Fridom');
  const [newAdminPass, setNewAdminPass] = useState('');
  const [newEmpUser, setNewEmpUser] = useState('employee');
  const [newEmpPass, setNewEmpPass] = useState('');

  // Barcode Scanner State & Refs
  const [scanMode, setScanMode] = useState('checkout');
  const [manualBarcode, setManualBarcode] = useState('');
  const [lastScannedInfo, setLastScannedInfo] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const newNameInputRef = useRef(null);
  const newBarcodeInputRef = useRef(null);
  const scanInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const scanBufferRef = useRef({ code: '', lastTime: 0 });
  const processScannedBarcodeRef = useRef(null);

  const isAdmin = String(role).toUpperCase().includes('ADMIN');

  const showToast = useCallback((message, isError = false) => {
    setToast({ message, isError, id: Date.now() });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const changeLanguage = (nextLang) => {
    setLang(nextLang);
    window.localStorage.setItem(STORAGE_KEYS.LANG, nextLang);
  };

  // Detect fallback offline/non-JWT sessions so the UI can warn before backend calls fail with 401
  const isOfflineSession = Boolean(
    token && (token.startsWith('offline-') || token.startsWith('session-'))
  );

  const authHeaders = useCallback(
    () => ({
      'Content-Type': 'application/json',
      ...(token && !isOfflineSession ? { Authorization: `Bearer ${token}` } : {}),
    }),
    [token, isOfflineSession]
  );

  const getProductMeta = useCallback(
    (product) => {
      const pid = product?.productId || String(product?.id || '');
      const slug = toConsistentProductId(product?.name || '');
      return itemMeta[pid] || itemMeta[slug] || {};
    },
    [itemMeta]
  );

  const getInventoryRecord = useCallback(
    (product) => {
      const pid = product?.productId || String(product?.id || '');
      const slug = toConsistentProductId(product?.name || '');
      const match = inventoryMap[pid] || inventoryMap[slug] || inventoryMap[String(product?.id || '')];
      if (match) return match;
      return { productId: pid, stock: Number(product?.quantity ?? product?.stock ?? 0), inventoryId: null };
    },
    [inventoryMap]
  );

  const loadShopData = useCallback(
    async (showSpinner = true) => {
      if (!token) return;
      if (showSpinner) setLoading(true);
      try {
        const [prodRes, invRes] = await Promise.all([
          fetch(`${API_BASE}/api/products`, { headers: authHeaders() }),
          fetch(`${API_BASE}/api/inventory`, { headers: authHeaders() }),
        ]);

        if (prodRes.status === 401 || invRes.status === 401) {
          showToast(
            'Unauthorized (401) — please click Sign Out and Sign In again to get a fresh token.',
            true
          );
          return;
        }

        if (prodRes.ok) {
          const prodJson = await prodRes.json();
          const list = Array.isArray(prodJson) ? prodJson : Array.isArray(prodJson?.content) ? prodJson.content : [];
          setProducts(list);
        }

        if (invRes.ok) {
          const invJson = await invRes.json();
          const invList = Array.isArray(invJson) ? invJson : Array.isArray(invJson?.content) ? invJson.content : [];
          const map = {};
          invList.forEach((rec) => {
            const key = rec.productId || rec.sku || rec.code || String(rec.id || '');
            const qty = Number(rec.quantity ?? rec.stock ?? rec.availableQuantity ?? 0);
            if (key) {
              map[key] = { productId: key, stock: Number.isNaN(qty) ? 0 : qty, inventoryId: rec.id ?? null };
            }
          });
          setInventoryMap(map);
        }
      } catch (err) {
        showToast(
          `Could not reach backend API (${err?.message || 'offline'}). Retry Refresh when services are UP.`,
          true
        );
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [authHeaders, showToast, token]
  );

  useEffect(() => {
    if (token) loadShopData(true);
  }, [token, loadShopData]);

  const syncInventoryStock = useCallback(
    async (product, nextStock) => {
      const safeStock = Math.max(0, Number(nextStock) || 0);
      const pid = product.productId || String(product.id);
      const inv = getInventoryRecord(product);

      try {
        const res = await fetch(`${API_BASE}/api/inventory/${encodeURIComponent(inv.inventoryId ?? pid)}`, {
          method: 'PUT',
          headers: authHeaders(),
          body: JSON.stringify({ productId: pid, quantity: safeStock }),
        });

        if (!res.ok) {
          const postRes = await fetch(`${API_BASE}/api/inventory`, {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ productId: pid, quantity: safeStock }),
          });
          if (!postRes.ok) throw new Error(`HTTP ${postRes.status}`);
        }
      } catch (err) {
        showToast(`Local stock updated; InventoryService sync warning: ${err?.message || 'error'}`, true);
      }

      setInventoryMap((prev) => ({
        ...prev,
        [pid]: { ...(prev[pid] || {}), productId: pid, stock: safeStock, inventoryId: inv.inventoryId },
      }));
    },
    [authHeaders, getInventoryRecord, showToast]
  );

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const trimmedUser = loginUser.trim();
    const trimmedPass = loginPass;

    if (!trimmedUser || !trimmedPass) {
      setLoginError('Please enter both username and password.');
      setLoginLoading(false);
      return;
    }

    const tryOfflineCreds = (notMatchedMsg) => {
      const localCreds = getDefaultLocalCreds();
      const matchedAdmin =
        trimmedUser === localCreds.admin.username && trimmedPass === localCreds.admin.password;
      const matchedEmp =
        trimmedUser === localCreds.employee.username && trimmedPass === localCreds.employee.password;

      if (matchedAdmin || matchedEmp) {
        const resolvedRole = matchedAdmin ? 'ADMIN' : 'EMPLOYEE';
        const fallbackToken = `offline-${resolvedRole}-${Date.now()}`;
        window.localStorage.setItem(STORAGE_KEYS.TOKEN, fallbackToken);
        window.localStorage.setItem(STORAGE_KEYS.USER, trimmedUser);
        window.localStorage.setItem(STORAGE_KEYS.ROLE, resolvedRole);
        setToken(fallbackToken);
        setUsername(trimmedUser);
        setRole(resolvedRole);
      } else {
        setLoginError(notMatchedMsg);
      }
    };

    try {
      // AuthController expects @RequestParam username & password;
      // sending form-urlencoded binds cleanly without putting credentials in the URL
      const formBody = new URLSearchParams({
        username: trimmedUser,
        password: trimmedPass,
      });
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });

      if (res.ok) {
        const rawBody = await res.text();
        let data = {};
        try {
          data = rawBody ? JSON.parse(rawBody) : {};
        } catch {
          data = {};
        }
        const headerAuth =
          res.headers.get('Authorization') || res.headers.get('authorization') || '';
        const rawTrimmed = rawBody.trim().replace(/^"|"$/g, '');
        const jwt =
          data.token ||
          data.accessToken ||
          data.access_token ||
          data.jwt ||
          (headerAuth ? headerAuth.replace(/^Bearer\s+/i, '').trim() : '') ||
          (rawTrimmed.split('.').length === 3 ? rawTrimmed : '');

        if (!jwt) {
          setLoginError('AuthService responded OK, but no JWT token was returned.');
          return;
        }

        const payload = decodeJwtPayload(jwt);
        const resolvedRole = String(
          data.role ||
            payload?.role ||
            payload?.roles?.[0] ||
            (trimmedUser.toLowerCase().includes('emp') ? 'EMPLOYEE' : 'ADMIN')
        ).toUpperCase();

        window.localStorage.setItem(STORAGE_KEYS.TOKEN, jwt);
        window.localStorage.setItem(STORAGE_KEYS.USER, trimmedUser);
        window.localStorage.setItem(STORAGE_KEYS.ROLE, resolvedRole);
        setToken(jwt);
        setUsername(trimmedUser);
        setRole(resolvedRole);
      } else {
        // Do not silently fall back to an offline token when AuthService is reachable and rejects login
        setLoginError(
          `Login rejected by AuthService (HTTP ${res.status}). Check your username/password.`
        );
      }
    } catch {
      tryOfflineCreds('Cannot reach AuthService and credentials did not match saved offline login.');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleSignOut = () => {
    setShowCameraModal(false);
    setToken('');
    setCart([]);
    window.localStorage.removeItem(STORAGE_KEYS.TOKEN);
    window.localStorage.removeItem(STORAGE_KEYS.USER);
    window.localStorage.removeItem(STORAGE_KEYS.ROLE);
  };

  const selectLoginRole = (picked) => {
    setLoginRolePick(picked);
    const localCreds = getDefaultLocalCreds();
    if (picked === 'admin') {
      setLoginUser(localCreds.admin.username);
      setLoginPass(localCreds.admin.password);
    } else {
      setLoginUser(localCreds.employee.username);
      setLoginPass(localCreds.employee.password);
    }
  };

  const handleSaveCredentials = (e) => {
    e.preventDefault();
    const existing = getDefaultLocalCreds();
    const updated = {
      admin: {
        username: newAdminUser.trim() || existing.admin.username,
        password: newAdminPass.trim() || existing.admin.password,
      },
      employee: {
        username: newEmpUser.trim() || existing.employee.username,
        password: newEmpPass.trim() || existing.employee.password,
      },
    };
    safeWriteJson(STORAGE_KEYS.LOCAL_CREDS, updated);
    setNewAdminPass('');
    setNewEmpPass('');
    setShowAdminCredsModal(false);
    showToast('Updated offline login credentials successfully.');
  };

  const playScanBeep = useCallback(
    (kind = 'success') => {
      if (!soundEnabled) return;
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        const now = ctx.currentTime;
        if (kind === 'error') {
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(220, now);
          gain.gain.setValueAtTime(0.08, now);
          osc.start(now);
          osc.stop(now + 0.18);
        } else if (kind === 'register') {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(660, now);
          osc.frequency.setValueAtTime(990, now + 0.06);
          gain.gain.setValueAtTime(0.09, now);
          osc.start(now);
          osc.stop(now + 0.14);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(880, now);
          gain.gain.setValueAtTime(0.1, now);
          osc.start(now);
          osc.stop(now + 0.09);
        }
        window.setTimeout(() => ctx.close().catch(() => {}), 300);
      } catch {
        // Ignore blocked audio contexts
      }
    },
    [soundEnabled]
  );

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    const trimmedName = newName.trim();
    const trimmedBarcode = newBarcode.trim();
    const parsedPrice = parseFloat(newPrice);
    const parsedQty = parseInt(newQty, 10);
    const parsedCost = newCostPrice.trim() !== '' ? parseFloat(newCostPrice) : null;

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid item name and price.', true);
      return;
    }
    if (Number.isNaN(parsedQty) || parsedQty < 0) {
      showToast('Please enter a valid starting quantity.', true);
      return;
    }
    if (trimmedBarcode) {
      const duplicate = products.find(
        (p) => normalizeName(getProductMeta(p).barcode || p.barcode) === normalizeName(trimmedBarcode)
      );
      if (duplicate) {
        playScanBeep('error');
        showToast(`Barcode "${trimmedBarcode}" is already registered to "${duplicate.name}".`, true);
        return;
      }
    }

    const pid = toConsistentProductId(trimmedName) || `item-${Date.now()}`;
    let finalPid = pid;

    try {
      const prodRes = await fetch(`${API_BASE}/api/products`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          productId: pid,
          name: trimmedName,
          category: newCategory,
          description: newCategory,
          price: parsedPrice,
          quantity: parsedQty,
        }),
      });

      if (prodRes.ok) {
        const created = await prodRes.json().catch(() => null);
        if (created?.productId || created?.id) finalPid = created.productId || String(created.id);
      } else if (prodRes.status === 401) {
        throw new Error(
          'HTTP 401 Unauthorized — click Sign Out and Sign In again to refresh your login token.'
        );
      } else {
        throw new Error(`ProductService HTTP ${prodRes.status}`);
      }

      await fetch(`${API_BASE}/api/inventory`, {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({ productId: finalPid, quantity: parsedQty }),
      }).catch(() => {});

      const updatedMeta = saveItemMetaLocally(finalPid, {
        costPrice: parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
        expiryDate: newCategory === 'Cosmetics' ? newExpiryDate : '',
        batchCode: newCategory === 'Cosmetics' ? newBatchCode.trim() : '',
        barcode: trimmedBarcode,
      });
      setItemMeta(updatedMeta);

      setNewName('');
      setNewPrice('');
      setNewCostPrice('');
      setNewQty('1');
      setNewExpiryDate('');
      setNewBatchCode('');
      setNewBarcode('');

      playScanBeep('register');
      showToast(`Added "${trimmedName}" (${parsedQty} in stock).`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Could not add item: ${err?.message || 'Backend error'}`, true);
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
      meta.costPrice != null && !Number.isNaN(Number(meta.costPrice)) ? String(meta.costPrice) : ''
    );
    setEditExpiryDate(meta.expiryDate || '');
    setEditBatchCode(meta.batchCode || '');
    setEditBarcode(meta.barcode || product.barcode || '');
    setConfirmDeleteId(null);
  };

  const handleSaveEdit = async (product) => {
    if (!isAdmin) return;
    const pid = product.productId || String(product.id);
    const trimmedName = editName.trim();
    const trimmedBarcode = editBarcode.trim();
    const parsedPrice = parseFloat(editPrice);
    const parsedCost = editCostPrice.trim() !== '' ? parseFloat(editCostPrice) : null;

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid name and price.', true);
      return;
    }

    if (trimmedBarcode) {
      const duplicate = products.find((p) => {
        const otherPid = p.productId || String(p.id);
        return otherPid !== pid && normalizeName(getProductMeta(p).barcode || p.barcode) === normalizeName(trimmedBarcode);
      });
      if (duplicate) {
        playScanBeep('error');
        showToast(`Barcode "${trimmedBarcode}" is already registered to "${duplicate.name}".`, true);
        return;
      }
    }

    try {
      const targetId = product.id ?? pid;
      await fetch(`${API_BASE}/api/products/${encodeURIComponent(targetId)}`, {
        method: 'PUT',
        headers: authHeaders(),
        body: JSON.stringify({
          ...product,
          name: trimmedName,
          category: editCategory,
          description: editCategory,
          price: parsedPrice,
        }),
      });

      const updatedMeta = saveItemMetaLocally(pid, {
        costPrice: parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
        expiryDate: editCategory === 'Cosmetics' ? editExpiryDate : '',
        batchCode: editCategory === 'Cosmetics' ? editBatchCode.trim() : '',
        barcode: trimmedBarcode,
      });
      setItemMeta(updatedMeta);
      setEditingId(null);
      showToast(`Saved changes for "${trimmedName}".`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Failed to update item: ${err?.message || 'error'}`, true);
    }
  };

  const handleDeleteProduct = async (product) => {
    if (!isAdmin) return;
    const pid = product.productId || String(product.id);
    if (confirmDeleteId !== pid) {
      setConfirmDeleteId(pid);
      return;
    }
    try {
      const targetId = product.id ?? pid;
      await fetch(`${API_BASE}/api/products/${encodeURIComponent(targetId)}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      setConfirmDeleteId(null);
      setCart((prev) => prev.filter((item) => item.pid !== pid));
      showToast(`Deleted "${product.name}".`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Failed to delete item: ${err?.message || 'error'}`, true);
    }
  };

  const openStockModal = (product, mode) => {
    setStockModalProduct(product);
    setStockModalMode(mode);
    setStockModalQty(mode === 'writeoff' ? '1' : '10');
    setStockModalReason('Damaged');
  };

  const handleConfirmStockModal = async (e) => {
    e.preventDefault();
    if (!stockModalProduct || !isAdmin) return;
    const qty = parseInt(stockModalQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      showToast('Please enter a quantity greater than 0.', true);
      return;
    }

    try {
      const currentStock = getInventoryRecord(stockModalProduct).stock;
      if (stockModalMode === 'restock') {
        const nextStock = currentStock + qty;
        await syncInventoryStock(stockModalProduct, nextStock);
        showToast(`Restocked +${qty} "${stockModalProduct.name}" (now ${nextStock} in stock).`);
      } else {
        if (qty > currentStock) {
          showToast(`Cannot write off ${qty}; only ${currentStock} in stock.`, true);
          return;
        }
        const nextStock = currentStock - qty;
        await syncInventoryStock(stockModalProduct, nextStock);
        const cost = Number(getProductMeta(stockModalProduct).costPrice || 0);
        const entry = {
          id: `wo-${Date.now()}`,
          timestamp: new Date().toLocaleString(),
          productName: stockModalProduct.name,
          qty,
          reason: stockModalReason,
          costLoss: cost * qty,
          staff: username,
        };
        const updated = [entry, ...writeOffLog].slice(0, 200);
        setWriteOffLog(updated);
        safeWriteJson(STORAGE_KEYS.WRITEOFFS, updated);
        showToast(`Write-off saved: -${qty} "${stockModalProduct.name}" (${stockModalReason}). Not counted as a sale.`);
      }
      setStockModalProduct(null);
    } catch (err) {
      showToast(`Stock update error: ${err?.message || 'error'}`, true);
    }
  };

  const handleAddToCart = (product) => {
    const pid = product.productId || String(product.id);
    const stock = getInventoryRecord(product).stock;
    const existing = cart.find((i) => i.pid === pid);
    const currentQty = existing ? existing.quantity : 0;

    if (stock <= 0 || currentQty >= stock) {
      showToast(`Only ${stock} in stock for "${product.name}".`, true);
      return;
    }

    setCart((prev) => {
      const found = prev.find((i) => i.pid === pid);
      if (found) {
        return prev.map((i) => (i.pid === pid ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [...prev, { pid, product, name: product.name, price: Number(product.price || 0), quantity: 1 }];
    });
  };

  const handleUpdateCartQty = (pid, delta) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.pid !== pid) return item;
          const stock = getInventoryRecord(item.product).stock;
          return { ...item, quantity: Math.min(stock, item.quantity + delta) };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscountValue('');
    setCashReceived('');
  };

  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const rawDisc = parseFloat(discountValue);
    let discountAmount = 0;
    if (!Number.isNaN(rawDisc) && rawDisc > 0) {
      discountAmount = discountType === 'percent' ? subtotal * (Math.min(rawDisc, 100) / 100) : rawDisc;
    }
    discountAmount = Math.min(discountAmount, subtotal);
    const finalTotal = Math.max(0, subtotal - discountAmount);
    const paidNum = parseFloat(cashReceived);
    const paid = !Number.isNaN(paidNum) && paidNum > 0 ? paidNum : 0;
    const changeDue = Math.max(0, paid - finalTotal);
    const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
    return { subtotal, discountAmount, finalTotal, paid, changeDue, totalUnits };
  }, [cart, discountType, discountValue, cashReceived]);

  const handleCompleteCartCheckout = async () => {
    if (cart.length === 0) return;

    const saleItems = [];
    try {
      for (const line of cart) {
        const currentStock = getInventoryRecord(line.product).stock;
        const nextStock = Math.max(0, currentStock - line.quantity);
        await syncInventoryStock(line.product, nextStock);

        fetch(`${API_BASE}/api/orders`, {
          method: 'POST',
          headers: authHeaders(),
          body: JSON.stringify({
            productId: line.pid,
            quantity: line.quantity,
            price: line.price,
            totalAmount: line.price * line.quantity,
          }),
        }).catch(() => {});

        const meta = getProductMeta(line.product);
        saleItems.push({
          pid: line.pid,
          name: line.name,
          category: getCategory(line.product),
          quantity: line.quantity,
          price: line.price,
          costPrice: Number(meta.costPrice || 0),
        });
      }

      const saleRecord = {
        receiptNo: `S-${String(Date.now()).slice(-6)}`,
        timestamp: new Date().toISOString(),
        displayTime: new Date().toLocaleString(),
        cashier: username || 'Staff',
        items: saleItems,
        subtotal: cartTotals.subtotal,
        discount: cartTotals.discountAmount,
        discountLabel:
          cartTotals.discountAmount > 0
            ? discountType === 'percent'
              ? `${discountValue}%`
              : `$${Number(discountValue || 0).toFixed(2)}`
            : '',
        total: cartTotals.finalTotal,
        cashReceived: cartTotals.paid > 0 ? cartTotals.paid : cartTotals.finalTotal,
        changeDue: cartTotals.paid > 0 ? cartTotals.changeDue : 0,
        voided: false,
      };

      const updatedSales = [saleRecord, ...salesHistory].slice(0, 500);
      setSalesHistory(updatedSales);
      safeWriteJson(STORAGE_KEYS.SALES, updatedSales);

      setLastCompletedSale(saleRecord);
      setShowReceiptModal(true);
      handleClearCart();
      showToast(`Cash sale ${saleRecord.receiptNo} completed ($${saleRecord.total.toFixed(2)}).`);
    } catch (err) {
      showToast(`Checkout warning: ${err?.message || 'error'}`, true);
    }
  };

  const handleVoidSale = async (sale) => {
    if (!isAdmin || sale.voided) return;
    try {
      for (const line of sale.items) {
        const prod = products.find((p) => (p.productId || String(p.id)) === line.pid);
        if (prod) {
          const cur = getInventoryRecord(prod).stock;
          await syncInventoryStock(prod, cur + line.quantity);
        }
      }
      const updated = salesHistory.map((s) =>
        s.receiptNo === sale.receiptNo ? { ...s, voided: true } : s
      );
      setSalesHistory(updated);
      safeWriteJson(STORAGE_KEYS.SALES, updated);
      showToast(`Receipt ${sale.receiptNo} voided and stock restored.`);
    } catch (err) {
      showToast(`Failed to void sale: ${err?.message || 'error'}`, true);
    }
  };

  const processScannedBarcode = useCallback(
    (rawCode, overrideMode = null) => {
      const code = String(rawCode || '').trim();
      if (!code) return;

      const normCode = normalizeName(code);
      const matchedProduct = products.find(
        (p) => normalizeName(getProductMeta(p).barcode || p.barcode) === normCode
      );
      const effectiveMode = isAdmin ? overrideMode || scanMode : 'checkout';

      // REGISTER MODE (Admin): populate Edit row if open, otherwise Add Item form
      if (effectiveMode === 'register') {
        if (editingId) {
          const matchedPid = matchedProduct ? matchedProduct.productId || String(matchedProduct.id) : null;
          const conflict = Boolean(matchedProduct && matchedPid !== editingId);
          setEditBarcode(code);
          playScanBeep(conflict ? 'error' : 'register');
          setLastScannedInfo({
            code,
            status: conflict ? 'error' : 'ok',
            message: matchedProduct ? `In use by ${matchedProduct.name}` : 'Assigned to edit row',
          });
          showToast(
            conflict
              ? `Warning: "${code}" is already used by "${matchedProduct.name}".`
              : `Barcode "${code}" placed in Edit row — click Save!`,
            conflict
          );
          return;
        }

        setNewBarcode(code);
        if (matchedProduct) {
          playScanBeep('error');
          setLastScannedInfo({ code, status: 'error', message: `Exists: ${matchedProduct.name}` });
          showToast(`Barcode "${code}" is already registered to "${matchedProduct.name}".`, true);
          return;
        }

        playScanBeep('register');
        setLastScannedInfo({ code, status: 'ok', message: 'Ready to register' });
        showToast(`Barcode "${code}" ready — enter item details and click + Add Item.`);
        window.setTimeout(() => newNameInputRef.current?.focus(), 40);
        return;
      }

      // CHECKOUT MODE: add +1 straight to Cash Cart
      if (!matchedProduct) {
        playScanBeep('error');
        setLastScannedInfo({ code, status: 'error', message: 'Not found' });
        if (isAdmin) {
          setNewBarcode(code);
          showToast(`Unknown barcode "${code}" — prefilled in Add Item so you can register it!`, true);
          window.setTimeout(() => newNameInputRef.current?.focus(), 40);
        } else {
          showToast(`Barcode "${code}" not found. Ask an Admin to register it.`, true);
        }
        return;
      }

      const pid = matchedProduct.productId || String(matchedProduct.id);
      const stock = getInventoryRecord(matchedProduct).stock;
      const existingInCart = cart.find((item) => item.pid === pid);
      const currentQty = existingInCart ? existingInCart.quantity : 0;

      if (stock <= 0 || currentQty >= stock) {
        playScanBeep('error');
        setLastScannedInfo({ code, status: 'error', message: `Out of stock (${stock})` });
        showToast(`Only ${stock} in stock for "${matchedProduct.name}".`, true);
        return;
      }

      setCart((prev) => {
        const match = prev.find((i) => i.pid === pid);
        if (match) return prev.map((i) => (i.pid === pid ? { ...i, quantity: i.quantity + 1 } : i));
        return [
          ...prev,
          { pid, product: matchedProduct, name: matchedProduct.name, price: Number(matchedProduct.price || 0), quantity: 1 },
        ];
      });

      playScanBeep('success');
      setLastScannedInfo({ code, status: 'ok', message: `+1 ${matchedProduct.name}` });
      showToast(`Scanned: +1 ${matchedProduct.name} ($${Number(matchedProduct.price || 0).toFixed(2)})`);
    },
    [cart, editingId, getInventoryRecord, getProductMeta, isAdmin, playScanBeep, products, scanMode, showToast]
  );

  useEffect(() => {
    processScannedBarcodeRef.current = processScannedBarcode;
  }, [processScannedBarcode]);

  // Global USB / Bluetooth HID scanner listener (rapid keystrokes + Enter/Tab)
  useEffect(() => {
    if (!token) return undefined;

    const handleGlobalKeyDown = (e) => {
      if (showAdminCredsModal || stockModalProduct || showCameraModal || showReceiptModal || showLowStockModal) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      const target = e.target;
      const tag = target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) {
        scanBufferRef.current = { code: '', lastTime: 0 };
        return;
      }

      const now = Date.now();
      const buf = scanBufferRef.current;

      if (e.key === 'Enter' || e.key === 'Tab') {
        if (buf.code.length >= 3 && now - buf.lastTime <= 120) {
          e.preventDefault();
          const scannedCode = buf.code;
          scanBufferRef.current = { code: '', lastTime: 0 };
          processScannedBarcodeRef.current?.(scannedCode);
        } else {
          scanBufferRef.current = { code: '', lastTime: 0 };
        }
        return;
      }

      if (e.key.length === 1) {
        buf.code = now - buf.lastTime > 90 ? e.key : buf.code + e.key;
        buf.lastTime = now;
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [token, showAdminCredsModal, stockModalProduct, showCameraModal, showReceiptModal, showLowStockModal]);

  // Offline Camera Scanner (browser-native BarcodeDetector API)
  useEffect(() => {
    if (!showCameraModal) return undefined;

    let cancelled = false;
    let localStream = null;
    let rafId = null;
    let lastCheckMs = 0;

    const startCamera = async () => {
      setCameraError('');
      if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(t.cameraUnsupported);
        return;
      }

      try {
        localStream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
          audio: false,
        });
        if (cancelled) {
          localStream.getTracks().forEach((track) => track.stop());
          return;
        }

        const videoEl = cameraVideoRef.current;
        if (videoEl) {
          videoEl.srcObject = localStream;
          await videoEl.play();
        }

        let detector;
        try {
          detector = new window.BarcodeDetector({
            formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'],
          });
        } catch {
          detector = new window.BarcodeDetector();
        }

        const scanFrame = async (timestamp) => {
          if (cancelled) return;
          if (videoEl && videoEl.readyState >= 2 && timestamp - lastCheckMs > 180) {
            lastCheckMs = timestamp;
            try {
              const found = await detector.detect(videoEl);
              if (found && found.length > 0 && found[0].rawValue) {
                const value = found[0].rawValue.trim();
                if (value) {
                  processScannedBarcodeRef.current?.(value);
                  setShowCameraModal(false);
                  return;
                }
              }
            } catch {
              // Ignore single-frame detection errors
            }
          }
          rafId = window.requestAnimationFrame(scanFrame);
        };

        rafId = window.requestAnimationFrame(scanFrame);
      } catch (err) {
        setCameraError(
          `Could not open camera (${err?.message || 'permission denied'}). Use a USB/Bluetooth scanner or manual entry.`
        );
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (rafId != null) window.cancelAnimationFrame(rafId);
      if (localStream) localStream.getTracks().forEach((track) => track.stop());
    };
  }, [showCameraModal, t.cameraUnsupported]);

  const handleManualBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = manualBarcode.trim();
    if (!code) return;
    processScannedBarcode(code);
    setManualBarcode('');
    scanInputRef.current?.focus();
  };

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const cat = getCategory(p);
      const stock = getInventoryRecord(p).stock;
      const meta = getProductMeta(p);
      const expiry = getExpiryStatus(meta.expiryDate);

      if (activeCategory === 'Electronics' && cat !== 'Electronics') return false;
      if (activeCategory === 'Cosmetics' && cat !== 'Cosmetics') return false;
      if (activeCategory === 'LowStock' && stock > 3) return false;
      if (activeCategory === 'Expiring' && expiry.status !== 'soon' && expiry.status !== 'expired') return false;

      if (searchTerm.trim()) {
        const q = normalizeName(searchTerm);
        const batch = normalizeName(meta.batchCode);
        const barcode = normalizeName(meta.barcode || p.barcode);
        if (!normalizeName(p.name).includes(q) && !batch.includes(q) && !barcode.includes(q)) return false;
      }
      return true;
    });
  }, [products, activeCategory, searchTerm, getInventoryRecord, getProductMeta]);

  const dashboardStats = useMemo(() => {
    const todayStr = new Date().toISOString().slice(0, 10);
    const todaysSales = salesHistory.filter(
      (s) => !s.voided && String(s.timestamp || '').startsWith(todayStr)
    );
    const cashTotal = todaysSales.reduce((sum, s) => sum + Number(s.total || 0), 0);
    const profitTotal = todaysSales.reduce((sum, s) => {
      const cogs = (s.items || []).reduce(
        (cs, i) => cs + Number(i.costPrice || 0) * Number(i.quantity || 0),
        0
      );
      return sum + (Number(s.total || 0) - cogs);
    }, 0);
    const lowStockItems = products.filter((p) => getInventoryRecord(p).stock <= 3);
    const expiryAlertCount = products.filter((p) => {
      const st = getExpiryStatus(getProductMeta(p).expiryDate).status;
      return st === 'soon' || st === 'expired';
    }).length;
    return { cashTotal, profitTotal, lowStockItems, expiryAlertCount };
  }, [salesHistory, products, getInventoryRecord, getProductMeta]);

  const renderReceiptBody = (sale) => {
    const hasElectronics = (sale.items || []).some((i) => i.category === 'Electronics');
    const hasCosmetics = (sale.items || []).some((i) => i.category === 'Cosmetics');
    return (
      <div className="receipt-box">
        <div style={{ textAlign: 'center' }}>
          <strong style={{ fontSize: 15 }}>SABINA SHOP</strong>
          <br />
          <span>{t.brandPill}</span>
          <br />
          <span>{sale.receiptNo} | {sale.displayTime}</span>
          <br />
          <span>{t.staff}: {sale.cashier}</span>
        </div>
        <div className="receipt-divider" />
        {(sale.items || []).map((item, idx) => (
          <div className="receipt-line" key={`${item.pid}-${idx}`}>
            <span>{item.quantity}x {item.name}</span>
            <span>${(item.quantity * item.price).toFixed(2)}</span>
          </div>
        ))}
        <div className="receipt-divider" />
        <div className="receipt-line">
          <span>{t.subtotal}</span>
          <span>${Number(sale.subtotal || 0).toFixed(2)}</span>
        </div>
        {Number(sale.discount || 0) > 0 && (
          <div className="receipt-line">
            <span>{t.discount} {sale.discountLabel ? `(${sale.discountLabel})` : ''}</span>
            <span>-${Number(sale.discount).toFixed(2)}</span>
          </div>
        )}
        <div className="receipt-line">
          <strong>{t.total.toUpperCase()}</strong>
          <strong>${Number(sale.total || 0).toFixed(2)}</strong>
        </div>
        <div className="receipt-line">
          <span>Cash Received</span>
          <span>${Number(sale.cashReceived || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-line">
          <span>{t.changeDue}</span>
          <span>${Number(sale.changeDue || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-divider" />
        <div style={{ textAlign: 'center', fontSize: 11, color: '#475569' }}>
          {hasElectronics && (<>{t.receiptElectronicsNote}<br /></>)}
          {hasCosmetics && (<>{t.receiptCosmeticsNote}<br /></>)}
          Thank you for shopping at Sabina Shop!
        </div>
      </div>
    );
  };

  // ===========================================================================
  // RENDER: LOGIN SCREEN
  // ===========================================================================
  if (!token) {
    return (
      <>
        <style>{APP_STYLES}</style>
        <div className="login-page">
          <LoginBackgroundArt />
          <div className="login-bg-overlay" />

          <form className="login-card" onSubmit={handleLogin}>
            <div className="login-top-row">
              <span className="login-brand-pill">{t.brandPill}</span>
              <div className="lang-toggle">
                <button
                  type="button"
                  className={`lang-toggle-btn ${lang === 'en' ? 'active' : ''}`}
                  onClick={() => changeLanguage('en')}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`lang-toggle-btn ${lang === 'ti' ? 'active' : ''}`}
                  onClick={() => changeLanguage('ti')}
                >
                  ትግርኛ
                </button>
              </div>
            </div>

            <h1 className="login-title">{t.shopTitle}</h1>
            <p className="login-subtitle">{t.loginSubtitle}</p>

            <div className="filter-group">
              <button
                type="button"
                className={`btn-filter ${loginRolePick === 'admin' ? 'active' : ''}`}
                onClick={() => selectLoginRole('admin')}
              >
                {t.admin}
              </button>
              <button
                type="button"
                className={`btn-filter ${loginRolePick === 'employee' ? 'active' : ''}`}
                onClick={() => selectLoginRole('employee')}
              >
                {t.employee}
              </button>
            </div>

            {loginError && <div className="error-banner">{loginError}</div>}

            <label className="field-label" htmlFor="login-username">{t.username}</label>
            <input
              id="login-username"
              className="input input-full"
              type="text"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              required
            />

            <label className="field-label" htmlFor="login-password">{t.password}</label>
            <input
              id="login-password"
              className="input input-full"
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              required
            />

            <button type="submit" className="btn btn-primary btn-full" disabled={loginLoading}>
              {loginLoading ? t.signingIn : t.signIn}
            </button>

            <div className="login-footer-note">
              <span>{t.offlineReady}</span>
              <span>{t.mysqlSync}</span>
            </div>
            <div className="login-copyright">{t.copyright}</div>
          </form>
        </div>
      </>
    );
  }

  // ===========================================================================
  // RENDER: MAIN SHOP DASHBOARD
  // ===========================================================================
  return (
    <>
      <style>{APP_STYLES}</style>
      <div className="shop-page">
        <div className="shop-container">
          <header className="shop-header">
            <div>
              <h1 className="shop-title">{t.shopTitle}</h1>
              <p className="shop-subtitle">
                Signed in as <strong>{username}</strong> ({isAdmin ? t.admin : t.employee})
              </p>
            </div>
            <div className="header-actions">
              <div className="lang-toggle">
                <button
                  type="button"
                  className={`lang-toggle-btn ${lang === 'en' ? 'active' : ''}`}
                  onClick={() => changeLanguage('en')}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={`lang-toggle-btn ${lang === 'ti' ? 'active' : ''}`}
                  onClick={() => changeLanguage('ti')}
                >
                  ትግርኛ
                </button>
              </div>
              <button
                type="button"
                className="btn btn-sm btn-warning"
                onClick={() => setShowLowStockModal(true)}
              >
                {t.lowStockList} ({dashboardStats.lowStockItems.length})
              </button>
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => {
                    const creds = getDefaultLocalCreds();
                    setNewAdminUser(creds.admin.username);
                    setNewEmpUser(creds.employee.username);
                    setShowAdminCredsModal(true);
                  }}
                >
                  {t.changeLogin}
                </button>
              )}
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => loadShopData(true)}
                disabled={loading}
              >
                {loading ? '...' : t.refresh}
              </button>
              <button type="button" className="btn btn-sm btn-primary" onClick={handleSignOut}>
                {t.signOut}
              </button>
            </div>
          </header>

          {/* Summary KPI Grid */}
          <div className="summary-grid">
            <div className="summary-card">
              <span className="summary-label">{t.todaysCash}</span>
              <strong className="summary-value">${dashboardStats.cashTotal.toFixed(2)}</strong>
            </div>
            {isAdmin && (
              <div className="summary-card">
                <span className="summary-label">{t.todaysProfit}</span>
                <strong className="summary-value stock-ok">${dashboardStats.profitTotal.toFixed(2)}</strong>
              </div>
            )}
            <div className="summary-card">
              <span className="summary-label">{t.totalItems}</span>
              <strong className="summary-value">{products.length}</strong>
            </div>
            <div className="summary-card summary-card--clickable" onClick={() => setShowLowStockModal(true)}>
              <span className="summary-label">{t.lowStockLabel}</span>
              <strong className="summary-value stock-low">{dashboardStats.lowStockItems.length}</strong>
            </div>
            <div className="summary-card summary-card--clickable" onClick={() => setActiveCategory('Expiring')}>
              <span className="summary-label">{t.expiryAlerts}</span>
              <strong className={`summary-value ${dashboardStats.expiryAlertCount > 0 ? 'stock-out' : 'stock-ok'}`}>
                {dashboardStats.expiryAlertCount}
              </strong>
            </div>
          </div>

          {/* Add Item Form (Admin Only) */}
          {isAdmin && (
            <form className="add-form add-form-wrap" onSubmit={handleAddItem}>
              <input
                ref={newNameInputRef}
                className="input input-name"
                type="text"
                placeholder={t.itemNamePlaceholder}
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                required
              />
              <select className="select" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                <option value="Electronics">{t.electronics}</option>
                <option value="Cosmetics">{t.cosmetics}</option>
              </select>
              <input
                className="input input-small"
                type="number"
                step="0.01"
                min="0"
                placeholder={t.pricePlaceholder}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                required
              />
              <input
                className="input input-small"
                type="number"
                step="0.01"
                min="0"
                placeholder={t.costPlaceholder}
                value={newCostPrice}
                onChange={(e) => setNewCostPrice(e.target.value)}
              />
              <input
                className="input input-small"
                type="number"
                min="0"
                placeholder={t.qtyPlaceholder}
                value={newQty}
                onChange={(e) => setNewQty(e.target.value)}
                required
              />
              {newCategory === 'Cosmetics' && (
                <>
                  <input
                    className="input input-expiry"
                    type="date"
                    title={t.expiryAlerts}
                    value={newExpiryDate}
                    onChange={(e) => setNewExpiryDate(e.target.value)}
                  />
                  <input
                    className="input input-small"
                    type="text"
                    placeholder={t.batchPlaceholder}
                    title={t.batchPlaceholder}
                    value={newBatchCode}
                    onChange={(e) => setNewBatchCode(e.target.value)}
                  />
                </>
              )}
              <input
                ref={newBarcodeInputRef}
                data-barcode-field="true"
                className="input input-barcode"
                type="text"
                placeholder={t.barcodePlaceholder}
                title={t.barcodePlaceholder}
                value={newBarcode}
                onChange={(e) => setNewBarcode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    const scanned = e.currentTarget.value.trim();
                    if (scanned) {
                      setNewBarcode(scanned);
                      playScanBeep('register');
                      showToast(`Barcode "${scanned}" captured for new item.`);
                      if (!newName.trim()) newNameInputRef.current?.focus();
                    }
                  }
                }}
              />
              <button type="submit" className="btn btn-primary">{t.addItemBtn}</button>
            </form>
          )}

          {/* Barcode Scanner Bar */}
          <section className="scanner-bar" aria-label="Barcode scanner controls">
            <div className="scanner-status">
              <span className="scanner-dot" />
              <span>{t.scannerReady}</span>
              {lastScannedInfo && (
                <span className={`scanner-last ${lastScannedInfo.status === 'error' ? 'scanner-last--error' : 'scanner-last--ok'}`}>
                  {lastScannedInfo.code} · {lastScannedInfo.message}
                </span>
              )}
            </div>

            <div className="scanner-controls">
              {isAdmin && (
                <div className="scanner-mode-group" role="group">
                  <button
                    type="button"
                    className={`scanner-mode-btn ${scanMode === 'checkout' ? 'active' : ''}`}
                    onClick={() => {
                      setScanMode('checkout');
                      scanInputRef.current?.focus();
                    }}
                  >
                    {t.scanModeCheckout}
                  </button>
                  <button
                    type="button"
                    className={`scanner-mode-btn ${scanMode === 'register' ? 'active-register' : ''}`}
                    onClick={() => {
                      setScanMode('register');
                      scanInputRef.current?.focus();
                    }}
                  >
                    {t.scanModeRegister}
                  </button>
                </div>
              )}

              <form className="scanner-form" onSubmit={handleManualBarcodeSubmit}>
                <input
                  ref={scanInputRef}
                  data-barcode-field="true"
                  className="input input-scanner"
                  type="text"
                  placeholder={t.scanInputPlaceholder}
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                />
                <button type="submit" className="btn btn-sm btn-success">{t.scanBtn}</button>
              </form>

              <button type="button" className="btn btn-sm btn-scanner-tool" onClick={() => setShowCameraModal(true)}>
                {t.cameraScan}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-scanner-tool"
                onClick={() => setSoundEnabled((prev) => !prev)}
              >
                {soundEnabled ? t.soundOn : t.soundOff}
              </button>
            </div>
          </section>

          {isOfflineSession && (
            <div className="error-banner">
              Offline session active (no JWT token) — backend requests will return 401 Unauthorized.
              Click Sign Out and Sign In again to connect to API Gateway (port 8082).
            </div>
          )}

          {toast && <div className={toast.isError ? 'error-banner' : 'toast'}>{toast.message}</div>}

          {/* Cash Cart Box */}
          {cart.length > 0 && (
            <section className="cart-panel">
              <div className="cart-header">
                <strong style={{ color: '#1e3a8a', fontSize: 15 }}>
                  {t.cashCart} ({cartTotals.totalUnits} items)
                </strong>
                <button type="button" className="btn btn-sm btn-secondary" onClick={handleClearCart}>
                  {t.clearCart}
                </button>
              </div>

              <div className="cart-items">
                {cart.map((item) => (
                  <div className="cart-row" key={item.pid}>
                    <div>
                      <strong>{item.name}</strong>
                      <span style={{ color: '#64748b', marginLeft: 8 }}>${item.price.toFixed(2)} each</span>
                    </div>
                    <div className="inline-group">
                      <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleUpdateCartQty(item.pid, -1)}>
                        -
                      </button>
                      <strong>{item.quantity}</strong>
                      <button type="button" className="btn btn-sm btn-secondary" onClick={() => handleUpdateCartQty(item.pid, 1)}>
                        +
                      </button>
                      <strong style={{ minWidth: 68, textAlign: 'right' }}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </strong>
                    </div>
                  </div>
                ))}
              </div>

              <div className="cart-checkout-bar">
                <div className="cart-metrics">
                  <span>{t.subtotal}: <strong>${cartTotals.subtotal.toFixed(2)}</strong></span>
                  <div className="inline-group">
                    <label htmlFor="cart-discount-type" style={{ fontWeight: 600, color: '#334155' }}>
                      {t.discount}:
                    </label>
                    <select
                      id="cart-discount-type"
                      className="select input-inline"
                      style={{ width: 78 }}
                      value={discountType}
                      onChange={(e) => setDiscountType(e.target.value)}
                    >
                      <option value="percent">% Off</option>
                      <option value="fixed">$ Off</option>
                    </select>
                    <input
                      className="input input-inline"
                      style={{ width: 78 }}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0"
                      value={discountValue}
                      onChange={(e) => setDiscountValue(e.target.value)}
                    />
                  </div>
                  <span>
                    {t.total}: <strong style={{ color: '#047857', fontSize: 16 }}>${cartTotals.finalTotal.toFixed(2)}</strong>
                  </span>
                  <div className="inline-group">
                    <label htmlFor="cash-received" style={{ fontWeight: 600, color: '#334155' }}>
                      {t.cashReceived}:
                    </label>
                    <input
                      id="cash-received"
                      className="input input-inline"
                      style={{ width: 92 }}
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="0.00"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                    />
                  </div>
                  <span>{t.changeDue}: <strong>${cartTotals.changeDue.toFixed(2)}</strong></span>
                </div>
                <button type="button" className="btn btn-success" onClick={handleCompleteCartCheckout}>
                  {t.completeSale}
                </button>
              </div>
            </section>
          )}

          {/* Toolbar & Search */}
          <div className="toolbar">
            <div className="filter-group">
              {[
                { key: 'All', label: t.all },
                { key: 'Electronics', label: t.electronics },
                { key: 'Cosmetics', label: t.cosmetics },
                { key: 'LowStock', label: t.lowStockLabel },
                { key: 'Expiring', label: t.expiringFilter },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`btn-filter ${activeCategory === tab.key ? 'active' : ''}`}
                  onClick={() => setActiveCategory(tab.key)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <div className="toolbar-right">
              <input
                className="input input-search"
                type="text"
                placeholder={t.searchPlaceholder}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && searchTerm.trim()) {
                    const norm = normalizeName(searchTerm);
                    const exactMatch = products.find(
                      (p) => normalizeName(getProductMeta(p).barcode || p.barcode) === norm
                    );
                    if (exactMatch) {
                      e.preventDefault();
                      processScannedBarcode(searchTerm.trim());
                      setSearchTerm('');
                    }
                  }
                }}
              />
            </div>
          </div>

          {/* Inventory Table */}
          <div className="table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Item</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>In Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.length === 0 ? (
                  <tr>
                    <td colSpan={5} style={{ color: '#64748b', fontSize: 13 }}>No matching items found.</td>
                  </tr>
                ) : (
                  filteredProducts.map((product) => {
                    const pid = product.productId || String(product.id);
                    const isEditing = editingId === pid;
                    const inv = getInventoryRecord(product);
                    const meta = getProductMeta(product);
                    const expiry = getExpiryStatus(meta.expiryDate);
                    const stockClass = inv.stock <= 0 ? 'stock-out' : inv.stock <= 3 ? 'stock-low' : 'stock-ok';

                    return (
                      <tr key={pid} className={expiry.status === 'expired' ? 'row-expired' : ''}>
                        <td>
                          {isEditing ? (
                            <div className="edit-stack">
                              <input
                                className="input input-inline"
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                              />
                              <div className="edit-subrow">
                                <input
                                  data-barcode-field="true"
                                  className="input input-inline input-edit-barcode"
                                  type="text"
                                  placeholder={t.barcodePlaceholder}
                                  title={t.barcodeLabel}
                                  value={editBarcode}
                                  onChange={(e) => setEditBarcode(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      playScanBeep('register');
                                      showToast(`Barcode "${e.currentTarget.value.trim()}" ready — click Save.`);
                                    }
                                  }}
                                />
                                {editCategory === 'Cosmetics' && (
                                  <>
                                    <input
                                      className="input input-inline input-edit-date"
                                      type="date"
                                      title={t.expiryAlerts}
                                      value={editExpiryDate}
                                      onChange={(e) => setEditExpiryDate(e.target.value)}
                                    />
                                    <input
                                      className="input input-inline input-edit-batch"
                                      type="text"
                                      placeholder={t.batchPlaceholder}
                                      value={editBatchCode}
                                      onChange={(e) => setEditBatchCode(e.target.value)}
                                    />
                                  </>
                                )}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span className="item-name">{product.name}</span>
                              {(expiry.status !== 'none' || meta.batchCode || meta.barcode || product.barcode) && (
                                <div className="meta-tags">
                                  {(meta.barcode || product.barcode) && (
                                    <span className="barcode-pill"># {meta.barcode || product.barcode}</span>
                                  )}
                                  {expiry.status !== 'none' && (
                                    <span className={`expiry-pill expiry-pill--${expiry.status}`}>{expiry.label}</span>
                                  )}
                                  {meta.batchCode && (
                                    <span className="batch-pill">{t.batchLabel}: {meta.batchCode}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <select
                              className="select input-inline"
                              value={editCategory}
                              onChange={(e) => setEditCategory(e.target.value)}
                            >
                              <option value="Electronics">{t.electronics}</option>
                              <option value="Cosmetics">{t.cosmetics}</option>
                            </select>
                          ) : (
                            getCategory(product)
                          )}
                        </td>
                        <td>
                          {isEditing ? (
                            <div className="edit-stack">
                              <input
                                className="input input-inline"
                                style={{ width: 92 }}
                                type="number"
                                step="0.01"
                                min="0"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                              />
                              <input
                                className="input input-inline"
                                style={{ width: 92 }}
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder={t.costPlaceholder}
                                value={editCostPrice}
                                onChange={(e) => setEditCostPrice(e.target.value)}
                              />
                            </div>
                          ) : (
                            <div>
                              <strong>${Number(product.price || 0).toFixed(2)}</strong>
                              {isAdmin && meta.costPrice != null && !Number.isNaN(Number(meta.costPrice)) && (
                                <div className="summary-sub">Cost: ${Number(meta.costPrice).toFixed(2)}</div>
                              )}
                            </div>
                          )}
                        </td>
                        <td className={stockClass}>{inv.stock}</td>
                        <td>
                          {isEditing ? (
                            <div className="action-group">
                              <button type="button" className="btn btn-sm btn-success" onClick={() => handleSaveEdit(product)}>
                                {t.save}
                              </button>
                              <button type="button" className="btn btn-sm btn-secondary" onClick={() => setEditingId(null)}>
                                {t.cancel}
                              </button>
                            </div>
                          ) : (
                            <div className="action-group">
                              <button
                                type="button"
                                className="btn btn-sm btn-primary"
                                disabled={inv.stock <= 0}
                                onClick={() => handleAddToCart(product)}
                              >
                                {t.addCart}
                              </button>
                              {isAdmin && (
                                <>
                                  <button type="button" className="btn btn-sm btn-success" onClick={() => openStockModal(product, 'restock')}>
                                    {t.restock}
                                  </button>
                                  <button type="button" className="btn btn-sm btn-warning" onClick={() => openStockModal(product, 'writeoff')}>
                                    {t.writeOff}
                                  </button>
                                  <button type="button" className="btn btn-sm btn-secondary" onClick={() => startEditing(product)}>
                                    {t.edit}
                                  </button>
                                  <button type="button" className="btn btn-sm btn-danger" onClick={() => handleDeleteProduct(product)}>
                                    {confirmDeleteId === pid ? t.confirmDelete : t.delete}
                                  </button>
                                </>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Recent Sales History */}
          <section className="section-card">
            <h2 className="section-title">{t.recentSales}</h2>
            <div className="table-wrapper" style={{ marginBottom: 0, border: 'none' }}>
              <table className="inventory-table">
                <thead>
                  <tr>
                    <th>Receipt #</th>
                    <th>Time</th>
                    <th>Items</th>
                    <th>{t.discount}</th>
                    <th>{t.total}</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {salesHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} style={{ color: '#64748b', fontSize: 13 }}>No cash sales recorded yet.</td>
                    </tr>
                  ) : (
                    salesHistory.slice(0, 25).map((sale) => (
                      <tr
                        key={sale.receiptNo}
                        style={sale.voided ? { opacity: 0.55, textDecoration: 'line-through' } : undefined}
                      >
                        <td>
                          <strong>{sale.receiptNo}</strong>
                          {sale.voided && <span className="void-badge">VOIDED</span>}
                        </td>
                        <td>{sale.displayTime}</td>
                        <td>{(sale.items || []).map((i) => `${i.quantity}x ${i.name}`).join(', ')}</td>
                        <td>{Number(sale.discount || 0) > 0 ? `-$${Number(sale.discount).toFixed(2)}` : '—'}</td>
                        <td><strong>${Number(sale.total || 0).toFixed(2)}</strong></td>
                        <td>
                          <div className="action-group">
                            <button
                              type="button"
                              className="btn btn-sm btn-secondary"
                              onClick={() => {
                                setLastCompletedSale(sale);
                                setShowReceiptModal(true);
                              }}
                            >
                              {t.receipt}
                            </button>
                            {isAdmin && !sale.voided && (
                              <button type="button" className="btn btn-sm btn-danger" onClick={() => handleVoidSale(sale)}>
                                {t.voidReturn}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Write-Off Log (Admin) */}
          {isAdmin && (
            <section className="section-card">
              <h2 className="section-title">{t.writeOffLog}</h2>
              <div className="table-wrapper" style={{ marginBottom: 0, border: 'none' }}>
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>Time</th>
                      <th>Item</th>
                      <th>Qty Lost</th>
                      <th>Reason</th>
                      <th>Est. Cost Loss</th>
                    </tr>
                  </thead>
                  <tbody>
                    {writeOffLog.length === 0 ? (
                      <tr>
                        <td colSpan={5} style={{ color: '#64748b', fontSize: 13 }}>
                          No damaged or expired write-offs logged yet.
                        </td>
                      </tr>
                    ) : (
                      writeOffLog.slice(0, 25).map((entry) => (
                        <tr key={entry.id}>
                          <td>{entry.timestamp}</td>
                          <td><strong>{entry.productName}</strong></td>
                          <td className="stock-out">-{entry.qty}</td>
                          <td>{entry.reason}</td>
                          <td>${Number(entry.costLoss || 0).toFixed(2)}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          <footer className="shop-footer">{t.copyright}</footer>
        </div>

        {/* Quick Restock / Damaged Write-Off Modal */}
        {stockModalProduct && isAdmin && (
          <div className="modal-backdrop" onClick={() => setStockModalProduct(null)}>
            <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleConfirmStockModal}>
              <div className="modal-header">
                <h2 className="modal-title">
                  {stockModalMode === 'restock' ? 'Quick Restock' : 'Mark Damaged / Expired'}
                </h2>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setStockModalProduct(null)}>
                  {t.close}
                </button>
              </div>
              <p className="shop-subtitle">
                <strong>{stockModalProduct.name}</strong> — Current stock:{' '}
                <strong>{getInventoryRecord(stockModalProduct).stock}</strong>
              </p>
              <label className="field-label" htmlFor="stock-modal-qty">Quantity</label>
              <input
                id="stock-modal-qty"
                className="input input-full"
                type="number"
                min="1"
                step="1"
                value={stockModalQty}
                onChange={(e) => setStockModalQty(e.target.value)}
                autoFocus
                required
              />
              {stockModalMode === 'writeoff' && (
                <>
                  <label className="field-label" htmlFor="stock-modal-reason">
                    Reason (not counted as cash sale)
                  </label>
                  <select
                    id="stock-modal-reason"
                    className="select input-full"
                    value={stockModalReason}
                    onChange={(e) => setStockModalReason(e.target.value)}
                  >
                    <option value="Damaged">Damaged</option>
                    <option value="Expired">Expired</option>
                    <option value="Lost">Lost / Missing</option>
                  </select>
                </>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setStockModalProduct(null)}>
                  {t.cancel}
                </button>
                <button type="submit" className={`btn ${stockModalMode === 'restock' ? 'btn-success' : 'btn-danger'}`}>
                  {stockModalMode === 'restock' ? 'Add to Stock' : 'Deduct Stock'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Receipt Preview Modal */}
        {showReceiptModal && lastCompletedSale && (
          <div className="modal-backdrop" onClick={() => setShowReceiptModal(false)}>
            <div className="modal-card modal-card--receipt" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{t.receipt}</h2>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowReceiptModal(false)}>
                  {t.close}
                </button>
              </div>
              {renderReceiptBody(lastCompletedSale)}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowReceiptModal(false)}>
                  {t.close}
                </button>
                <button type="button" className="btn btn-primary" onClick={() => window.print()}>
                  {t.printReceipt}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Low Stock Shopping List Modal */}
        {showLowStockModal && (
          <div className="modal-backdrop" onClick={() => setShowLowStockModal(false)}>
            <div className="modal-card modal-card--wide" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{t.lowStockLabel} — Shopping List</h2>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowLowStockModal(false)}>
                  {t.close}
                </button>
              </div>
              {dashboardStats.lowStockItems.length === 0 ? (
                <p style={{ color: '#047857', fontWeight: 600 }}>All items are well stocked (&gt; 3).</p>
              ) : (
                <div className="table-wrapper" style={{ marginBottom: 0 }}>
                  <table className="inventory-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Stock</th>
                        <th>Suggested Buy</th>
                        <th>Est. Cost</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardStats.lowStockItems.map((p) => {
                        const cur = getInventoryRecord(p).stock;
                        const buyQty = Math.max(5 - cur, 5);
                        const cost = Number(getProductMeta(p).costPrice || 0);
                        return (
                          <tr key={p.productId || p.id}>
                            <td><strong>{p.name}</strong></td>
                            <td className="stock-low">{cur}</td>
                            <td>{buyQty}</td>
                            <td>${(cost * buyQty).toFixed(2)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowLowStockModal(false)}>
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Change Login Credentials Modal (Admin) */}
        {showAdminCredsModal && isAdmin && (
          <div className="modal-backdrop" onClick={() => setShowAdminCredsModal(false)}>
            <form className="modal-card" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveCredentials}>
              <div className="modal-header">
                <h2 className="modal-title">{t.changeLogin}</h2>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowAdminCredsModal(false)}>
                  {t.close}
                </button>
              </div>
              <label className="field-label" htmlFor="cred-admin-user">Admin Username</label>
              <input
                id="cred-admin-user"
                className="input input-full"
                type="text"
                value={newAdminUser}
                onChange={(e) => setNewAdminUser(e.target.value)}
              />
              <label className="field-label" htmlFor="cred-admin-pass">New Admin Password (leave blank to keep)</label>
              <input
                id="cred-admin-pass"
                className="input input-full"
                type="password"
                value={newAdminPass}
                onChange={(e) => setNewAdminPass(e.target.value)}
              />
              <label className="field-label" htmlFor="cred-emp-user">Employee Username</label>
              <input
                id="cred-emp-user"
                className="input input-full"
                type="text"
                value={newEmpUser}
                onChange={(e) => setNewEmpUser(e.target.value)}
              />
              <label className="field-label" htmlFor="cred-emp-pass">New Employee Password (leave blank to keep)</label>
              <input
                id="cred-emp-pass"
                className="input input-full"
                type="password"
                value={newEmpPass}
                onChange={(e) => setNewEmpPass(e.target.value)}
              />
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAdminCredsModal(false)}>
                  {t.cancel}
                </button>
                <button type="submit" className="btn btn-primary">{t.save}</button>
              </div>
            </form>
          </div>
        )}

        {/* Camera Barcode Scanner Modal */}
        {showCameraModal && (
          <div className="modal-backdrop" onClick={() => setShowCameraModal(false)}>
            <div className="modal-card modal-card--receipt" onClick={(e) => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">{t.cameraModalTitle}</h2>
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowCameraModal(false)}>
                  {t.close}
                </button>
              </div>
              {cameraError ? (
                <div className="error-banner">{cameraError}</div>
              ) : (
                <>
                  <div className="camera-preview-box">
                    <video ref={cameraVideoRef} className="camera-video" autoPlay playsInline muted />
                    <div className="camera-target-box" />
                  </div>
                  <p className="shop-subtitle" style={{ marginTop: 6 }}>{t.cameraHint}</p>
                </>
              )}
              <div className="modal-footer">
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => setShowCameraModal(false)}>
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Printable Receipt Target */}
        {lastCompletedSale && (
          <div id="sabina-printable-receipt" className="sabina-print-only">
            {renderReceiptBody(lastCompletedSale)}
          </div>
        )}
      </div>
    </>
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <SabinaShopApp />
    </AppErrorBoundary>
  );
}