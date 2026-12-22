import React, { useState, useEffect, useCallback } from 'react';

const APP_STYLES = `
* {
  box-sizing: border-box;
}

body {
  margin: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica,
    Arial, sans-serif;
  color: #0f172a;
  background-color: #f1f5f9;
}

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

.lang-toggle-btn.active {
  background: #0f172a;
  color: #ffffff;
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
  background: radial-gradient(
    circle at center,
    rgba(15, 23, 42, 0.25) 0%,
    rgba(15, 23, 42, 0.62) 100%
  );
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

.login-top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.login-brand-pill {
  align-self: flex-start;
  background: #eef2ff;
  color: #3730a3;
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
}

.login-title {
  margin: 4px 0 0;
  font-size: 26px;
  color: #0f172a;
}

.login-subtitle {
  margin: 0 0 6px;
  color: #475569;
  font-size: 14px;
}

.login-footer-note {
  margin-top: 8px;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #64748b;
}

.login-copyright {
  text-align: center;
  font-size: 11px;
  color: #94a3b8;
  margin-top: 2px;
}

.shop-page {
  min-height: 100vh;
  background: #f1f5f9;
  padding: 24px 16px 40px;
}

.shop-container {
  max-width: 1240px;
  margin: 0 auto;
}

.shop-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
}

.shop-title {
  margin: 0;
  font-size: 28px;
  color: #0f172a;
}

.shop-subtitle {
  margin: 4px 0 0;
  color: #475569;
  font-size: 13px;
}

.header-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
}

.closing-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 14px;
}

.closing-periods {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.closing-title {
  font-size: 13px;
  color: #334155;
}

.closing-metrics {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.pill-cash {
  background: #ecfdf5;
  color: #065f46;
  border: 1px solid #a7f3d0;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
}

.pill-profit {
  background: #eff6ff;
  color: #1d4ed8;
  border: 1px solid #bfdbfe;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 700;
}

.sales-log-panel {
  background: #ffffff;
  border: 1px solid #cbd5e1;
  border-radius: 12px;
  padding: 14px 16px;
  margin-bottom: 16px;
}

.sales-log-header {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.sales-log-title {
  font-size: 14px;
  color: #0f172a;
}

.sales-log-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sales-log-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  max-height: 240px;
  overflow-y: auto;
}

.sales-log-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 8px 10px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  font-size: 13px;
}

.sales-log-time {
  color: #475569;
  margin-right: 10px;
}

.sales-log-cashier {
  margin-left: 8px;
}

.sales-log-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.amount-positive {
  color: #047857;
}

.amount-negative {
  color: #b91c1c;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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

.summary-label {
  font-size: 12px;
  color: #64748b;
  font-weight: 600;
}

.summary-value {
  font-size: 24px;
  color: #0f172a;
}

.summary-cash {
  color: #047857;
}

.profit-positive {
  color: #047857;
}

.profit-negative {
  color: #b91c1c;
}

.add-form {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 14px;
}

.add-form-wrap {
  align-items: center;
}

.toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
}

.toolbar-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.filter-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.field-label {
  font-size: 13px;
  font-weight: 600;
  color: #334155;
}

.input {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  padding: 9px 12px;
  font-size: 14px;
  background: #ffffff;
  color: #0f172a;
}

.input:focus {
  outline: 2px solid #2563eb;
  outline-offset: 1px;
}

.input-name {
  flex: 1 1 220px;
}

.input-small {
  width: 115px;
}

.input-expiry {
  width: 155px;
}

.input-search {
  width: 240px;
}

.input-cash {
  width: 140px;
}

.input-inline {
  padding: 6px 8px;
  font-size: 13px;
}

.input-price-inline {
  width: 90px;
}

.input-edit-date {
  width: 138px;
}

.input-edit-batch {
  width: 95px;
}

.btn {
  border: none;
  border-radius: 8px;
  padding: 9px 14px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.15s ease;
}

.btn:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-full {
  width: 100%;
  margin-top: 6px;
}

.btn-sm {
  padding: 6px 10px;
  font-size: 12px;
}

.btn-primary {
  background: #2563eb;
  color: #ffffff;
}

.btn-secondary {
  background: #e2e8f0;
  color: #0f172a;
}

.btn-success {
  background: #059669;
  color: #ffffff;
}

.btn-info {
  background: #0284c7;
  color: #ffffff;
}

.btn-danger {
  background: #dc2626;
  color: #ffffff;
}

.btn-danger-outline {
  background: #ffffff;
  color: #dc2626;
  border: 1px solid #fca5a5;
}

.btn-ghost {
  background: transparent;
  color: #334155;
  border: 1px solid #cbd5e1;
}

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

.btn-filter.active {
  background: #0f172a;
  color: #ffffff;
  border-color: #0f172a;
}

.btn-filter-low {
  border-color: #f59e0b;
  color: #92400e;
  background: #fffbeb;
}

.btn-filter-expiry {
  border-color: #f97316;
  color: #9a3412;
  background: #fff7ed;
}

.cart-panel {
  background: #ffffff;
  border: 2px solid #2563eb;
  border-radius: 12px;
  padding: 16px;
  margin-bottom: 16px;
}

.cart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.cart-title {
  margin: 0;
  font-size: 18px;
}

.cart-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 14px;
}

.cart-item-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 8px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.cart-item-info {
  flex: 1 1 220px;
}

.cart-item-controls {
  display: flex;
  align-items: center;
  gap: 8px;
}

.cart-qty {
  min-width: 24px;
  text-align: center;
}

.cart-line-total {
  min-width: 72px;
  text-align: right;
}

.cart-checkout-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 14px;
  border-top: 1px solid #e2e8f0;
  padding-top: 12px;
}

.cart-inputs {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: flex-end;
}

.cart-field-label {
  font-size: 12px;
  color: #64748b;
  display: block;
}

.cart-total-value {
  font-size: 22px;
  color: #0f172a;
}

.quick-bills {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.cart-summary-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}

.change-box {
  text-align: right;
}

.change-label {
  font-size: 12px;
  color: #64748b;
}

.change-value {
  font-size: 20px;
}

.change-due {
  color: #047857;
}

.change-short {
  color: #dc2626;
}

.last-sale-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 10px;
}

.last-sale-title {
  color: #065f46;
}

.last-sale-actions {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.table-wrapper {
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow-x: auto;
}

.inventory-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.inventory-table th {
  text-align: left;
  padding: 12px 14px;
  background: #f8fafc;
  color: #475569;
  font-size: 12px;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  border-bottom: 1px solid #e2e8f0;
}

.inventory-table td {
  padding: 12px 14px;
  border-bottom: 1px solid #f1f5f9;
  vertical-align: middle;
}

.actions-col {
  text-align: center;
}

.empty-row {
  text-align: center;
  padding: 28px;
  color: #64748b;
}

.item-name {
  font-weight: 600;
  color: #0f172a;
}

.edit-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.edit-subrow {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.meta-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.expiry-pill {
  font-size: 11px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
}

.expiry-pill--expired {
  background: #fee2e2;
  color: #991b1b;
}

.expiry-pill--urgent {
  background: #ffedd5;
  color: #9a3412;
}

.expiry-pill--warning {
  background: #fef9c3;
  color: #854d0e;
}

.expiry-pill--ok {
  background: #f1f5f9;
  color: #475569;
}

.batch-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 999px;
  background: #eef2ff;
  color: #3730a3;
}

.row-expired {
  background: #fef2f2;
}

.row-urgent {
  background: #fff7ed;
}

.row-warning {
  background: #fefce8;
}

.badge {
  display: inline-block;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.badge-electronics {
  background: #dbeafe;
  color: #1e40af;
}

.badge-cosmetics {
  background: #fce7f3;
  color: #9d174d;
}

.margin-sub {
  font-size: 11px;
  font-weight: 600;
}

.stock-count {
  font-weight: 700;
}

.stock-ok {
  color: #047857;
}

.stock-low {
  color: #b45309;
}

.stock-out {
  color: #dc2626;
}

.cash-cell {
  font-weight: 700;
  color: #047857;
}

.row-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.row-actions-centered {
  justify-content: center;
}

.error-banner {
  background: #fef2f2;
  color: #b91c1c;
  border: 1px solid #fecaca;
  border-radius: 8px;
  padding: 10px 12px;
  font-size: 13px;
}

.toast {
  position: fixed;
  top: 18px;
  right: 18px;
  z-index: 9999;
  background: #0f172a;
  color: #ffffff;
  padding: 12px 16px;
  border-radius: 10px;
  font-size: 14px;
  font-weight: 600;
  box-shadow: 0 10px 25px rgba(15, 23, 42, 0.25);
}

.toast-error {
  background: #b91c1c;
}

.shop-footer {
  margin-top: 24px;
  padding-top: 12px;
  text-align: center;
  font-size: 12px;
  color: #64748b;
}

.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10000;
  padding: 16px;
}

.modal-card {
  background: #ffffff;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 20px 45px rgba(15, 23, 42, 0.35);
}

.modal-card--receipt {
  width: 100%;
  max-width: 380px;
}

.modal-card--low-stock {
  width: 100%;
  max-width: 560px;
  max-height: 85vh;
  overflow-y: auto;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-bottom: 12px;
}

.modal-title {
  margin: 0;
  font-size: 18px;
}

.low-stock-table {
  font-size: 13px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 14px;
}

.receipt-sheet {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
  color: #0f172a;
}

.receipt-header {
  text-align: center;
  border-bottom: 1px dashed #334155;
  padding-bottom: 8px;
  margin-bottom: 8px;
}

.receipt-brand {
  font-size: 18px;
  font-weight: 800;
}

.receipt-sub {
  font-size: 12px;
}

.receipt-meta {
  font-size: 12px;
  margin-bottom: 8px;
}

.receipt-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.receipt-th-left {
  text-align: left;
  border-bottom: 1px solid #334155;
  padding-bottom: 4px;
}

.receipt-th-center {
  text-align: center;
  border-bottom: 1px solid #334155;
  padding-bottom: 4px;
}

.receipt-th-right {
  text-align: right;
  border-bottom: 1px solid #334155;
  padding-bottom: 4px;
}

.receipt-item-cell {
  padding: 4px 2px;
  vertical-align: top;
}

.receipt-unit-price {
  font-size: 11px;
  color: #475569;
}

.receipt-qty-cell {
  text-align: center;
  padding: 4px 2px;
  vertical-align: top;
}

.receipt-total-cell {
  text-align: right;
  padding: 4px 2px;
  vertical-align: top;
}

.receipt-totals {
  border-top: 1px dashed #334155;
  margin-top: 8px;
  padding-top: 8px;
  font-size: 13px;
}

.receipt-total-row {
  display: flex;
  justify-content: space-between;
  font-weight: 800;
}

.receipt-line-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  margin-top: 4px;
}

.receipt-change-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 700;
  margin-top: 4px;
}

.receipt-footer {
  text-align: center;
  border-top: 1px dashed #334155;
  margin-top: 10px;
  padding-top: 8px;
  font-size: 11px;
}

.receipt-thanks {
  font-weight: 700;
  margin-bottom: 4px;
}

.sabina-print-only {
  display: none;
}

@media print {
  body * {
    visibility: hidden;
  }

  #sabina-printable-receipt,
  #sabina-printable-receipt * {
    visibility: visible;
  }

  #sabina-printable-receipt {
    display: block;
    position: fixed;
    left: 0;
    top: 0;
    width: 80mm;
    padding: 8px;
    background: #ffffff;
    color: #000000;
  }
}
`;

const GATEWAY_URL = 'http://localhost:8082';
const CATEGORY_STORAGE_KEY = 'sabina_item_categories';
const ORDER_TIMESTAMPS_KEY = 'sabina_order_timestamps';
const LOCAL_SALES_LOG_KEY = 'sabina_local_sales_log';
const ITEM_META_STORAGE_KEY = 'sabina_item_meta';
const SESSION_TOKEN_KEY = 'sabina_auth_token';
const SESSION_USER_KEY = 'sabina_auth_user';
const LANGUAGE_STORAGE_KEY = 'sabina_ui_lang';
const ADMIN_OVERRIDE_KEY = 'sabina_admin_override';
const ADMIN_USERS = ['fridom', 'admin'];

const TRANSLATIONS = {
  en: {
    shopName: 'Sabina Shop',
    shopNameUpper: 'SABINA SHOP',
    brandPill: 'Electronics & Cosmetics',
    electronics: 'Electronics',
    cosmetics: 'Cosmetics',
    electronicsUpper: 'ELECTRONICS',
    cosmeticsUpper: 'COSMETICS',
    all: 'All',
    searchScope: 'Search',
    loginSubtitle: 'Sign in to open your offline cash counter & inventory',
    admin: 'Admin',
    employee: 'Employee',
    employeeSellOnly: 'Employee — Sell Only',
    username: 'Username',
    password: 'Password',
    signIn: 'Sign In',
    signingIn: 'Signing In...',
    offlineReady: '100% Offline Ready',
    localMysqlSync: 'Local MySQL Sync',
    allRightsReserved: 'All rights reserved.',
    signedInAs: 'Signed in as',
    synced: 'Synced',
    adminEdit: 'Admin Edit',
    doneEditing: 'Done Editing',
    refreshDb: 'Refresh DB',
    syncing: 'Syncing...',
    signOut: 'Sign Out',
    closingReport: 'Closing Report:',
    today: 'Today',
    thisMonth: 'This Month',
    allTime: 'All Time',
    todaysCashDrawer: "Today's Cash Drawer",
    soldShort: 'sold',
    todaysNetProfit: "Today's Net Profit",
    salesLog: 'Sales Log',
    hideSalesLog: 'Hide Sales Log',
    exportCsv: 'Export CSV',
    todaysSalesLogTitle: "Today's Sales Log (Tracked by Minute)",
    units: 'unit(s)',
    cash: 'cash',
    clearLocalLog: 'Clear Local Log',
    noSalesToday:
      'No sales recorded today yet. Sell an item to see minute-by-minute entries here.',
    itemsLabel: 'Items',
    inStock: 'In Stock',
    elecShort: 'Elec',
    cosmShort: 'Cosm',
    unitsSold: 'Units Sold',
    cashSales: 'Cash Sales',
    netProfit: 'Net Profit',
    adminOnlyAfterCost: 'Admin-only (after cost)',
    lastAdded: 'Last Added',
    itemNamePlaceholder: 'Item name (e.g., USB-C Charger, Matte Lipstick)',
    sellPricePlaceholder: 'Sell ($)',
    costPricePlaceholder: 'Cost ($)',
    qtyPlaceholder: 'Qty',
    batchPlaceholder: 'Batch #',
    addItemBtn: '+ Add Item',
    expiryAlerts: 'Expiry Alerts',
    searchPlaceholder: 'Search items...',
    cashCart: 'Cash Cart',
    cartItemSingular: 'item',
    cartItemPlural: 'items',
    cashCartSubtitle:
      'Add multiple items and enter cash received to calculate change due',
    clearCart: 'Clear Cart',
    each: 'each',
    remove: 'Remove',
    cartTotal: 'Cart Total',
    subtotal: 'Subtotal',
    discountLabel: 'Discount',
    discountPercent: '% Off',
    discountDollar: '$ Off',
    cashReceivedLabel: 'Cash Received ($)',
    exact: 'Exact',
    shortBy: 'Short By',
    changeDue: 'Change Due',
    processingSale: 'Processing Sale...',
    completeCashSale: 'Complete Cash Sale',
    lastCashSale: 'Last Cash Sale',
    total: 'Total',
    totalUpper: 'TOTAL',
    cashPaid: 'Cash Paid',
    previewReceipt: 'Preview Receipt',
    printReceipt: 'Print Receipt',
    dismiss: 'Dismiss',
    close: 'Close',
    colItemName: 'Item Name',
    colCategory: 'Category',
    colPrice: 'Price',
    colCostAdmin: 'Cost (Admin)',
    colInStock: 'In Stock',
    colSold: 'Sold',
    colRestocked: 'Restocked',
    colCashTotal: 'Cash Total',
    colActions: 'Actions',
    emptyExpiring: 'No items are expired or expiring within 60 days.',
    emptyAdmin:
      'No items yet. Use the form above to add electronics or cosmetics manually.',
    emptyEmployee: 'No items in inventory yet. Ask an Admin to add items.',
    save: 'Save',
    cancel: 'Cancel',
    confirm: 'Confirm',
    addCart: 'Add Cart',
    sellOne: '- Sell 1',
    restockOne: '+ Restock',
    edit: 'Edit',
    perEach: '/ea',
    batchLabel: 'Batch',
    expired: 'EXPIRED',
    expiresIn: 'Expires in',
    daysShort: 'd',
    expShort: 'Exp',
    receiptTitle: 'CASH SALES RECEIPT',
    receiptNo: 'Receipt #',
    dateLabel: 'Date',
    cashierLabel: 'Cashier',
    paymentCash: 'Payment: CASH',
    colItem: 'Item',
    colQty: 'Qty',
    colTotal: 'Total',
    receiptThanks: 'Thank you for shopping at Sabina Shop!',
    receiptElectronicsNote: 'Electronics: Keep receipt for warranty service.',
    receiptCosmeticsNote: 'Cosmetics: Final sale once opened.',
    staff: 'Staff',
  },
  ti: {
    shopName: 'ሳቢና ድኳን',
    shopNameUpper: 'ሳቢና ድኳን',
    brandPill: 'ኤሌክትሮኒክስን ኮስሜቲክስን',
    electronics: 'ኤሌክትሮኒክስ',
    cosmetics: 'ኮስሜቲክስ',
    electronicsUpper: 'ኤሌክትሮኒክስ',
    cosmeticsUpper: 'ኮስሜቲክስ',
    all: 'ኩሉ',
    searchScope: 'ድለይ',
    loginSubtitle: 'ካዝናን ክምችትን ንምኽፋት ይእተዉ',
    admin: 'ኣድሚን',
    employee: 'ሰራሕተኛ',
    employeeSellOnly: 'ሰራሕተኛ — መሸጣ ጥራይ',
    username: 'ሽም ተጠቃሚ',
    password: 'መሕለፊ ቃል',
    signIn: 'እቶ',
    signingIn: 'ይኣቱ ኣሎ...',
    offlineReady: '100% ብዘይ ኢንተርነት',
    localMysqlSync: 'ናይ ውሽጢ MySQL ምዝመዛ',
    allRightsReserved: 'ኩሉ መሰላት ሕሉው እዩ።',
    signedInAs: 'ዝኣተወ ተጠቃሚ',
    synced: 'ተመሳሲሉ',
    adminEdit: 'ኣድሚን ኣርም',
    doneEditing: 'ምእራም ወዲእካ',
    refreshDb: 'ዳታቤዝ ኣሐድስ',
    syncing: 'የሐድስ...',
    signOut: 'ውጻእ',
    closingReport: 'ጸብጻብ መዕጸዊ:',
    today: 'ሎሚ',
    thisMonth: 'እዚ ወርሒ',
    allTime: 'ኩሉ ግዜ',
    todaysCashDrawer: 'ናይ ሎሚ ካዝና ጥረ ገንዘብ',
    soldShort: 'ተሸይጡ',
    todaysNetProfit: 'ናይ ሎሚ ጽሩይ መኽሰብ',
    salesLog: 'መዝገብ መሸጣ',
    hideSalesLog: 'መዝገብ መሸጣ ሕባእ',
    exportCsv: 'CSV ኣውጽእ',
    todaysSalesLogTitle: 'ናይ ሎሚ መዝገብ መሸጣ (ብደቒቕ)',
    units: 'ኣሃዱ',
    cash: 'ጥረ ገንዘብ',
    clearLocalLog: 'ናይ ውሽጢ መዝገብ ኣጽሪ',
    noSalesToday: 'ሎሚ ዝተመዝገበ መሸጣ የለን።',
    itemsLabel: 'ኣቕሑ',
    inStock: 'ኣብ መኽዘን',
    elecShort: 'ኤሌክ',
    cosmShort: 'ኮስም',
    unitsSold: 'ዝተሸጠ ኣሃዱ',
    cashSales: 'መሸጣ ጥረ ገንዘብ',
    netProfit: 'ጽሩይ መኽሰብ',
    adminOnlyAfterCost: 'ንኣድሚን ጥራይ (ድሕሪ ዋጋ)',
    lastAdded: 'ዝተወሰኸ',
    itemNamePlaceholder: 'ሽም ኣቕሓ',
    sellPricePlaceholder: 'ዋጋ ($)',
    costPricePlaceholder: 'ዋጋ ዕዳ ($)',
    qtyPlaceholder: 'ብዝሒ',
    batchPlaceholder: 'ባች #',
    addItemBtn: '+ ኣቕሓ ወስኽ',
    expiryAlerts: 'መጠንቀቕታ ምሕላፍ',
    searchPlaceholder: 'ኣቕሓ ድለ...',
    cashCart: 'ጋሪ ጥረ ገንዘብ',
    cartItemSingular: 'ኣቕሓ',
    cartItemPlural: 'ኣቕሑ',
    cashCartSubtitle: 'ብዙሕ ኣቕሑ ወሲኽካ ዝተዋህበ ገንዘብ ኣእቱ',
    clearCart: 'ጋሪ ኣጽሪ',
    each: 'ነፍሲ ወከፍ',
    remove: 'ኣልግስ',
    cartTotal: 'ድምር ጋሪ',
    subtotal: 'ንኡስ ድምር',
    discountLabel: 'ምንካይ ዋጋ',
    discountPercent: '% ቅናሽ',
    discountDollar: '$ ቅናሽ',
    cashReceivedLabel: 'ዝተቐበልካዮ ገንዘብ ($)',
    exact: 'ልክዕ',
    shortBy: 'ዝጎደለ',
    changeDue: 'ዝምለስ ገንዘብ',
    processingSale: 'ይሰርሕ ኣሎ...',
    completeCashSale: 'መሸጣ ዛዝም',
    lastCashSale: 'ናይ መወዳእታ መሸጣ',
    total: 'ድምር',
    totalUpper: 'ድምር',
    cashPaid: 'ዝተኸፍለ',
    previewReceipt: 'ደረሰኝ ርአ',
    printReceipt: 'ደረሰኝ ሕተም',
    dismiss: 'ዕጾ',
    close: 'ዕጾ',
    colItemName: 'ሽም ኣቕሓ',
    colCategory: 'ዓይነት',
    colPrice: 'ዋጋ',
    colCostAdmin: 'ዋጋ ዕዳ',
    colInStock: 'ኣብ መኽዘን',
    colSold: 'ዝተሸጠ',
    colRestocked: 'ዝተመልአ',
    colCashTotal: 'ድምር ገንዘብ',
    colActions: 'ተግባራት',
    emptyExpiring: 'ኣብ ውሽጢ 60 መዓልቲ ዝሓልፍ ኣቕሓ የለን።',
    emptyAdmin: 'ገና ኣቕሓ የለን።',
    emptyEmployee: 'ኣብ መኽዘን ኣቕሓ የለን።',
    save: 'ዓቅብ',
    cancel: 'ሰርዝ',
    confirm: 'ኣረጋግጽ',
    addCart: 'ናብ ጋሪ',
    sellOne: '- 1 ሽጥ',
    restockOne: '+ ምላእ',
    edit: 'ኣርም',
    perEach: '/ነፍሲ',
    batchLabel: 'ባች',
    expired: 'ሓሊፉ',
    expiresIn: 'ኣብ',
    daysShort: 'መዓልቲ',
    expShort: 'ዕለት',
    receiptTitle: 'ደረሰኝ መሸጣ',
    receiptNo: 'ቁጽሪ ደረሰኝ',
    dateLabel: 'ዕለት',
    cashierLabel: 'ተቐባሊ ገንዘብ',
    paymentCash: 'ክፍሊት: ጥረ ገንዘብ',
    colItem: 'ኣቕሓ',
    colQty: 'ብዝሒ',
    colTotal: 'ድምር',
    receiptThanks: 'ኣብ ሳቢና ድኳን ስለ ዝዓደጉ የቐንየልና!',
    receiptElectronicsNote: 'ኤሌክትሮኒክስ: ደረሰኝ ንዋሕስ ዓቅብ።',
    receiptCosmeticsNote: 'ኮስሜቲክስ: ምስ ተኸፍተ ኣይምለስን።',
    staff: 'ሰራሕተኛ',
  },
};

export default function App() {
  const [lang, setLang] = useState(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      return saved === 'ti' ? 'ti' : 'en';
    } catch {
      return 'en';
    }
  });

  const handleLanguageChange = useCallback((nextLang) => {
    const safeLang = nextLang === 'ti' ? 'ti' : 'en';
    setLang(safeLang);
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, safeLang);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;

  const getCategoryLabel = useCallback(
    (category) => {
      if (category === 'All') return t.all;
      if (category === 'Cosmetics') return t.cosmetics;
      if (category === 'Electronics') return t.electronics;
      return category;
    },
    [t]
  );

  const [token, setToken] = useState(
    () => sessionStorage.getItem(SESSION_TOKEN_KEY) || ''
  );
  const [signedInUser, setSignedInUser] = useState(
    () => sessionStorage.getItem(SESSION_USER_KEY) || ''
  );
  const [adminOverride, setAdminOverride] = useState(() => loadAdminOverride());
  const [username, setUsername] = useState(
    () => loadAdminOverride()?.username || 'Fridom'
  );
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [showAdminCredsModal, setShowAdminCredsModal] = useState(false);
  const [credsCurrentPassword, setCredsCurrentPassword] = useState('');
  const [credsNewUsername, setCredsNewUsername] = useState('');
  const [credsNewPassword, setCredsNewPassword] = useState('');
  const [credsConfirmPassword, setCredsConfirmPassword] = useState('');
  const [credsError, setCredsError] = useState('');
  const [isSavingCreds, setIsSavingCreds] = useState(false);

  const isAdmin = checkIsAdmin(token, signedInUser, adminOverride);

  // Core backend data state
  const [products, setProducts] = useState([]);
  const [inventoryList, setInventoryList] = useState([]);
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  // Local metadata state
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

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMinuteTick((tick) => tick + 1);
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newPrice, setNewPrice] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newBatchCode, setNewBatchCode] = useState('');
  const [lastAddedItem, setLastAddedItem] = useState(null);

  const [adminEditMode, setAdminEditMode] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Electronics');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editBatchCode, setEditBatchCode] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [stockModalMode, setStockModalMode] = useState('restock'); // 'restock' | 'writeoff'
  const [stockModalQty, setStockModalQty] = useState('10');
  const [stockModalReason, setStockModalReason] = useState('Damaged');
  const [isUpdatingStock, setIsUpdatingStock] = useState(false);

  const [filterCategory, setFilterCategory] = useState('All');
  const [filterExpiringOnly, setFilterExpiringOnly] = useState(false);
  const [filterLowStockOnly, setFilterLowStockOnly] = useState(false);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [salesPeriod, setSalesPeriod] = useState('Today');

  const [cart, setCart] = useState([]);
  const [discountType, setDiscountType] = useState('percent'); // 'percent' | 'dollar'
  const [discountValue, setDiscountValue] = useState('');
  const [cashReceived, setCashReceived] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState(null);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [voidingSaleKey, setVoidingSaleKey] = useState(null);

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

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthError('');
    setIsLoggingIn(true);
    try {
      const enteredUser = username.trim();
      const override = loadAdminOverride();
      let loginUser = enteredUser;
      let loginPass = password;

      // If Admin updated username/password locally, map to backend default credentials when matched
      if (override && override.username && override.password) {
        const matchesOverride =
          normalizeName(enteredUser) === normalizeName(override.username) &&
          password === override.password;
        const matchesDefaultAdmin =
          ADMIN_USERS.includes(normalizeName(enteredUser)) &&
          password === (override.backendPassword || 'password123');

        if (matchesOverride) {
          loginUser = override.backendUsername || 'Fridom';
          loginPass = override.backendPassword || 'password123';
        } else if (matchesDefaultAdmin) {
          setAuthError('Invalid username or password.');
          setIsLoggingIn(false);
          return;
        }
      }

      const params = new URLSearchParams({
        username: loginUser,
        password: loginPass,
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
      sessionStorage.setItem(SESSION_USER_KEY, enteredUser);
      setToken(jwt);
      setSignedInUser(enteredUser);
      setAdminEditMode(false);
    } catch {
      setAuthError(
        `Cannot reach login server at ${GATEWAY_URL}. Make sure Sabina Shop containers are running.`
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const openAdminCredsModal = () => {
    if (!isAdmin) return;
    setCredsCurrentPassword('');
    setCredsNewUsername(signedInUser || adminOverride?.username || 'Fridom');
    setCredsNewPassword('');
    setCredsConfirmPassword('');
    setCredsError('');
    setShowAdminCredsModal(true);
  };

  const handleSaveAdminCreds = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    setCredsError('');

    const nextUser = credsNewUsername.trim();
    if (!nextUser) {
      setCredsError(
        lang === 'ti'
          ? 'ሓድሽ ሽም ተጠቃሚ ኣእቱ።'
          : 'Please enter a new admin username.'
      );
      return;
    }
    if (credsNewPassword.length < 4) {
      setCredsError(
        lang === 'ti'
          ? 'መሕለፊ ቃል ብውሕዱ 4 ፊደላት ክኸውን ኣለዎ።'
          : 'New password must be at least 4 characters.'
      );
      return;
    }
    if (credsNewPassword !== credsConfirmPassword) {
      setCredsError(
        lang === 'ti' ? 'መሕለፊ ቃላት ኣይተመሳሰሉን።' : 'New passwords do not match.'
      );
      return;
    }

    const currentExpectedPass = adminOverride?.password || 'password123';
    if (credsCurrentPassword !== currentExpectedPass) {
      setCredsError(
        lang === 'ti'
          ? 'ናይ ሕጂ መሕለፊ ቃል ጌጋ እዩ።'
          : 'Current password is incorrect.'
      );
      return;
    }

    setIsSavingCreds(true);
    try {
      // Try backend auth-service endpoint if available
      const backendRes = await fetch(`${GATEWAY_URL}/auth/admin/credentials`, {
        method: 'PUT',
        headers: authHeaders({ 'Content-Type': 'application/json' }),
        body: JSON.stringify({
          currentPassword: credsCurrentPassword,
          newUsername: nextUser,
          newPassword: credsNewPassword,
        }),
      }).catch(() => null);

      const savedOverride = {
        username: nextUser,
        password: credsNewPassword,
        backendUsername:
          backendRes && backendRes.ok
            ? nextUser
            : adminOverride?.backendUsername || 'Fridom',
        backendPassword:
          backendRes && backendRes.ok
            ? credsNewPassword
            : adminOverride?.backendPassword || 'password123',
      };

      localStorage.setItem(ADMIN_OVERRIDE_KEY, JSON.stringify(savedOverride));
      setAdminOverride(savedOverride);
      sessionStorage.setItem(SESSION_USER_KEY, nextUser);
      setSignedInUser(nextUser);
      setUsername(nextUser);
      setShowAdminCredsModal(false);
      showToast(
        lang === 'ti'
          ? 'ናይ ኣድሚን ሽምን መሕለፊ ቃልን ተቐይሩ።'
          : `Admin login updated (${nextUser}).`
      );
    } catch (err) {
      setCredsError(err.message || 'Could not update admin login.');
    } finally {
      setIsSavingCreds(false);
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

  const getExpiryStatus = useCallback(
    (expiryDateStr) => {
      if (!expiryDateStr) {
        return { status: 'none', daysLeft: null, label: '' };
      }
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [y, m, d] = String(expiryDateStr).split('-').map(Number);
      if (!y || !m || !d) {
        return { status: 'none', daysLeft: null, label: '' };
      }
      const expDate = new Date(y, m - 1, d);
      const diffDays = Math.ceil(
        (expDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (diffDays < 0) {
        return {
          status: 'expired',
          daysLeft: diffDays,
          label: `${t.expired} (${expiryDateStr})`,
        };
      }
      if (diffDays <= 30) {
        return {
          status: 'urgent',
          daysLeft: diffDays,
          label: `${t.expiresIn} ${diffDays}${t.daysShort} (${expiryDateStr})`,
        };
      }
      if (diffDays <= 60) {
        return {
          status: 'warning',
          daysLeft: diffDays,
          label: `${t.expiresIn} ${diffDays}${t.daysShort} (${expiryDateStr})`,
        };
      }
      return {
        status: 'ok',
        daysLeft: diffDays,
        label: `${t.expShort}: ${expiryDateStr}`,
      };
    },
    [t]
  );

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
      const finalPid =
        createdProduct.productId || String(createdProduct.id || pid);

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
      const res = await fetch(`${GATEWAY_URL}/api/products/${targetId}`, {
        method: 'DELETE',
        headers: authHeaders(),
      });
      if (!res.ok) {
        throw new Error(`Product delete failed (${res.status})`);
      }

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

      removeCategoryLocally(pid);
      removeItemMetaLocally(pid);
      setSavedCategories(loadSavedCategories());
      setItemMeta(loadItemMeta());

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
          : `Removed from Products, but InventoryService returned ${
              invStatus || 'error'
            } — rebuild inventory-service in Docker`,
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

  const openStockModal = (product, mode = 'restock') => {
    if (!isAdmin) return;
    setStockModalProduct(product);
    setStockModalMode(mode);
    setStockModalQty(mode === 'restock' ? '10' : '1');
    setStockModalReason('Damaged');
  };

  const handleSubmitStockModal = async (e) => {
    e.preventDefault();
    if (!isAdmin || !stockModalProduct || isUpdatingStock) return;
    const qty = parseInt(stockModalQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      showToast('Please enter a valid quantity greater than 0.', true);
      return;
    }

    const invStats = getInventoryRecord(stockModalProduct);
    const pid =
      invStats.record?.productId ||
      stockModalProduct.productId ||
      toConsistentProductId(stockModalProduct.name);

    setIsUpdatingStock(true);
    try {
      if (stockModalMode === 'restock') {
        await addInventoryToBackend(pid, stockModalProduct.name, qty);
        await loadShopData(false);
        showToast(`Restocked +${qty} ${stockModalProduct.name}`);
      } else {
        if (invStats.stock < qty) {
          showToast(
            `Only ${invStats.stock} in stock for ${stockModalProduct.name}`,
            true
          );
          setIsUpdatingStock(false);
          return;
        }
        const deductRes = await fetch(`${GATEWAY_URL}/api/inventory/deduct`, {
          method: 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({
            productId: pid,
            productName: stockModalProduct.name,
            quantity: qty,
          }),
        });
        if (!deductRes.ok) {
          throw new Error(`Inventory deduction failed (${deductRes.status})`);
        }
        const deducted = await deductRes.json().catch(() => false);
        if (deducted === false) {
          throw new Error(
            `Not enough stock in InventoryService for ${stockModalProduct.name}`
          );
        }
        await loadShopData(false);
        showToast(
          `Write-off logged: -${qty} ${stockModalProduct.name} (${stockModalReason}, $0 cash sale)`
        );
      }
      setStockModalProduct(null);
    } catch (err) {
      showToast(`Stock update failed: ${err.message}`, true);
    } finally {
      setIsUpdatingStock(false);
    }
  };

  const recordSingleSaleToBackend = async (product, qty) => {
    const invStats = getInventoryRecord(product);
    const pid =
      invStats.record?.productId ||
      product.productId ||
      toConsistentProductId(product.name);
    const unitPrice = Number(product.price || 0);
    const lineTotal = unitPrice * qty;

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

    const updatedLog = saveLocalSaleEntry({
      id:
        createdOrderId ||
        `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
    setDiscountValue('');
    setCashReceived('');
  };

  const handleCompleteCartCheckout = async () => {
    if (cart.length === 0 || isCheckingOut) return;
    const subtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
    const rawDiscount = parseFloat(discountValue);
    const computedDiscount =
      !Number.isNaN(rawDiscount) && rawDiscount > 0
        ? discountType === 'percent'
          ? Math.min(subtotal, (subtotal * Math.min(rawDiscount, 100)) / 100)
          : Math.min(subtotal, rawDiscount)
        : 0;
    const total = Math.max(0, subtotal - computedDiscount);
    const paid =
      cashReceived.trim() === '' ? total : parseFloat(cashReceived);

    if (Number.isNaN(paid) || paid < total) {
      showToast('Cash received is less than the cart total.', true);
      return;
    }

    setIsCheckingOut(true);
    try {
      const discountRatio = subtotal > 0 ? total / subtotal : 1;
      for (const item of cart) {
        const discountedUnitPrice = Number(item.price || 0) * discountRatio;
        await recordSingleSaleToBackend(
          { ...item.product, price: discountedUnitPrice },
          item.quantity
        );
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
        subtotal,
        discountType,
        discountInput: rawDiscount > 0 ? rawDiscount : 0,
        discountAmount: computedDiscount,
        total,
        cashReceived: paid,
        changeDue: change,
      });

      setCart([]);
      setDiscountValue('');
      setCashReceived('');
      await loadShopData(true);
      showToast(
        `Cash sale complete! Total $${total.toFixed(
          2
        )} · Change due $${change.toFixed(2)}`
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

  const handleVoidSale = async (entry) => {
    if (!isAdmin || !entry || voidingSaleKey) return;
    const key = entry.key;
    setVoidingSaleKey(key);
    try {
      const matchedProduct = products.find(
        (p) => normalizeName(p.name) === normalizeName(entry.productName)
      );
      const invMatch = inventoryList.find(
        (inv) =>
          normalizeName(inv.productName) === normalizeName(entry.productName)
      );
      const pid =
        invMatch?.productId ||
        matchedProduct?.productId ||
        toConsistentProductId(entry.productName);
      const restoreQty = Math.max(1, Number(entry.quantity || 1));

      if (pid) {
        await addInventoryToBackend(pid, entry.productName, restoreQty);
      }

      const nowIso = new Date().toISOString();
      const voidEntry = {
        id: `void-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        productId: pid,
        productName: entry.productName,
        quantity: -restoreQty,
        price: -Math.abs(Number(entry.price || 0)),
        cashier: `VOID:${signedInUser || 'Admin'}`,
        timestamp: nowIso,
      };

      const existingLog = loadLocalSalesLog();
      const filteredLog = existingLog.filter((item, idx) => {
        const d = getOrderDateObj(item);
        const itemKey = `${getOrderKey(item) || idx}-${d ? d.getTime() : 0}`;
        return itemKey !== key;
      });
      const updatedLog = [...filteredLog, voidEntry];
      localStorage.setItem(LOCAL_SALES_LOG_KEY, JSON.stringify(updatedLog));
      setLocalSalesLog(updatedLog);

      await loadShopData(false);
      showToast(
        lang === 'ti'
          ? `መሸጣ ተሰሪዙ (+${restoreQty} ${entry.productName} ናብ መኽዘን ተመሊሱ)`
          : `Voided sale & restored +${restoreQty} ${entry.productName} to stock`
      );
    } catch (err) {
      showToast(`Void sale failed: ${err.message}`, true);
    } finally {
      setVoidingSaleKey(null);
    }
  };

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

  const costByName = {};
  products.forEach((p) => {
    const meta = getProductMeta(p);
    if (meta.costPrice != null && !Number.isNaN(Number(meta.costPrice))) {
      costByName[normalizeName(p.name)] = Number(meta.costPrice);
    }
  });

  const mysqlTodayCount = orders.filter((ord) =>
    isSameDay(getOrderDateObj(ord))
  ).length;
  const localTodaySales = localSalesLog.filter((entry) =>
    isSameDay(getOrderDateObj(entry))
  );
  const effectiveOrders =
    orders.length > 0 &&
    (salesPeriod !== 'Today' ||
      mysqlTodayCount > 0 ||
      localTodaySales.length === 0)
      ? orders
      : localSalesLog;

  let todayCashTotal = 0;
  let todayUnitsSold = 0;
  let todayProfitTotal = 0;

  const todayOrdersSource = mysqlTodayCount > 0 ? orders : localSalesLog;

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

  let allInStock = 0;
  let electronicsInStock = 0;
  let cosmeticsInStock = 0;
  let expiringAlertCount = 0;
  const lowStockProducts = [];

  products.forEach((p) => {
    const stock = getInventoryRecord(p).stock;
    const cat = getCategory(p);
    allInStock += stock;
    if (cat === 'Cosmetics') {
      cosmeticsInStock += stock;
    } else {
      electronicsInStock += stock;
    }
    if (stock <= 3) {
      lowStockProducts.push({ product: p, stock, category: cat });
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

  const lowStockCount = lowStockProducts.length;

  const filteredProducts = products.filter((p) => {
    const cat = getCategory(p);
    if (filterLowStockOnly) {
      if (getInventoryRecord(p).stock > 3) return false;
    } else if (filterExpiringOnly) {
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
      ? t.today
      : salesPeriod === 'Month'
      ? t.thisMonth
      : t.allTime;

  const scopeLabel = filterLowStockOnly
    ? lang === 'ti'
      ? 'ትሑት ክምችት (<= 3)'
      : 'Low Stock (<= 3)'
    : filterExpiringOnly
    ? t.expiryAlerts
    : searchTerm.trim()
    ? t.searchScope
    : getCategoryLabel(filterCategory);

  const handleExportSalesCSV = () => {
    const escapeCSV = (val) => {
      const str = String(val ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const headers = isAdmin
      ? [
          'Date',
          'Order ID',
          'Item Name',
          'Qty',
          'Cash Total ($)',
          'Unit Cost ($)',
          'Net Profit ($)',
        ]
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
      ? [
          'TOTAL',
          '',
          `${matchingOrders.length} sale(s)`,
          totalQty,
          totalCash.toFixed(2),
          '',
          totalProfit.toFixed(2),
        ]
      : [
          'TOTAL',
          '',
          `${matchingOrders.length} sale(s)`,
          totalQty,
          totalCash.toFixed(2),
        ];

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

  const cartQtyByPid = cart.reduce((acc, item) => {
    acc[item.pid] = item.quantity;
    return acc;
  }, {});
  const cartItemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const parsedDiscountInput = parseFloat(discountValue);
  const cartDiscountAmount =
    !Number.isNaN(parsedDiscountInput) && parsedDiscountInput > 0
      ? discountType === 'percent'
        ? Math.min(
            cartSubtotal,
            (cartSubtotal * Math.min(parsedDiscountInput, 100)) / 100
          )
        : Math.min(cartSubtotal, parsedDiscountInput)
      : 0;
  const cartTotal = Math.max(0, cartSubtotal - cartDiscountAmount);
  const hasCashInput = cashReceived.trim() !== '';
  const parsedCashReceived = hasCashInput ? parseFloat(cashReceived) : NaN;
  const isCashEnough =
    !hasCashInput ||
    (!Number.isNaN(parsedCashReceived) && parsedCashReceived >= cartTotal);
  const changeDue =
    hasCashInput && !Number.isNaN(parsedCashReceived)
      ? parsedCashReceived - cartTotal
      : null;

  const renderLanguageToggle = () => (
    <div className="lang-toggle" role="group" aria-label="Language toggle">
      <button
        type="button"
        className={`lang-toggle-btn ${lang === 'en' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('en')}
      >
        EN
      </button>
      <button
        type="button"
        className={`lang-toggle-btn ${lang === 'ti' ? 'active' : ''}`}
        onClick={() => handleLanguageChange('ti')}
      >
        ትግርኛ
      </button>
    </div>
  );

  const renderReceiptBody = (sale) => (
    <div className="receipt-sheet">
      <div className="receipt-header">
        <div className="receipt-brand">{t.shopNameUpper}</div>
        <div className="receipt-sub">{t.brandPill}</div>
        <div className="receipt-sub">{t.receiptTitle}</div>
      </div>

      <div className="receipt-meta">
        <div>
          {t.receiptNo}: {sale.receiptNumber}
        </div>
        <div>
          {t.dateLabel}: {sale.timestamp.toLocaleDateString()}{' '}
          {sale.timestamp.toLocaleTimeString()}
        </div>
        <div>
          {t.cashierLabel}: {sale.cashier || t.staff}
        </div>
        <div>{t.paymentCash}</div>
      </div>

      <table className="receipt-table">
        <thead>
          <tr>
            <th className="receipt-th-left">{t.colItem}</th>
            <th className="receipt-th-center">{t.colQty}</th>
            <th className="receipt-th-right">{t.colTotal}</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, idx) => (
            <tr key={`${item.pid}-${idx}`}>
              <td className="receipt-item-cell">
                <div>{item.name}</div>
                <div className="receipt-unit-price">
                  @ ${Number(item.price || 0).toFixed(2)}
                </div>
              </td>
              <td className="receipt-qty-cell">{item.quantity}</td>
              <td className="receipt-total-cell">
                ${Number(item.lineTotal || 0).toFixed(2)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="receipt-totals">
        {Number(sale.discountAmount || 0) > 0 && (
          <>
            <div className="receipt-line-row">
              <span>{t.subtotal}</span>
              <span>${Number(sale.subtotal || sale.total || 0).toFixed(2)}</span>
            </div>
            <div className="receipt-line-row">
              <span>
                {t.discountLabel}
                {sale.discountType === 'percent' && sale.discountInput
                  ? ` (${sale.discountInput}%)`
                  : ''}
              </span>
              <span>-${Number(sale.discountAmount || 0).toFixed(2)}</span>
            </div>
          </>
        )}
        <div className="receipt-total-row">
          <span>{t.totalUpper}</span>
          <span>${Number(sale.total || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-line-row">
          <span>{t.cashPaid}</span>
          <span>${Number(sale.cashReceived || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-change-row">
          <span>{t.changeDue}</span>
          <span>${Number(sale.changeDue || 0).toFixed(2)}</span>
        </div>
      </div>

      <div className="receipt-footer">
        <div className="receipt-thanks">{t.receiptThanks}</div>
        <div>{t.receiptElectronicsNote}</div>
        <div>{t.receiptCosmeticsNote}</div>
      </div>
    </div>
  );

  if (!token) {
    return (
      <div className="login-page">
        <style>{APP_STYLES}</style>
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

          <rect width="1440" height="900" fill="url(#fullSplitBg)" />
          <rect width="1440" height="900" fill="url(#cyanGlow)" />
          <rect width="1440" height="900" fill="url(#pinkGlow)" />

          <circle
            cx="240"
            cy="450"
            r="290"
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.14"
            strokeWidth="2"
          />
          <circle
            cx="1200"
            cy="450"
            r="290"
            fill="none"
            stroke="#f472b6"
            strokeOpacity="0.14"
            strokeWidth="2"
          />

          <g transform="translate(55, 160)">
            <text
              x="20"
              y="26"
              fill="#7dd3fc"
              fontSize="22"
              fontWeight="700"
              letterSpacing={lang === 'ti' ? '1' : '4'}
              opacity="0.85"
            >
              {t.electronicsUpper}
            </text>

            <rect
              x="20"
              y="130"
              width="310"
              height="205"
              rx="18"
              fill="#0f172a"
              stroke="#7dd3fc"
              strokeWidth="5"
            />
            <rect
              x="38"
              y="148"
              width="274"
              height="169"
              rx="8"
              fill="url(#laptopScreen)"
              opacity="0.92"
            />
            <circle cx="105" cy="215" r="26" fill="#ffffff" opacity="0.22" />
            <rect
              x="85"
              y="255"
              width="180"
              height="14"
              rx="7"
              fill="#ffffff"
              opacity="0.55"
            />
            <rect
              x="115"
              y="279"
              width="120"
              height="10"
              rx="5"
              fill="#ffffff"
              opacity="0.35"
            />
            <path d="M-4 345 H354 L334 368 H16 Z" fill="#cbd5e1" />

            <g transform="translate(215, 20)">
              <path
                d="M40 92 C40 16 184 16 184 92"
                fill="none"
                stroke="#bae6fd"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <rect
                x="22"
                y="76"
                width="32"
                height="62"
                rx="14"
                fill="#38bdf8"
                stroke="#e0f2fe"
                strokeWidth="3"
              />
              <rect
                x="170"
                y="76"
                width="32"
                height="62"
                rx="14"
                fill="#38bdf8"
                stroke="#e0f2fe"
                strokeWidth="3"
              />
            </g>

            <g transform="translate(285, 290)">
              <rect
                x="0"
                y="0"
                width="122"
                height="225"
                rx="22"
                fill="#0f172a"
                stroke="#93c5fd"
                strokeWidth="5"
              />
              <rect
                x="12"
                y="22"
                width="98"
                height="172"
                rx="10"
                fill="#0284c7"
                opacity="0.9"
              />
              <rect
                x="26"
                y="46"
                width="70"
                height="14"
                rx="7"
                fill="#e0f2fe"
                opacity="0.7"
              />
              <rect
                x="26"
                y="72"
                width="48"
                height="12"
                rx="6"
                fill="#bae6fd"
                opacity="0.5"
              />
              <circle cx="61" cy="208" r="6" fill="#e2e8f0" />
            </g>

            <g transform="translate(65, 420)">
              <rect
                x="34"
                y="0"
                width="44"
                height="156"
                rx="14"
                fill="#334155"
              />
              <rect
                x="12"
                y="34"
                width="88"
                height="88"
                rx="22"
                fill="#0f172a"
                stroke="#38bdf8"
                strokeWidth="4"
              />
              <circle
                cx="56"
                cy="78"
                r="26"
                fill="none"
                stroke="#38bdf8"
                strokeWidth="4"
                opacity="0.85"
              />
              <path
                d="M56 78 V62 M56 78 L68 84"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>
          </g>

          <g transform="translate(955, 150)">
            <text
              x="210"
              y="36"
              fill="#fbcfe8"
              fontSize="22"
              fontWeight="700"
              letterSpacing={lang === 'ti' ? '1' : '4'}
              opacity="0.88"
            >
              {t.cosmeticsUpper}
            </text>

            <g transform="translate(20, 120)">
              <rect
                x="64"
                y="0"
                width="82"
                height="36"
                rx="10"
                fill="#fde68a"
              />
              <rect x="78" y="34" width="54" height="34" rx="4" fill="#f59e0b" />
              <rect
                x="14"
                y="66"
                width="182"
                height="205"
                rx="34"
                fill="url(#perfumeBody)"
                stroke="#fce7f3"
                strokeWidth="5"
              />
              <rect
                x="50"
                y="118"
                width="110"
                height="78"
                rx="12"
                fill="#ffffff"
                opacity="0.88"
              />
              <line
                x1="72"
                y1="146"
                x2="138"
                y2="146"
                stroke="#be185d"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <line
                x1="84"
                y1="166"
                x2="126"
                y2="166"
                stroke="#f472b6"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </g>

            <g transform="translate(240, 210)">
              <path
                d="M24 92 L24 26 C24 8 76 0 76 34 L76 92 Z"
                fill="#e11d48"
              />
              <rect x="16" y="92" width="68" height="48" rx="4" fill="#f59e0b" />
              <rect
                x="8"
                y="138"
                width="84"
                height="145"
                rx="10"
                fill="#0f172a"
                stroke="#f9a8d4"
                strokeWidth="4"
              />
            </g>

            <g transform="translate(135, 395)">
              <rect
                x="46"
                y="0"
                width="28"
                height="44"
                rx="12"
                fill="#1e293b"
              />
              <rect x="34" y="38" width="52" height="32" rx="6" fill="#f8fafc" />
              <rect
                x="8"
                y="68"
                width="104"
                height="155"
                rx="24"
                fill="url(#serumBody)"
                stroke="#f3e8ff"
                strokeWidth="4"
              />
              <rect
                x="26"
                y="112"
                width="68"
                height="60"
                rx="8"
                fill="#ffffff"
                opacity="0.82"
              />
            </g>

            <g transform="translate(295, 470)">
              <circle
                cx="62"
                cy="62"
                r="58"
                fill="#1e293b"
                stroke="#f9a8d4"
                strokeWidth="4"
              />
              <circle cx="62" cy="62" r="42" fill="#fb7185" opacity="0.9" />
            </g>

            <circle cx="245" cy="115" r="8" fill="#fde68a" opacity="0.85" />
            <circle cx="385" cy="175" r="6" fill="#fbcfe8" opacity="0.8" />
            <circle cx="30" cy="440" r="7" fill="#f9a8d4" opacity="0.75" />
          </g>
        </svg>

        <div className="login-bg-overlay" />

        <form className="login-card" onSubmit={handleLogin}>
          <div className="login-top-row">
            <span className="login-brand-pill">{t.brandPill}</span>
            {renderLanguageToggle()}
          </div>
          <h1 className="login-title">{t.shopName}</h1>
          <p className="login-subtitle">{t.loginSubtitle}</p>

          <div className="filter-group">
            <button
              type="button"
              className={`btn-filter ${
                ADMIN_USERS.includes(normalizeName(username)) ||
                (adminOverride?.username &&
                  normalizeName(username) ===
                    normalizeName(adminOverride.username))
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                setUsername(adminOverride?.username || 'Fridom');
                setPassword(adminOverride?.password || 'password123');
                setAuthError('');
              }}
            >
              {t.admin}
            </button>
            <button
              type="button"
              className={`btn-filter ${
                !ADMIN_USERS.includes(normalizeName(username)) &&
                !(
                  adminOverride?.username &&
                  normalizeName(username) ===
                    normalizeName(adminOverride.username)
                )
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                setUsername('employee');
                setPassword('emp123');
                setAuthError('');
              }}
            >
              {t.employee}
            </button>
          </div>

          {authError && <div className="error-banner">{authError}</div>}

          <label className="field-label" htmlFor="username">
            {t.username}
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
            {t.password}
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
            {isLoggingIn ? t.signingIn : t.signIn}
          </button>

          <div className="login-footer-note">
            <span>{t.offlineReady}</span>
            <span>{t.localMysqlSync}</span>
          </div>
          <div className="login-copyright">
            &copy; 2026 Fridom Araya. {t.allRightsReserved}
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="shop-page">
      <style>{APP_STYLES}</style>
      <div className="shop-container">
        {toast && (
          <div className={`toast ${toast.isError ? 'toast-error' : ''}`}>
            {toast.message}
          </div>
        )}

        <header className="shop-header">
          <div>
            <h1 className="shop-title">{t.shopName}</h1>
            <p className="shop-subtitle">
              {t.signedInAs}: <strong>{signedInUser}</strong> (
              {isAdmin ? t.admin : t.employeeSellOnly})
              {lastSyncedAt
                ? ` · ${t.synced} ${lastSyncedAt.toLocaleTimeString()}`
                : ''}
            </p>
          </div>

          <div className="header-actions">
            {renderLanguageToggle()}
            {isAdmin && (
              <>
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
                  {adminEditMode ? t.doneEditing : t.adminEdit}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={openAdminCredsModal}
                >
                  {lang === 'ti' ? 'መእተዊ ቀይር' : 'Change Login'}
                </button>
              </>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => loadShopData(false)}
              disabled={isLoading}
            >
              {isLoading ? t.syncing : t.refreshDb}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-ghost"
              onClick={handleSignOut}
            >
              {t.signOut}
            </button>
          </div>
        </header>

        <section className="closing-bar">
          <div className="closing-periods">
            <strong className="closing-title">{t.closingReport}</strong>
            {[
              { key: 'Today', label: t.today },
              { key: 'Month', label: t.thisMonth },
              { key: 'All', label: t.allTime },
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

          <div className="closing-metrics">
            <span className="pill-cash">
              {t.todaysCashDrawer}: ${todayCashTotal.toFixed(2)} (
              {todayUnitsSold} {t.soldShort})
            </span>
            {isAdmin && (
              <span className="pill-profit">
                {t.todaysNetProfit}: ${todayProfitTotal.toFixed(2)}
              </span>
            )}
            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={() => setShowSalesLog((prev) => !prev)}
            >
              {showSalesLog
                ? t.hideSalesLog
                : `${t.salesLog} (${todaySalesFeed.length})`}
            </button>

            <button
              type="button"
              className="btn btn-sm btn-secondary"
              onClick={handleExportSalesCSV}
            >
              {t.exportCsv} ({periodLabel})
            </button>
          </div>
        </section>

        {showSalesLog && (
          <section className="sales-log-panel">
            <div className="sales-log-header">
              <strong className="sales-log-title">
                {t.todaysSalesLogTitle}
              </strong>
              <div className="sales-log-actions">
                <span className="shop-subtitle">
                  {todayUnitsSold} {t.units} · ${todayCashTotal.toFixed(2)}{' '}
                  {t.cash}
                </span>
                {isAdmin && localSalesLog.length > 0 && (
                  <button
                    type="button"
                    className="btn btn-sm btn-danger-outline"
                    onClick={handleClearLocalSalesLog}
                  >
                    {t.clearLocalLog}
                  </button>
                )}
              </div>
            </div>

            {todaySalesFeed.length === 0 ? (
              <div className="shop-subtitle">{t.noSalesToday}</div>
            ) : (
              <div className="sales-log-list">
                {todaySalesFeed.map((entry) => (
                  <div key={entry.key} className="sales-log-row">
                    <div>
                      <strong className="sales-log-time">
                        {formatSaleTime(entry.time)}
                      </strong>
                      <strong>
                        {entry.quantity}x {entry.productName}
                      </strong>
                      <span className="shop-subtitle sales-log-cashier">
                        ({entry.cashier})
                      </span>
                    </div>
                    <div className="sales-log-right">
                      <strong
                        className={
                          entry.price < 0 ? 'amount-negative' : 'amount-positive'
                        }
                      >
                        {entry.price < 0 ? '-' : ''}$
                        {Math.abs(entry.price).toFixed(2)}
                      </strong>
                      {isAdmin && entry.quantity > 0 && (
                        <button
                          type="button"
                          className="btn btn-sm btn-danger-outline"
                          disabled={voidingSaleKey === entry.key}
                          onClick={() => handleVoidSale(entry)}
                        >
                          {voidingSaleKey === entry.key
                            ? lang === 'ti'
                              ? 'ይስረዝ...'
                              : 'Voiding...'
                            : lang === 'ti'
                            ? 'መሸጣ ስርዝ'
                            : 'Void / Return'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="summary-grid">
          <div className="summary-card">
            <span className="summary-label">
              {t.itemsLabel} ({scopeLabel})
            </span>
            <strong className="summary-value">{filteredProducts.length}</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">
              {t.inStock} ({scopeLabel})
            </span>
            <strong className="summary-value">{activeInStock}</strong>
            <span className="shop-subtitle">
              {t.all}: {allInStock} · {t.elecShort}: {electronicsInStock} ·{' '}
              {t.cosmShort}: {cosmeticsInStock}
            </span>
          </div>
          <div className="summary-card">
            <span className="summary-label">
              {t.unitsSold} ({periodLabel} · {scopeLabel})
            </span>
            <strong className="summary-value">{activeSold}</strong>
          </div>
          <div className="summary-card">
            <span className="summary-label">
              {t.cashSales} ({periodLabel} · {scopeLabel})
            </span>
            <strong className="summary-value summary-cash">
              ${activeCash.toFixed(2)}
            </strong>
          </div>
          {isAdmin && (
            <div className="summary-card">
              <span className="summary-label">
                {t.netProfit} ({periodLabel} · {scopeLabel})
              </span>
              <strong
                className={`summary-value ${
                  activeProfit >= 0 ? 'profit-positive' : 'profit-negative'
                }`}
              >
                ${activeProfit.toFixed(2)}
              </strong>
              <span className="shop-subtitle">{t.adminOnlyAfterCost}</span>
            </div>
          )}
          {visibleLastAddedItem && (
            <div className="summary-card">
              <span className="summary-label">
                {t.lastAdded} ({getCategoryLabel(visibleLastAddedItem.category)})
              </span>
              <strong className="summary-value">{lastAddedStock}</strong>
              <span className="shop-subtitle">{visibleLastAddedItem.name}</span>
            </div>
          )}
        </section>

        {isAdmin && (
          <form className="add-form add-form-wrap" onSubmit={handleAddItem}>
            <input
              className="input input-name"
              type="text"
              placeholder={t.itemNamePlaceholder}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
            />
            <select
              className="input"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
            >
              <option value="Electronics">{t.electronics}</option>
              <option value="Cosmetics">{t.cosmetics}</option>
            </select>
            <input
              className="input input-small"
              type="number"
              step="0.01"
              min="0"
              placeholder={t.sellPricePlaceholder}
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
              required
            />
            <input
              className="input input-small"
              type="number"
              step="0.01"
              min="0"
              placeholder={t.costPricePlaceholder}
              title={t.adminOnlyAfterCost}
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
            <button type="submit" className="btn btn-primary">
              {t.addItemBtn}
            </button>
          </form>
        )}

        <div className="toolbar">
          <div className="filter-group">
            {[
              { key: 'All', label: t.all, stock: allInStock },
              {
                key: 'Electronics',
                label: t.electronics,
                stock: electronicsInStock,
              },
              { key: 'Cosmetics', label: t.cosmetics, stock: cosmeticsInStock },
            ].map(({ key, label, stock }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setFilterCategory(key);
                  setFilterExpiringOnly(false);
                  setFilterLowStockOnly(false);
                }}
                className={`btn-filter ${
                  !filterExpiringOnly &&
                  !filterLowStockOnly &&
                  filterCategory === key
                    ? 'active'
                    : ''
                }`}
              >
                {label} ({stock})
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setFilterLowStockOnly((prev) => !prev);
                setFilterExpiringOnly(false);
              }}
              className={`btn-filter ${
                filterLowStockOnly
                  ? 'active'
                  : lowStockCount > 0
                  ? 'btn-filter-low'
                  : ''
              }`}
            >
              {lang === 'ti' ? 'ትሑት ክምችት (<= 3)' : 'Low Stock (<= 3)'} (
              {lowStockCount})
            </button>

            {lowStockCount > 0 && (
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setShowLowStockModal(true)}
              >
                {lang === 'ti' ? 'ዝርዝር ዕድጊ ሕተም' : 'Shopping List / Print'}
              </button>
            )}

            {expiringAlertCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setFilterExpiringOnly((prev) => !prev);
                  setFilterLowStockOnly(false);
                }}
                className={`btn-filter ${
                  filterExpiringOnly ? 'active' : 'btn-filter-expiry'
                }`}
              >
                {t.expiryAlerts} ({expiringAlertCount})
              </button>
            )}
          </div>

          <div className="toolbar-right">
            <input
              className="input input-search"
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {(cart.length > 0 || lastCompletedSale) && (
          <section className="cart-panel">
            {cart.length > 0 ? (
              <>
                <div className="cart-header">
                  <div>
                    <h2 className="cart-title">
                      {t.cashCart} ({cartItemCount}{' '}
                      {cartItemCount === 1
                        ? t.cartItemSingular
                        : t.cartItemPlural}
                      )
                    </h2>
                    <span className="shop-subtitle">{t.cashCartSubtitle}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={handleClearCart}
                    disabled={isCheckingOut}
                  >
                    {t.clearCart}
                  </button>
                </div>

                <div className="cart-items">
                  {cart.map((item) => (
                    <div key={item.pid} className="cart-item-row">
                      <div className="cart-item-info">
                        <strong>{item.name}</strong>{' '}
                        <span className="shop-subtitle">
                          (${item.price.toFixed(2)} {t.each})
                        </span>
                      </div>

                      <div className="cart-item-controls">
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleUpdateCartQty(item.pid, -1)}
                          disabled={isCheckingOut}
                        >
                          -
                        </button>
                        <strong className="cart-qty">{item.quantity}</strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => handleUpdateCartQty(item.pid, 1)}
                          disabled={isCheckingOut}
                        >
                          +
                        </button>
                        <strong className="cart-line-total">
                          ${(item.price * item.quantity).toFixed(2)}
                        </strong>
                        <button
                          type="button"
                          className="btn btn-sm btn-danger-outline"
                          onClick={() => handleRemoveFromCart(item.pid)}
                          disabled={isCheckingOut}
                        >
                          {t.remove}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cart-checkout-bar">
                  <div className="cart-inputs">
                    <div>
                      <div className="cart-field-label">
                        {cartDiscountAmount > 0 ? t.subtotal : t.cartTotal}
                      </div>
                      <strong className="cart-total-value">
                        ${cartDiscountAmount > 0 ? cartSubtotal.toFixed(2) : cartTotal.toFixed(2)}
                      </strong>
                    </div>

                    <div>
                      <label
                        htmlFor="cart-discount-input"
                        className="cart-field-label"
                      >
                        {t.discountLabel}
                      </label>
                      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                        <select
                          className="input input-inline"
                          value={discountType}
                          onChange={(e) => setDiscountType(e.target.value)}
                          disabled={isCheckingOut}
                          aria-label={t.discountLabel}
                        >
                          <option value="percent">{t.discountPercent}</option>
                          <option value="dollar">{t.discountDollar}</option>
                        </select>
                        <input
                          id="cart-discount-input"
                          className="input input-small"
                          type="number"
                          step="0.01"
                          min="0"
                          max={discountType === 'percent' ? 100 : undefined}
                          placeholder="0"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(e.target.value)}
                          disabled={isCheckingOut}
                        />
                      </div>
                    </div>

                    {cartDiscountAmount > 0 && (
                      <div>
                        <div className="cart-field-label">{t.cartTotal}</div>
                        <strong className="cart-total-value">
                          ${cartTotal.toFixed(2)}
                        </strong>
                      </div>
                    )}

                    <div>
                      <label
                        htmlFor="cash-received-input"
                        className="cart-field-label"
                      >
                        {t.cashReceivedLabel}
                      </label>
                      <input
                        id="cash-received-input"
                        className="input input-cash"
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder={cartTotal.toFixed(2)}
                        value={cashReceived}
                        onChange={(e) => setCashReceived(e.target.value)}
                        disabled={isCheckingOut}
                      />
                    </div>

                    <div className="quick-bills">
                      <button
                        type="button"
                        className="btn btn-sm btn-secondary"
                        onClick={() => setCashReceived(cartTotal.toFixed(2))}
                        disabled={isCheckingOut}
                      >
                        {t.exact}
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

                  <div className="cart-summary-actions">
                    {changeDue !== null && (
                      <div className="change-box">
                        <div className="change-label">
                          {changeDue < 0 ? t.shortBy : t.changeDue}
                        </div>
                        <strong
                          className={`change-value ${
                            changeDue < 0 ? 'change-short' : 'change-due'
                          }`}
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
                        ? t.processingSale
                        : `${t.completeCashSale} ($${cartTotal.toFixed(2)})`}
                    </button>
                  </div>
                </div>
              </>
            ) : (
              lastCompletedSale && (
                <div className="last-sale-bar">
                  <div>
                    <strong className="last-sale-title">
                      {t.lastCashSale} ({lastCompletedSale.receiptNumber}) —{' '}
                      {t.total}: ${lastCompletedSale.total.toFixed(2)} ·{' '}
                      {t.cashPaid}: ${lastCompletedSale.cashReceived.toFixed(2)}{' '}
                      · {t.changeDue}: ${lastCompletedSale.changeDue.toFixed(2)}
                    </strong>
                    <div className="shop-subtitle">
                      {lastCompletedSale.items
                        .map((i) => `${i.quantity}x ${i.name}`)
                        .join(', ')}{' '}
                      · {lastCompletedSale.timestamp.toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="last-sale-actions">
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => setShowReceiptModal(true)}
                    >
                      {t.previewReceipt}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={handlePrintReceipt}
                    >
                      {t.printReceipt}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() => {
                        setLastCompletedSale(null);
                        setShowReceiptModal(false);
                      }}
                    >
                      {t.dismiss}
                    </button>
                  </div>
                </div>
              )
            )}
          </section>
        )}

        <div className="table-wrapper">
          <table className="inventory-table">
            <thead>
              <tr>
                <th>{t.colItemName}</th>
                <th>{t.colCategory}</th>
                <th>{t.colPrice}</th>
                {isAdmin && <th>{t.colCostAdmin}</th>}
                <th>{t.colInStock}</th>
                <th>{t.colSold}</th>
                <th>{t.colRestocked}</th>
                <th>{t.colCashTotal}</th>
                <th className="actions-col">{t.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 9 : 8} className="empty-row">
                    {filterLowStockOnly
                      ? lang === 'ti'
                        ? 'ትሑት ክምችት (<= 3) ዘለዎ ኣቕሓ የለን።'
                        : 'No items are low on stock (<= 3).'
                      : filterExpiringOnly
                      ? t.emptyExpiring
                      : isAdmin
                      ? t.emptyAdmin
                      : t.emptyEmployee}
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
                  const unitMargin = hasCost ? sellPriceNum - costPriceNum : null;
                  const canAdminEdit = isAdmin && adminEditMode;
                  const isEditing = canAdminEdit && editingId === pid;
                  const isConfirmingDelete =
                    canAdminEdit && confirmDeleteId === pid;

                  const rowClass =
                    expiry.status === 'expired'
                      ? 'row-expired'
                      : expiry.status === 'urgent'
                      ? 'row-urgent'
                      : expiry.status === 'warning'
                      ? 'row-warning'
                      : '';

                  return (
                    <tr key={pid} className={rowClass}>
                      <td>
                        {isEditing ? (
                          <div className="edit-stack">
                            <input
                              className="input input-inline"
                              type="text"
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                            />
                            {editCategory === 'Cosmetics' && (
                              <div className="edit-subrow">
                                <input
                                  className="input input-inline input-edit-date"
                                  type="date"
                                  title={t.expiryAlerts}
                                  value={editExpiryDate}
                                  onChange={(e) =>
                                    setEditExpiryDate(e.target.value)
                                  }
                                />
                                <input
                                  className="input input-inline input-edit-batch"
                                  type="text"
                                  placeholder={t.batchPlaceholder}
                                  value={editBatchCode}
                                  onChange={(e) =>
                                    setEditBatchCode(e.target.value)
                                  }
                                />
                              </div>
                            )}
                          </div>
                        ) : (
                          <div>
                            <span className="item-name">{product.name}</span>
                            {(expiry.status !== 'none' || meta.batchCode) && (
                              <div className="meta-tags">
                                {expiry.status !== 'none' && (
                                  <span
                                    className={`expiry-pill expiry-pill--${expiry.status}`}
                                  >
                                    {expiry.label}
                                  </span>
                                )}
                                {meta.batchCode && (
                                  <span className="batch-pill">
                                    {t.batchLabel}: {meta.batchCode}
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
                            <option value="Electronics">{t.electronics}</option>
                            <option value="Cosmetics">{t.cosmetics}</option>
                          </select>
                        ) : (
                          <span
                            className={`badge ${
                              cat === 'Cosmetics'
                                ? 'badge-cosmetics'
                                : 'badge-electronics'
                            }`}
                          >
                            {getCategoryLabel(cat)}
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
                              placeholder={t.costPricePlaceholder}
                              value={editCostPrice}
                              onChange={(e) => setEditCostPrice(e.target.value)}
                            />
                          ) : hasCost ? (
                            <div>
                              <div>${costPriceNum.toFixed(2)}</div>
                              <div
                                className={`margin-sub ${
                                  unitMargin >= 0
                                    ? 'profit-positive'
                                    : 'profit-negative'
                                }`}
                              >
                                {unitMargin >= 0 ? '+' : '-'}$
                                {Math.abs(unitMargin).toFixed(2)}
                                {t.perEach}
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
                        <div className="row-actions row-actions-centered">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => handleSaveEdit(product)}
                              >
                                {t.save}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={cancelEditing}
                              >
                                {t.cancel}
                              </button>
                            </>
                          ) : isConfirmingDelete ? (
                            <>
                              <button
                                type="button"
                                className="btn btn-sm btn-danger"
                                onClick={() => handleDeleteProduct(product)}
                              >
                                {t.confirm}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-secondary"
                                onClick={() => setConfirmDeleteId(null)}
                              >
                                {t.cancel}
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
                                  ? `${t.addCart} (${cartQtyByPid[pid]})`
                                  : t.addCart}
                              </button>
                              <button
                                type="button"
                                className="btn btn-sm btn-success"
                                onClick={() => handleCashSale(product, 1)}
                                disabled={stock <= 0}
                              >
                                {t.sellOne}
                              </button>
                              {isAdmin && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-info"
                                    onClick={() => openStockModal(product, 'restock')}
                                  >
                                    {t.restockOne}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger-outline"
                                    onClick={() => openStockModal(product, 'writeoff')}
                                    disabled={stock <= 0}
                                    title="Mark damaged or expired (reduces stock without recording a cash sale)"
                                  >
                                    {lang === 'ti' ? 'ዝተበላሸወ / ዝሓለፈ' : 'Damaged / Exp'}
                                  </button>
                                </>
                              )}
                              {canAdminEdit && (
                                <>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => startEditing(product)}
                                  >
                                    {t.edit}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-danger-outline"
                                    onClick={() => {
                                      setConfirmDeleteId(pid);
                                      setEditingId(null);
                                    }}
                                  >
                                    {t.remove}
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
      </div>

      {stockModalProduct && isAdmin && (
        <div
          className="modal-backdrop"
          onClick={() => setStockModalProduct(null)}
        >
          <div
            className="modal-card modal-card--receipt"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">
                {stockModalMode === 'restock'
                  ? lang === 'ti'
                    ? 'ብዝሒ ምምላእ (Restock)'
                    : 'Quick Restock'
                  : lang === 'ti'
                  ? 'ዝተበላሸወ / ዝሓለፈ ኣውጽእ'
                  : 'Mark Damaged / Expired'}
              </h2>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setStockModalProduct(null)}
              >
                {t.close}
              </button>
            </div>

            <form
              onSubmit={handleSubmitStockModal}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              <div className="shop-subtitle">
                <strong>{stockModalProduct.name}</strong> · {t.inStock}:{' '}
                <strong>{getInventoryRecord(stockModalProduct).stock}</strong>
              </div>

              <label className="field-label" htmlFor="stock-modal-qty">
                {stockModalMode === 'restock'
                  ? lang === 'ti'
                    ? 'ዝውሰኽ ብዝሒ (ንኣብነት 20)'
                    : 'Quantity to Add (e.g., 20)'
                  : lang === 'ti'
                  ? 'ዝውገድ ብዝሒ'
                  : 'Quantity to Write Off'}
              </label>
              <input
                id="stock-modal-qty"
                className="input"
                type="number"
                min="1"
                max={
                  stockModalMode === 'writeoff'
                    ? getInventoryRecord(stockModalProduct).stock
                    : undefined
                }
                value={stockModalQty}
                onChange={(e) => setStockModalQty(e.target.value)}
                required
              />

              {stockModalMode === 'writeoff' && (
                <>
                  <label className="field-label" htmlFor="stock-modal-reason">
                    {lang === 'ti' ? 'ምኽንያት' : 'Reason'}
                  </label>
                  <select
                    id="stock-modal-reason"
                    className="input"
                    value={stockModalReason}
                    onChange={(e) => setStockModalReason(e.target.value)}
                  >
                    <option value="Damaged">
                      {lang === 'ti' ? 'ዝተበላሸወ (Damaged)' : 'Damaged'}
                    </option>
                    <option value="Expired">
                      {lang === 'ti' ? 'ዝሓለፈ (Expired)' : 'Expired'}
                    </option>
                    <option value="Lost">
                      {lang === 'ti' ? 'ዝጠፍአ (Lost)' : 'Lost / Missing'}
                    </option>
                  </select>
                  <div className="shop-subtitle">
                    {lang === 'ti'
                      ? 'እዚ ካብ መኽዘን ጥራይ ይንክይ፣ ከም መሸጣ ገንዘብ ኣይምዝገብን።'
                      : 'Reduces stock count accurately without counting as a cash sale.'}
                  </div>
                </>
              )}

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setStockModalProduct(null)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className={`btn btn-sm ${
                    stockModalMode === 'restock' ? 'btn-info' : 'btn-danger'
                  }`}
                  disabled={isUpdatingStock}
                >
                  {isUpdatingStock
                    ? t.syncing
                    : stockModalMode === 'restock'
                    ? `+ ${t.restockOne.replace(/^\+\s*/, '')}`
                    : lang === 'ti'
                    ? 'ኣውጽእ'
                    : 'Confirm Write-Off'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAdminCredsModal && isAdmin && (
        <div
          className="modal-backdrop"
          onClick={() => setShowAdminCredsModal(false)}
        >
          <div
            className="modal-card modal-card--receipt"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <h2 className="modal-title">
                {lang === 'ti'
                  ? 'ናይ ኣድሚን ሽምን መሕለፊ ቃልን ቀይር'
                  : 'Change Admin Login'}
              </h2>
              <button
                type="button"
                className="btn btn-sm btn-secondary"
                onClick={() => setShowAdminCredsModal(false)}
              >
                {t.close}
              </button>
            </div>

            <form
              onSubmit={handleSaveAdminCreds}
              style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
            >
              {credsError && <div className="error-banner">{credsError}</div>}

              <label className="field-label" htmlFor="admin-current-pass">
                {lang === 'ti' ? 'ናይ ሕጂ መሕለፊ ቃል' : 'Current Password'}
              </label>
              <input
                id="admin-current-pass"
                className="input"
                type="password"
                value={credsCurrentPassword}
                onChange={(e) => setCredsCurrentPassword(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="admin-new-user">
                {lang === 'ti' ? 'ሓድሽ ሽም ተጠቃሚ' : 'New Admin Username'}
              </label>
              <input
                id="admin-new-user"
                className="input"
                type="text"
                value={credsNewUsername}
                onChange={(e) => setCredsNewUsername(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="admin-new-pass">
                {lang === 'ti' ? 'ሓድሽ መሕለፊ ቃል' : 'New Password'}
              </label>
              <input
                id="admin-new-pass"
                className="input"
                type="password"
                value={credsNewPassword}
                onChange={(e) => setCredsNewPassword(e.target.value)}
                required
              />

              <label className="field-label" htmlFor="admin-confirm-pass">
                {lang === 'ti' ? 'ሓድሽ መሕለፊ ቃል ኣረጋግጽ' : 'Confirm New Password'}
              </label>
              <input
                id="admin-confirm-pass"
                className="input"
                type="password"
                value={credsConfirmPassword}
                onChange={(e) => setCredsConfirmPassword(e.target.value)}
                required
              />

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowAdminCredsModal(false)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className="btn btn-sm btn-primary"
                  disabled={isSavingCreds}
                >
                  {isSavingCreds ? t.syncing : t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {lastCompletedSale && (
        <div id="sabina-printable-receipt" className="sabina-print-only">
          {renderReceiptBody(lastCompletedSale)}
        </div>
      )}
    </div>
  );
}

function normalizeName(name) {
  return String(name || '')
    .trim()
    .toLowerCase();
}

function toConsistentProductId(name) {
  return normalizeName(name)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function getOrderKey(ord) {
  if (!ord) return '';
  if (ord.id != null) return String(ord.id);
  if (ord.orderId != null) return String(ord.orderId);
  if (ord.orderNumber != null) return String(ord.orderNumber);
  return '';
}

function checkIsAdmin(jwt, username, adminOverride = null) {
  const normUser = normalizeName(username);
  if (ADMIN_USERS.includes(normUser)) return true;
  if (
    adminOverride?.username &&
    normUser === normalizeName(adminOverride.username)
  ) {
    return true;
  }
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

function loadAdminOverride() {
  try {
    const raw = localStorage.getItem(ADMIN_OVERRIDE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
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