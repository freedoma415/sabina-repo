import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ChangePasswordModal from './ChangePasswordModal';

// =============================================================================
// CONFIGURATION & STORAGE CONSTANTS
// =============================================================================
// Points to API Gateway on port 8082 by default (override via REACT_APP_API_URL).
const API_BASE = (
  (typeof process !== 'undefined' && process.env && process.env.REACT_APP_API_URL) ||
  'http://localhost:8082'
).replace(/\/+$/, '');

// Browser localStorage keys used for offline metadata, receipts, held carts, and UI prefs.
const STORAGE_KEYS = {
  TOKEN: 'sabina_token',
  USER: 'sabina_user',
  ROLE: 'sabina_role',
  LANG: 'sabina_lang',
  META: 'sabina_item_meta_v1',
  SALES: 'sabina_sales_history_v1',
  WRITEOFFS: 'sabina_writeoffs_v1',
  HELD_CARTS: 'sabina_held_carts_v1',
  LOCAL_USER_HINTS: 'sabina_local_user_hints_v1',
};

// Supported camera barcode formats for browsers exposing window.BarcodeDetector.
const BARCODE_FORMATS = [
  'ean_13',
  'ean_8',
  'upc_a',
  'upc_e',
  'code_128',
  'code_39',
  'codabar',
  'itf',
  'qr_code',
];

// =============================================================================
// INLINE APPLICATION STYLES (Single-File Consolidation)
// =============================================================================
const APP_STYLES = `
  * {
    box-sizing: border-box;
  }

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
  .lang-toggle-btn.active {
    background: #0f172a;
    color: #ffffff;
  }

  /* Login Page */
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
      rgba(15, 23, 42, 0.14) 0%,
      rgba(15, 23, 42, 0.5) 100%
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
    border-radius: 16px;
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

  /* Buttons & Inputs */
  .field-label {
    font-size: 13px;
    font-weight: 600;
    color: #334155;
  }
  .input,
  .select {
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    padding: 9px 12px;
    font-size: 14px;
    background: #ffffff;
    color: #0f172a;
  }
  .input:focus,
  .select:focus {
    outline: 2px solid #93c5fd;
    border-color: #2563eb;
  }
  .input-full {
    width: 100%;
  }
  .input-inline {
    padding: 6px 9px;
    font-size: 13px;
  }
  .input-search {
    width: 240px;
    max-width: 100%;
    padding: 7px 12px;
    font-size: 13px;
  }
  .btn {
    border: none;
    border-radius: 8px;
    padding: 9px 14px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    white-space: nowrap;
    transition: opacity 0.15s ease, transform 0.1s ease;
  }
  .btn:hover:not(:disabled) {
    opacity: 0.92;
  }
  .btn:active:not(:disabled) {
    transform: translateY(1px);
  }
  .btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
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
  .btn-warning {
    background: #d97706;
    color: #ffffff;
  }
  .btn-danger {
    background: #dc2626;
    color: #ffffff;
  }
  .btn-scanner-tool {
    background: #1e293b;
    color: #f8fafc;
    border: 1px solid #334155;
  }
  .btn-sm {
    padding: 6px 10px;
    font-size: 12px;
  }
  .btn-full {
    width: 100%;
  }
  .btn-quick-plus {
    min-width: 30px;
    padding: 6px 8px;
    font-size: 13px;
    font-weight: 800;
  }

  /* Filter Pills */
  .filter-group {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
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

  /* Banners & Toasts */
  .error-banner {
    background: #fef2f2;
    color: #b91c1c;
    border: 1px solid #fecaca;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 12px;
  }
  .toast {
    background: #ecfdf5;
    color: #065f46;
    border: 1px solid #a7f3d0;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 12px;
  }
  .toast-with-action {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }

  /* Main Dashboard Shell */
  .shop-page {
    min-height: 100vh;
    background: #f1f5f9;
    padding: 20px 16px 40px;
  }
  .shop-container {
    max-width: 1280px;
    margin: 0 auto;
  }
  .shop-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    margin-bottom: 14px;
  }
  .shop-title {
    margin: 0;
    font-size: 26px;
    color: #0f172a;
  }
  .shop-subtitle {
    margin: 2px 0 0;
    font-size: 13px;
    color: #475569;
  }
  .header-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }

  /* Sticky Top Action Bar */
  .top-action-bar {
    position: sticky;
    top: 8px;
    z-index: 40;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
    padding: 8px 10px;
    border-radius: 12px;
    background: rgba(241, 245, 249, 0.92);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(203, 213, 225, 0.75);
    box-shadow: 0 4px 14px rgba(15, 23, 42, 0.06);
  }
  .btn-top-action {
    padding: 11px 18px;
    font-size: 14px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.08);
  }
  @keyframes sabinaCartPulse {
    0%, 100% { box-shadow: 0 0 0 0 rgba(5, 150, 105, 0.55); transform: scale(1); }
    50% { box-shadow: 0 0 0 8px rgba(5, 150, 105, 0); transform: scale(1.03); }
  }
  .btn-cart-pulse {
    animation: sabinaCartPulse 0.9s ease-in-out 4;
  }

  /* Session Warning Pill & Banner */
  .session-pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    border: 1px solid #f59e0b;
    background: #fef3c7;
    color: #92400e;
    cursor: pointer;
  }
  .session-pill--expired {
    border-color: #dc2626;
    background: #fee2e2;
    color: #b91c1c;
  }
  .session-banner {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    background: #fef3c7;
    color: #92400e;
    border: 1px solid #fcd34d;
  }
  .session-banner--expired {
    background: #fef2f2;
    color: #b91c1c;
    border-color: #fecaca;
  }

  /* Held Carts Strip */
  .held-carts-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #fffbeb;
    border: 1px solid #fde68a;
    font-size: 13px;
  }
  .held-cart-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #ffffff;
    border: 1px solid #fcd34d;
    border-radius: 999px;
    padding: 4px 6px 4px 10px;
    font-size: 12px;
    font-weight: 600;
    color: #78350f;
  }

  /* KPI Summary Cards */
  .summary-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(195px, 1fr));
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
    gap: 6px;
    box-shadow: 0 2px 6px rgba(15, 23, 42, 0.03);
    text-align: left;
  }
  .summary-card-btn {
    cursor: pointer;
    border-color: #cbd5e1;
    font-family: inherit;
    transition: transform 0.12s ease, box-shadow 0.12s ease, border-color 0.12s ease;
  }
  .summary-card-btn:hover {
    transform: translateY(-1px);
    border-color: #2563eb;
    box-shadow: 0 6px 16px rgba(37, 99, 235, 0.12);
  }
  .summary-card-btn:focus-visible {
    outline: 3px solid #93c5fd;
    outline-offset: 2px;
  }
  .summary-card-btn--profit {
    background: linear-gradient(135deg, #ffffff 0%, #eef2ff 100%);
    border-color: #c7d2fe;
  }
  .summary-label {
    font-size: 12px;
    font-weight: 700;
    color: #64748b;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }
  .summary-value {
    font-size: 22px;
    font-weight: 800;
    color: #0f172a;
  }
  .summary-hidden-pill {
    align-self: flex-start;
    background: #e0e7ff;
    color: #3730a3;
    border-radius: 999px;
    padding: 4px 10px;
    font-size: 13px;
    font-weight: 700;
  }
  .summary-sub {
    font-size: 12px;
    color: #64748b;
    font-weight: 400;
  }
  .stock-ok {
    color: #047857;
    font-weight: 700;
  }
  .stock-low {
    color: #b45309;
    font-weight: 700;
  }
  .stock-out {
    color: #dc2626;
    font-weight: 700;
  }

  /* Barcode Scanner Bar */
  .scanner-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 14px;
    padding: 10px 14px;
    border-radius: 12px;
    background: #0f172a;
    color: #f8fafc;
  }
  .scanner-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 700;
  }
  .scanner-dot {
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: #22c55e;
    box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.25);
    flex-shrink: 0;
  }
  .scanner-last {
    display: inline-block;
    padding: 2px 8px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 600;
  }
  .scanner-last--ok {
    background: rgba(34, 197, 94, 0.2);
    color: #86efac;
  }
  .scanner-last--error {
    background: rgba(239, 68, 68, 0.25);
    color: #fca5a5;
  }
  .scanner-controls,
  .scanner-form {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .input-scanner {
    width: 210px;
    max-width: 100%;
    padding: 6px 10px;
    font-size: 13px;
    background: #1e293b;
    color: #f8fafc;
    border-color: #475569;
  }
  .input-scanner::placeholder {
    color: #94a3b8;
  }
  .cart-scan-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-bottom: 16px;
    padding: 10px 12px;
    border-radius: 10px;
    background: #0f172a;
    color: #f8fafc;
  }

  /* Subpages & Section Cards */
  .subpage-card,
  .section-card {
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 2px 10px rgba(15, 23, 42, 0.04);
    margin-bottom: 16px;
  }
  .subpage-header {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
    margin-bottom: 18px;
    padding-bottom: 12px;
    border-bottom: 1px solid #e2e8f0;
  }
  .subpage-title {
    margin: 0 0 4px;
    font-size: 20px;
    color: #0f172a;
  }
  .subpage-subtitle {
    margin: 0;
    font-size: 13px;
    color: #64748b;
  }
  .section-title {
    margin: 0 0 12px;
    font-size: 17px;
    color: #0f172a;
  }
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
    gap: 14px;
  }
  .form-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .form-field--full {
    grid-column: 1 / -1;
  }
  .barcode-input-row {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .barcode-input-row .input {
    flex: 1 1 200px;
  }
  .subpage-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 18px;
    padding-top: 14px;
    border-top: 1px solid #e2e8f0;
  }

  /* Live Profit Preview & Edit Cards */
  .profit-preview {
    margin-top: 2px;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    background: #ecfdf5;
    color: #047857;
    border: 1px solid #a7f3d0;
  }
  .profit-preview--loss {
    background: #fef2f2;
    color: #b91c1c;
    border-color: #fecaca;
  }
  .profit-preview--neutral {
    background: #f8fafc;
    color: #64748b;
    border-color: #e2e8f0;
    font-weight: 600;
  }
  .edit-extra-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    gap: 14px;
    margin-top: 16px;
  }
  .stock-actions-card {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .danger-zone-card {
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  /* Workspace Tabs */
  .section-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 12px;
    border-bottom: 2px solid #e2e8f0;
    padding-bottom: 8px;
  }
  .section-tab-btn {
    border: 1px solid transparent;
    background: transparent;
    color: #475569;
    font-size: 14px;
    font-weight: 700;
    padding: 8px 14px;
    border-radius: 8px;
    cursor: pointer;
  }
  .section-tab-btn:hover {
    background: #e2e8f0;
    color: #0f172a;
  }
  .section-tab-btn.active {
    background: #0f172a;
    color: #ffffff;
  }

  /* Toolbar, Search & Sort */
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    margin-bottom: 12px;
  }
  .toolbar-right {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .search-box-wrap {
    position: relative;
    display: inline-flex;
    align-items: center;
    max-width: 100%;
  }
  .search-box-wrap .input-search {
    padding-right: 54px;
  }
  .search-clear-btn {
    position: absolute;
    right: 6px;
    border: none;
    background: #e2e8f0;
    color: #334155;
    font-size: 11px;
    font-weight: 700;
    border-radius: 6px;
    padding: 3px 7px;
    cursor: pointer;
  }
  .search-clear-btn:hover {
    background: #cbd5e1;
    color: #0f172a;
  }
  .sort-select {
    min-width: 160px;
    padding: 7px 10px;
    font-size: 13px;
  }

  /* Tables & Badges */
  .table-wrapper {
    width: 100%;
    overflow-x: auto;
    background: #ffffff;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    margin-bottom: 16px;
  }
  .inventory-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  .inventory-table th,
  .inventory-table td {
    padding: 11px 12px;
    border-bottom: 1px solid #e2e8f0;
    text-align: left;
    vertical-align: middle;
  }
  .inventory-table th {
    background: #f8fafc;
    font-size: 12px;
    font-weight: 700;
    color: #475569;
    text-transform: uppercase;
    letter-spacing: 0.03em;
    white-space: nowrap;
  }
  .inventory-table tbody tr:last-child td {
    border-bottom: none;
  }
  .row-expired {
    background: #fff5f5;
  }
  .item-name {
    font-weight: 700;
    color: #0f172a;
  }
  .meta-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 4px;
  }
  .cat-pill {
    display: inline-block;
    padding: 3px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 700;
    white-space: nowrap;
  }
  .cat-pill--electronics {
    background: #dbeafe;
    color: #1d4ed8;
  }
  .cat-pill--cosmetics {
    background: #fce7f3;
    color: #be185d;
  }
  .barcode-pill,
  .expiry-pill,
  .batch-pill,
  .void-badge {
    display: inline-block;
    padding: 2px 7px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 600;
  }
  .barcode-pill {
    background: #f1f5f9;
    color: #334155;
  }
  .batch-pill {
    background: #ede9fe;
    color: #6d28d9;
  }
  .expiry-pill--ok {
    background: #dcfce7;
    color: #166534;
  }
  .expiry-pill--soon {
    background: #fef3c7;
    color: #92400e;
  }
  .expiry-pill--expired {
    background: #fee2e2;
    color: #991b1b;
  }
  .void-badge {
    background: #fee2e2;
    color: #b91c1c;
    margin-left: 6px;
  }
  .action-group,
  .inline-group {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }

  /* Cart Page */
  .cart-page-grid {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(280px, 1fr);
    gap: 16px;
    align-items: start;
  }
  .cart-summary-card {
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 12px;
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .cart-summary-line {
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
  }
  .cart-summary-total {
    padding-top: 8px;
    border-top: 2px solid #cbd5e1;
    font-size: 18px;
    font-weight: 800;
  }
  .quick-cash-row {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 2px;
  }
  .cash-owes {
    padding: 7px 10px;
    border-radius: 8px;
    background: #fee2e2;
    color: #b91c1c;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .empty-state {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12px;
    padding: 36px 20px;
    text-align: center;
    background: #f8fafc;
    border: 1px dashed #cbd5e1;
    border-radius: 12px;
    color: #475569;
  }

  /* Modals */
  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 100;
    background: rgba(15, 23, 42, 0.55);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 16px;
  }
  .modal-card {
    width: 100%;
    max-width: 440px;
    max-height: 90vh;
    overflow-y: auto;
    background: #ffffff;
    border-radius: 14px;
    padding: 20px;
    box-shadow: 0 24px 50px rgba(2, 6, 23, 0.35);
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .modal-card--wide {
    max-width: 620px;
  }
  .modal-card--receipt {
    max-width: 390px;
  }
  .modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
  }
  .modal-title {
    margin: 0;
    font-size: 18px;
    color: #0f172a;
  }
  .modal-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
  }

  /* Receipt */
  .receipt-box {
    font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;
    font-size: 12px;
    line-height: 1.5;
    background: #ffffff;
    border: 1px dashed #cbd5e1;
    border-radius: 8px;
    padding: 14px;
    color: #0f172a;
  }
  .receipt-center {
    text-align: center;
  }
  .receipt-divider {
    border-top: 1px dashed #94a3b8;
    margin: 8px 0;
  }
  .receipt-line {
    display: flex;
    justify-content: space-between;
    gap: 8px;
  }
  .receipt-note {
    text-align: center;
    font-size: 11px;
    color: #475569;
  }

  /* Camera Scanner Preview */
  .camera-preview-box {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    background: #020617;
    border-radius: 10px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }
  .camera-video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  .camera-target-box {
    position: absolute;
    width: 72%;
    height: 40%;
    border: 2px solid #22c55e;
    border-radius: 10px;
    box-shadow: 0 0 0 9999px rgba(2, 6, 23, 0.35);
    pointer-events: none;
  }

  /* Footer & Shortcuts */
  .shortcut-hint {
    font-size: 11px;
    color: #64748b;
    margin-top: 8px;
    text-align: center;
  }
  .shop-footer {
    text-align: center;
    font-size: 12px;
    color: #64748b;
    margin-top: 10px;
  }
  .sabina-print-only {
    display: none;
  }

  /* Error Boundary Card */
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

  @media (max-width: 820px) {
    .cart-page-grid {
      grid-template-columns: 1fr;
    }
    .input-scanner {
      width: 100%;
      flex: 1 1 160px;
    }
    .input-search {
      width: 180px;
    }
  }

  @media print {
    body * {
      visibility: hidden;
    }
    body[data-print="receipt"] #sabina-printable-receipt,
    body[data-print="receipt"] #sabina-printable-receipt * {
      visibility: visible;
    }
    body[data-print="receipt"] #sabina-printable-receipt {
      display: block !important;
      position: fixed;
      inset: 0;
      width: 80mm;
      margin: 0 auto;
      background: #ffffff;
      padding: 10px;
    }
    body[data-print="lowstock"] #sabina-printable-lowstock,
    body[data-print="lowstock"] #sabina-printable-lowstock * {
      visibility: visible;
    }
    body[data-print="lowstock"] #sabina-printable-lowstock {
      display: block !important;
      position: fixed;
      inset: 0;
      width: 100%;
      background: #ffffff;
      padding: 24px;
      color: #0f172a;
    }
  }
`;

// =============================================================================
// BILINGUAL TEXT DICTIONARY (EN / ትግርኛ)
// =============================================================================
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
    changeLogin: 'Login Hints',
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
    quickAddTitle: 'Add +1 and stay on inventory list',
    restock: '+ Restock',
    writeOff: 'Damaged / Exp',
    edit: 'Edit',
    save: 'Save',
    saveChanges: 'Save Changes',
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
    scannerReady: 'Scanner',
    addToCartTop: 'Add to Cart',
    scanInputPlaceholder: 'Scan or type barcode...',
    scanBtn: 'Scan',
    cameraScan: 'Camera',
    soundOn: 'Beep On',
    soundOff: 'Muted',
    cameraModalTitle: 'Camera Barcode Scanner',
    cameraHint: 'Point your camera at a barcode to scan automatically.',
    cameraUnsupported:
      'Live camera barcode detection is not supported in this browser. Use Chrome/Edge, a USB/Bluetooth barcode scanner, or type the barcode manually.',
    backToShop: '← Back to Shop',
    addNewItemTitle: 'Add New Item',
    addNewItemSubtitle:
      'Enter all item details below, then click + Add Item to save and return to the dashboard.',
    editItemTitle: 'Edit Item',
    editItemSubtitle:
      'Update item details, adjust stock, log damaged/expired units, or delete this item.',
    stockActionsTitle: 'Stock Actions',
    currentStockLabel: 'Current stock',
    dangerZoneTitle: 'Danger Zone',
    dangerZoneDesc: 'Permanently remove this item from Products and Inventory.',
    viewReport: 'Click to view ›',
    profitHiddenHint: 'Hidden on main page for privacy',
    profitReportTitle: 'Net Profit Report',
    profitReportSubtitle: 'Revenue, cost of goods, margins, and logged write-offs.',
    addMoreItems: '+ Add More Items',
    emptyCartText:
      'Your cash cart is empty. Return to the shop or scan an item to begin checkout.',
    revenueLabel: 'Cash Revenue',
    cogsLabel: 'Cost of Goods',
    marginLabel: 'Profit Margin',
    writeOffLossLabel: 'Logged Write-Off Loss',
    todayLabel: 'Today',
    allRecordedLabel: 'All Recorded',
    exactCash: 'Exact',
    clearCash: 'Clear',
    stillOwes: 'Still owes',
    removeItem: 'Remove',
    optionalLabel: 'optional',
    holdCart: 'Hold Cart',
    heldCarts: 'Held Carts',
    restoreCart: 'Restore',
    discardCart: 'Discard',
    cartHeldToast: 'Cart parked — ready for the next customer.',
    cartRestoredToast: 'Restored parked cart.',
    goToCart: 'Go to Cart',
    tabInventory: 'Inventory',
    tabSales: 'Recent Sales',
    tabWriteOffs: 'Write-Offs',
    sortLabel: 'Sort',
    sortName: 'Name (A–Z)',
    sortStock: 'Lowest Stock First',
    sortPrice: 'Highest Price',
    sortExpiry: 'Expiring Soonest',
    clearSearch: 'Clear',
    colItem: 'Item',
    colCategory: 'Category',
    colPrice: 'Price',
    colInStock: 'In Stock',
    colActions: 'Actions',
    colUnitPrice: 'Unit Price',
    colQty: 'Quantity',
    colLineTotal: 'Line Total',
    colReceiptNo: 'Receipt #',
    colTime: 'Time',
    colItems: 'Items',
    colReason: 'Reason',
    colQtyLost: 'Qty Lost',
    colCostLoss: 'Est. Cost Loss',
    colProfit: 'Profit',
    colBuyQty: 'Suggested Buy',
    colEstCost: 'Est. Cost',
    stockModalRestock: 'Quick Restock',
    stockModalWriteOff: 'Mark Damaged / Expired',
    quantityLabel: 'Quantity',
    reasonLabel: 'Reason (not counted as cash sale)',
    reasonDamaged: 'Damaged',
    reasonExpired: 'Expired',
    reasonLost: 'Lost / Missing',
    addToStock: 'Add to Stock',
    deductStock: 'Deduct Stock',
    copyList: 'Copy List',
    printList: 'Print List',
    listCopiedToast: 'Low-stock shopping list copied to clipboard.',
    lowStockEmpty: 'All items are well stocked (> 3).',
    noItemsFound: 'No matching items found.',
    noSalesFound: 'No cash sales recorded yet.',
    noWriteOffsFound: 'No damaged or expired write-offs logged yet.',
    noProfitSalesFound: 'No non-voided sales found for this period.',
    profitPerUnit: 'Profit per unit',
    lossPerUnit: 'Loss per unit',
    marginWord: 'margin',
    costBlankHint: 'Enter Cost $ to preview profit per unit and track Net Profit.',
    sessionExpiresIn: 'Session expires in',
    sessionExpired: 'Session expired',
    signInAgain: 'Sign In Again',
    reauthTitle: 'Refresh Your Login',
    reauthSubtitle: 'Sign in again without losing items in your Cash Cart or held carts.',
    shortcutHint: 'Shortcuts: / Search · Esc Close modal or go back',
    categoryLabel: 'Category',
    startingQtyLabel: 'Starting Stock Quantity',
    expiryDateLabel: 'Expiry Date',
    quickCashLabel: 'Quick cash',
    missingCostNote: 'Missing cost on 1+ item',
    voidedBadge: 'VOIDED',
    inStockWord: 'In stock',
    offlineBanner:
      'Offline session active (no JWT token) — backend requests will return 401 Unauthorized. Click Sign Out and Sign In again to connect to API Gateway (port 8082).',
    loginHintsNote:
      'These update the quick-fill usernames on the login screen only. Passwords and accounts are verified securely by AuthService.',
    costLabelShort: 'Cost',
    minUnit: 'min',
    itemsWord: 'items',
    syncLocalBtn: 'Sync Local → MySQL',
    syncingLocal: 'Syncing...',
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
    changeLogin: 'ስም መእተዊ',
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
    quickAddTitle: '+1 ናብ ካርት ወስኽ ኣብዚ ጽናሕ',
    restock: '+ ወስኽ',
    writeOff: 'ዝተበላሸወ / ዝወደቐ',
    edit: 'ኣርም',
    save: 'ዓቅብ',
    saveChanges: 'ለውጢ ዓቅብ',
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
    scannerReady: 'ስካነር',
    addToCartTop: 'ናብ ካርት',
    scanInputPlaceholder: 'ባርኮድ ስካን ወይ ጽሓፍ...',
    scanBtn: 'ስካን',
    cameraScan: 'ካሜራ',
    soundOn: 'ድምጺ ክፉት',
    soundOff: 'ድምጺ ዕጹው',
    cameraModalTitle: 'ካሜራ ባርኮድ ስካነር',
    cameraHint: 'ባርኮድ ኣብ ቅድሚ ካሜራ ኣርኢ።',
    cameraUnsupported:
      'እዚ ብራውዘር ካሜራ ስካነር ኣይድግፍን። USB/Bluetooth ስካነር ወይ ብኢድ ምእታው ተጠቐም።',
    backToShop: '← ናብ ድኳን ተመለስ',
    addNewItemTitle: 'ሓድሽ ኣቑሑት ወስኽ',
    addNewItemSubtitle: 'ኩሉ ዝርዝር ኣቑሑት ምስ መላእካ "+ ኣቑሑት ወስኽ" ጠውቕ።',
    editItemTitle: 'ኣቑሑት ኣርም',
    editItemSubtitle: 'ዝርዝር ኣርም፣ ንብረት ወስኽ፣ ዝተበላሸወ መዝግብ ወይ ደምስስ።',
    stockActionsTitle: 'ንብረት ምሕደራ',
    currentStockLabel: 'ዘሎ ብዝሒ',
    dangerZoneTitle: 'ሓደገኛ ክፋል',
    dangerZoneDesc: 'ነዚ ኣቑሑት ካብ ዝርዝር ድኳን ንሓዋሩ ንምድምሳስ።',
    viewReport: 'ንምርኣይ ጠውቕ ›',
    profitHiddenHint: 'ንምስጢራውነት ኣብ ቀንዲ ገጽ ተሓቢኡ',
    profitReportTitle: 'ጸብጻብ ጽሩይ መኽሰብ',
    profitReportSubtitle: 'እቶት፣ ዋጋ መግዝኢ፣ መጠን መኽሰብን ዝተበላሸወን።',
    addMoreItems: '+ ተወሳኺ ኣቑሑት ወስኽ',
    emptyCartText: 'ካርት መሸጣ ባዶ እዩ። ናብ ድኳን ተመለስ ወይ ባርኮድ ስካን።',
    revenueLabel: 'ጠቕላላ እቶት',
    cogsLabel: 'ዋጋ መግዝኢ',
    marginLabel: 'መጠን መኽሰብ',
    writeOffLossLabel: 'ዝተበላሸወ ክሳራ',
    todayLabel: 'ሎሚ',
    allRecordedLabel: 'ኩሉ ዝተመዝገበ',
    exactCash: 'ልክዕ',
    clearCash: 'ኣጽሪ',
    stillOwes: 'ዝተረፈ ሕሳብ',
    removeItem: 'ኣውጽእ',
    optionalLabel: 'ኣማራጺ',
    holdCart: 'ካርት ኣጽንሕ',
    heldCarts: 'ዝተዓቀቡ ካርትታት',
    restoreCart: 'ምለስ',
    discardCart: 'ኣጽሪ',
    cartHeldToast: 'ካርት ተዓቂቡ ኣሎ — ቀጻሊ ዓሚል ኣተኣናግድ።',
    cartRestoredToast: 'ዝተዓቀበ ካርት ተመሊሱ ኣሎ።',
    goToCart: 'ናብ ካርት ኪድ',
    tabInventory: 'ንብረት',
    tabSales: 'ናይ ቀረባ መሸጣ',
    tabWriteOffs: 'ዝተበላሸወ',
    sortLabel: 'ስርዓት',
    sortName: 'ስም (A–Z)',
    sortStock: 'ዝወሓደ ብዝሒ',
    sortPrice: 'ዝለዓለ ዋጋ',
    sortExpiry: 'ግዜኡ ዝቐረበ',
    clearSearch: 'ኣጽሪ',
    colItem: 'ኣቑሑት',
    colCategory: 'ዓይነት',
    colPrice: 'ዋጋ',
    colInStock: 'ብዝሒ',
    colActions: 'ተግባር',
    colUnitPrice: 'ዋጋ ሓደ',
    colQty: 'ብዝሒ',
    colLineTotal: 'ድምር',
    colReceiptNo: 'ደረሰኝ #',
    colTime: 'ሰዓት',
    colItems: 'ኣቑሑት',
    colReason: 'ምኽንያት',
    colQtyLost: 'ዝጠፍአ ብዝሒ',
    colCostLoss: 'ዝተገመተ ክሳራ',
    colProfit: 'መኽሰብ',
    colBuyQty: 'ዝግዛእ ብዝሒ',
    colEstCost: 'ዝተገመተ ዋጋ',
    stockModalRestock: 'ቅልጡፍ ምውሳኽ ንብረት',
    stockModalWriteOff: 'ዝተበላሸወ / ዝወደቐ መዝግብ',
    quantityLabel: 'ብዝሒ',
    reasonLabel: 'ምኽንያት (ከም መሸጣ ኣይቁጸርን)',
    reasonDamaged: 'ዝተበላሸወ',
    reasonExpired: 'ግዜኡ ዝወደቐ',
    reasonLost: 'ዝጠፍአ',
    addToStock: 'ናብ ንብረት ወስኽ',
    deductStock: 'ካብ ንብረት ቀንስ',
    copyList: 'ዝርዝር ቅዳሕ',
    printList: 'ዝርዝር ሕተም',
    listCopiedToast: 'ናይ ዝወሓደ ንብረት ዝርዝር ተቐዲሑ ኣሎ።',
    lowStockEmpty: 'ኩሉ ኣቑሑት እኹል ብዝሒ ኣለዎ (> 3)።',
    noItemsFound: 'ዝተረኽበ ኣቑሑት የለን።',
    noSalesFound: 'ክሳብ ሕጂ ዝተመዝገበ መሸጣ የለን።',
    noWriteOffsFound: 'ዝተመዝገበ ዝተበላሸወ ንብረት የለን።',
    noProfitSalesFound: 'ኣብዚ እዋን ዝተመዝገበ መሸጣ የለን።',
    profitPerUnit: 'መኽሰብ ንሓደ',
    lossPerUnit: 'ክሳራ ንሓደ',
    marginWord: 'መጠን',
    costBlankHint: 'መኽሰብ ንምርኣይ ዋጋ መግዝኢ ($) ኣእቱ።',
    sessionExpiresIn: 'ግዜ መእተዊ ዝተረፎ',
    sessionExpired: 'ግዜ መእተዊ ወዲኡ',
    signInAgain: 'እንደገና እተው',
    reauthTitle: 'እንደገና እተው',
    reauthSubtitle: 'ኣብ ካርት ዘሎ ኣቑሑት ከይጠፍእ እንደገና እተው።',
    shortcutHint: 'ኣቋራጭ: / ድለ · Esc ዕጸው ወይ ተመለስ',
    categoryLabel: 'ዓይነት',
    startingQtyLabel: 'መበገሲ ብዝሒ',
    expiryDateLabel: 'ግዜ ምውዳእ',
    quickCashLabel: 'ቅልጡፍ ገንዘብ',
    missingCostNote: 'ኣብ 1+ ኣቑሑት ዋጋ መግዝኢ የለን',
    voidedBadge: 'ተሰሪዙ',
    inStockWord: 'ኣብ ስቶክ',
    offlineBanner:
      'ብዘይ JWT ቶከን ኣቲኻ ኣለኻ — ምሕደራ MySQL ንምጥቃም ውጻእ እሞ እንደገና እተው (port 8082)።',
    loginHintsNote:
      'እዚ ኣብ መእተዊ ገጽ ዝርአ ስም ተጠቃሚ ጥራይ ይቕይር። መሕለፊ ቃላት ብ AuthService ይረጋገጹ።',
    costLabelShort: 'መግዝኢ',
    minUnit: 'ደቒቕ',
    itemsWord: 'ኣቑሑት',
    syncLocalBtn: 'ሎካል → MySQL',
    syncingLocal: 'ይዕቀብ ኣሎ...',
  },
};

// =============================================================================
// PURE UTILITY HELPERS (With Safe Storage Error Handling)
// =============================================================================

/** Safely reads a string value from localStorage (returns fallback if blocked). */
function safeGetStorageItem(key, fallback = '') {
  try {
    const val = window.localStorage.getItem(key);
    return val !== null ? val : fallback;
  } catch {
    return fallback;
  }
}

/** Safely writes a string value to localStorage without crashing sandboxed frames. */
function safeSetStorageItem(key, value) {
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // Ignore storage quota or sandbox restrictions
  }
}

/** Safely removes a key from localStorage. */
function safeRemoveStorageItem(key) {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors
  }
}

/** Safely parses JSON from localStorage with a fallback default. */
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

/** Safely serializes JSON into localStorage. */
function safeWriteJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota/sandbox errors
  }
}

/** Normalizes text for case-insensitive matching. */
function normalizeName(str) {
  return String(str ?? '').trim().toLowerCase();
}

/**
 * Normalizes barcode strings and matches across different scanners/cameras:
 * 1. Exact match (case-insensitive)
 * 2. Leading zeros stripped/added (e.g., 12-digit UPC-A <-> 13-digit EAN-13)
 * 3. Check-digit trimmed (12 vs. 13 digits when the first 12 digits match)
 */
function findProductBySmartBarcode(productList, rawCode, getBarcodeFn) {
  const code = String(rawCode ?? '').trim();
  if (!code || !Array.isArray(productList)) return null;

  const lower = code.toLowerCase();
  const digitsOnly = /^\d+$/.test(code);
  const stripZeros = (s) => s.replace(/^0+/, '') || '0';

  // 1. Exact match (always takes priority)
  const exact = productList.find((p) => normalizeName(getBarcodeFn(p)) === lower);
  if (exact) return exact;

  if (!digitsOnly) return null;

  const codeNoZeros = stripZeros(code);
  const codePadded13 = code.length === 12 ? `0${code}` : code;
  const codeTrimmed12 = code.length === 13 ? code.slice(0, 12) : code;

  // 2. Leading-zero difference (UPC-A 12-digit <-> EAN-13 13-digit)
  const zeroMatch = productList.find((p) => {
    const b = String(getBarcodeFn(p) ?? '').trim();
    if (!b || !/^\d+$/.test(b)) return false;
    return stripZeros(b) === codeNoZeros || b === codePadded13 || (b.length === 12 && `0${b}` === code);
  });
  if (zeroMatch) return zeroMatch;

  // 3. Check-digit trimmed (12 vs. 13 digits when the first 12 digits match)
  if (code.length === 12 || code.length === 13) {
    return (
      productList.find((p) => {
        const b = String(getBarcodeFn(p) ?? '').trim();
        if (!b || !/^\d+$/.test(b)) return false;
        const bTrimmed12 = b.length === 13 ? b.slice(0, 12) : b;
        return (b.length === 12 || b.length === 13) && bTrimmed12 === codeTrimmed12;
      }) || null
    );
  }

  return null;
}

/**
 * Matches ProductController.java's slug rule so Product and Inventory share
 * one consistent productId per item name.
 */
function toConsistentProductId(name) {
  if (!name || !String(name).trim()) return '';
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** Returns local YYYY-MM-DD key so late-evening sales stay under "Today". */
function getLocalDateKey(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Evaluates expiry urgency for cosmetics items. */
function getExpiryStatus(expiryDate) {
  if (!expiryDate) return { status: 'none', label: '' };
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(target.getTime())) return { status: 'none', label: '' };
  const diffDays = Math.ceil((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { status: 'expired', label: `Expired (${expiryDate})` };
  if (diffDays <= 30) return { status: 'soon', label: `Exp in ${diffDays}d` };
  return { status: 'ok', label: `Exp ${expiryDate}` };
}

/** Decodes the payload segment of a JWT offline to read role and exp timestamp. */
function decodeJwtPayload(jwt) {
  try {
    const parts = String(jwt || '').split('.');
    if (parts.length !== 3) return null;
    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');
    return JSON.parse(window.atob(padded));
  } catch {
    return null;
  }
}

/** Computes unit profit and gross margin % for live Add/Edit form previews. */
function getUnitProfitStats(priceStr, costStr) {
  if (costStr === '' || costStr == null) return null;
  const p = parseFloat(priceStr);
  const c = parseFloat(costStr);
  if (Number.isNaN(p) || Number.isNaN(c) || p < 0 || c < 0) return null;
  const profit = p - c;
  const margin = p > 0 ? (profit / p) * 100 : 0;
  return { profit, margin, isLoss: profit < 0 };
}

/** Copies text using Clipboard API with a textarea fallback for older/HTTP browsers. */
async function copyTextSafely(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to execCommand below
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', 'true');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/** Non-sensitive default username hints for quick-fill on the login card. */
function getLocalUserHints() {
  return safeReadJson(STORAGE_KEYS.LOCAL_USER_HINTS, {
    adminUsername: 'Fridom',
    employeeUsername: 'employee',
  });
}

// =============================================================================
// OFFLINE SPLIT BACKGROUND ARTWORK (Electronics & Cosmetics)
// =============================================================================
function SplitElectronicsCosmeticsBg() {
  return (
    <svg
      className="login-bg-art"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Sabina Shop Electronics and Cosmetics background"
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
        <linearGradient id="phoneOled" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="45%" stopColor="#6366f1" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id="washerBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f8fafc" />
          <stop offset="55%" stopColor="#e2e8f0" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="washerChrome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
        <radialGradient id="washerDrum" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#475569" />
          <stop offset="55%" stopColor="#1e293b" />
          <stop offset="100%" stopColor="#020617" />
        </radialGradient>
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
          <stop offset="35%" stopColor="#fde68a" />
          <stop offset="70%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#92400e" />
        </linearGradient>
        <linearGradient id="lipstickRed" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#9f1239" />
          <stop offset="40%" stopColor="#f43f5e" />
          <stop offset="100%" stopColor="#881337" />
        </linearGradient>
        <linearGradient id="lipstickTube" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#020617" />
          <stop offset="40%" stopColor="#334155" />
          <stop offset="100%" stopColor="#020617" />
        </linearGradient>
      </defs>

      <rect width="1440" height="900" fill="url(#fullSplitBg)" />
      <rect width="1440" height="900" fill="url(#cyanGlow)" />
      <rect width="1440" height="900" fill="url(#pinkGlow)" />
      <circle cx="240" cy="450" r="320" fill="none" stroke="#38bdf8" strokeOpacity="0.12" strokeWidth="2" />
      <circle cx="1200" cy="450" r="320" fill="none" stroke="#f472b6" strokeOpacity="0.12" strokeWidth="2" />

      {/* Left: Electronics */}
      <text x="58" y="82" fill="#7dd3fc" fontSize="22" fontWeight="700" letterSpacing="4" opacity="0.88">
        ELECTRONICS
      </text>
      <g transform="translate(64, 120)" filter="url(#studioShadow)">
        <rect x="0" y="0" width="134" height="258" rx="25" fill="url(#phoneTitanium)" stroke="#cbd5e1" strokeWidth="3" />
        <rect x="7" y="7" width="120" height="244" rx="19" fill="url(#phoneOled)" />
        <rect x="46" y="15" width="42" height="10" rx="5" fill="#020617" />
        <text x="67" y="68" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="700" opacity="0.95">
          9:41
        </text>
        <rect x="26" y="82" width="82" height="10" rx="5" fill="#ffffff" opacity="0.35" />
        <rect x="44" y="238" width="46" height="4" rx="2" fill="#ffffff" opacity="0.85" />
      </g>
      <g transform="translate(52, 424)" filter="url(#studioShadow)">
        <rect x="0" y="0" width="260" height="348" rx="16" fill="url(#washerBody)" stroke="#94a3b8" strokeWidth="3" />
        <rect x="4" y="4" width="252" height="66" rx="12" fill="#1e293b" />
        <circle cx="132" cy="36" r="20" fill="url(#washerChrome)" stroke="#475569" strokeWidth="2" />
        <rect x="166" y="15" width="78" height="42" rx="6" fill="#020617" stroke="#334155" strokeWidth="1.5" />
        <text x="205" y="37" textAnchor="middle" fill="#38bdf8" fontSize="16" fontWeight="700" fontFamily="monospace">
          0:45
        </text>
        <circle cx="130" cy="202" r="96" fill="url(#washerChrome)" stroke="#64748b" strokeWidth="3" />
        <circle cx="130" cy="202" r="80" fill="#0f172a" />
        <circle cx="130" cy="202" r="70" fill="url(#washerDrum)" />
        <path d="M68 220 Q100 205 130 220 T192 216 A70 70 0 0 1 68 220 Z" fill="#38bdf8" opacity="0.28" />
      </g>
      <g transform="translate(300, 210)" filter="url(#studioShadow)">
        <ellipse cx="92" cy="185" rx="64" ry="86" fill="none" stroke="#38bdf8" strokeWidth="9" strokeDasharray="6 4" opacity="0.85" />
        <ellipse cx="96" cy="189" rx="52" ry="74" fill="none" stroke="#e2e8f0" strokeWidth="7" opacity="0.82" />
      </g>

      {/* Right: Cosmetics */}
      <text x="1165" y="82" fill="#fbcfe8" fontSize="22" fontWeight="700" letterSpacing="4" opacity="0.88">
        COSMETICS
      </text>
      <g transform="translate(1010, 168)" filter="url(#studioShadow)">
        <rect x="52" y="0" width="66" height="44" rx="10" fill="url(#perfumeGlass)" stroke="#ffffff" strokeWidth="2.5" />
        <rect x="64" y="44" width="42" height="22" rx="4" fill="url(#goldMetallic)" />
        <rect x="14" y="74" width="142" height="186" rx="26" fill="url(#perfumeGlass)" stroke="#fce7f3" strokeWidth="4" />
        <rect x="24" y="104" width="122" height="134" rx="16" fill="url(#perfumeLiquid)" opacity="0.92" />
        <rect x="40" y="132" width="90" height="72" rx="8" fill="#fffaf0" stroke="#f59e0b" strokeWidth="2" />
        <text x="85" y="160" textAnchor="middle" fill="#9d174d" fontSize="13" fontWeight="800" letterSpacing="2">
          SABINA
        </text>
        <text x="85" y="186" textAnchor="middle" fill="#64748b" fontSize="9" fontWeight="600" letterSpacing="1.5">
          EAU DE PARFUM
        </text>
      </g>
      <g transform="translate(1090, 520)" filter="url(#studioShadow)">
        <path d="M36 96 L36 32 C36 8, 84 4, 84 40 L84 96 Z" fill="url(#lipstickRed)" />
        <rect x="28" y="96" width="64" height="58" rx="4" fill="url(#goldMetallic)" />
        <rect x="20" y="152" width="80" height="150" rx="10" fill="url(#lipstickTube)" stroke="#f9a8d4" strokeWidth="2.5" />
        <rect x="20" y="160" width="80" height="8" fill="url(#goldMetallic)" />
      </g>
    </svg>
  );
}

// =============================================================================
// REACT ERROR BOUNDARY (Prevents White Screen Crashes)
// =============================================================================
class ShopErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Unexpected interface error.',
    };
  }

  componentDidCatch(error, info) {
    // Log diagnostics safely to browser console for troubleshooting
    console.error('Sabina Shop UI caught an error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <>
          <style>{APP_STYLES}</style>
          <div className="error-fallback">
            <div className="error-fallback-card">
              <h2 style={{ margin: '0 0 8px', color: '#b91c1c' }}>Sabina Shop Hit an Error</h2>
              <p style={{ margin: '0 0 16px', fontSize: 13, color: '#475569' }}>
                {this.state.errorMessage}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Reload Sabina Shop
              </button>
            </div>
          </div>
        </>
      );
    }
    return this.props.children;
  }
}

// =============================================================================
// MAIN APPLICATION COMPONENT
// =============================================================================
function SabinaShopApp() {
  // ---------------------------------------------------------------------------
  // Authentication & Preferences State
  // ---------------------------------------------------------------------------
  const [lang, setLang] = useState(() => safeGetStorageItem(STORAGE_KEYS.LANG, 'en'));
  const [token, setToken] = useState(() => safeGetStorageItem(STORAGE_KEYS.TOKEN, ''));
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [username, setUsername] = useState(() => safeGetStorageItem(STORAGE_KEYS.USER, ''));
  const [role, setRole] = useState(() => safeGetStorageItem(STORAGE_KEYS.ROLE, 'ADMIN'));

  const [loginRoleTab, setLoginRoleTab] = useState('admin');
  const [loginUser, setLoginUser] = useState(() => getLocalUserHints().adminUsername || 'Fridom');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);

  // ---------------------------------------------------------------------------
  // Shop Catalog, Inventory & Persistent Logs State
  // ---------------------------------------------------------------------------
  const [products, setProducts] = useState([]);
  const [inventoryMap, setInventoryMap] = useState({});
  const [itemMeta, setItemMeta] = useState(() => safeReadJson(STORAGE_KEYS.META, {}));
  const [salesHistory, setSalesHistory] = useState(() => safeReadJson(STORAGE_KEYS.SALES, []));
  const [writeOffLog, setWriteOffLog] = useState(() => safeReadJson(STORAGE_KEYS.WRITEOFFS, []));
  const [loading, setLoading] = useState(false);
  const [migratingLocal, setMigratingLocal] = useState(false);
  const [mysqlSalesSet, setMysqlSalesSet] = useState(() => new Set());
  const [mysqlWriteOffSet, setMysqlWriteOffSet] = useState(() => new Set());
  const [toast, setToast] = useState(null);

  // ---------------------------------------------------------------------------
  // Navigation ('main' | 'add-item' | 'edit-item' | 'cart' | 'profit'), Tabs & Sorting
  // ---------------------------------------------------------------------------
  const [activePage, setActivePage] = useState('main');
  const [mainTab, setMainTab] = useState('inventory');
  const [profitScope, setProfitScope] = useState('today');
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name-asc');

  // ---------------------------------------------------------------------------
  // Add New Item Form State (Admin)
  // ---------------------------------------------------------------------------
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('Electronics');
  const [newPrice, setNewPrice] = useState('');
  const [newCostPrice, setNewCostPrice] = useState('');
  const [newQty, setNewQty] = useState('1');
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [newBatchCode, setNewBatchCode] = useState('');
  const [newBarcode, setNewBarcode] = useState('');

  // ---------------------------------------------------------------------------
  // Dedicated Edit Item & Delete Confirmation State (Admin)
  // ---------------------------------------------------------------------------
  const [editingId, setEditingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState('Electronics');
  const [editPrice, setEditPrice] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editBatchCode, setEditBatchCode] = useState('');
  const [editBarcode, setEditBarcode] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  // ---------------------------------------------------------------------------
  // Cash Cart, Held Carts, Pulse & Discounts State
  // ---------------------------------------------------------------------------
  const [cart, setCart] = useState([]);
  const [heldCarts, setHeldCarts] = useState(() => safeReadJson(STORAGE_KEYS.HELD_CARTS, []));
  const [cartPulse, setCartPulse] = useState(false);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('');
  const [cashReceived, setCashReceived] = useState('');

  // ---------------------------------------------------------------------------
  // Scanner State (USB/Bluetooth HID + Camera + Sound)
  // ---------------------------------------------------------------------------
  const [manualBarcode, setManualBarcode] = useState('');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [lastScannedInfo, setLastScannedInfo] = useState(null);
  const [showCameraModal, setShowCameraModal] = useState(false);
  const [cameraError, setCameraError] = useState('');

  // ---------------------------------------------------------------------------
  // Modals & Session Timeout State (JWT expires after 30 minutes)
  // ---------------------------------------------------------------------------
  const [sessionMinsLeft, setSessionMinsLeft] = useState(null);
  const [showReauthModal, setShowReauthModal] = useState(false);
  const [reauthUser, setReauthUser] = useState('');
  const [reauthPass, setReauthPass] = useState('');
  const [reauthError, setReauthError] = useState('');
  const [reauthLoading, setReauthLoading] = useState(false);

  const [stockModalProduct, setStockModalProduct] = useState(null);
  const [stockModalMode, setStockModalMode] = useState('restock');
  const [stockModalQty, setStockModalQty] = useState('10');
  const [stockModalReason, setStockModalReason] = useState('Damaged');

  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [lastCompletedSale, setLastCompletedSale] = useState(null);
  const [showLowStockModal, setShowLowStockModal] = useState(false);
  const [showUserHintsModal, setShowUserHintsModal] = useState(false);
  const [hintAdminUser, setHintAdminUser] = useState('');
  const [hintEmpUser, setHintEmpUser] = useState('');
  const [printMode, setPrintMode] = useState('receipt');

  // Refs for focus management, camera video, and HID scan buffering
  const newNameInputRef = useRef(null);
  const newBarcodeInputRef = useRef(null);
  const editNameInputRef = useRef(null);
  const editBarcodeInputRef = useRef(null);
  const searchInputRef = useRef(null);
  const scanInputRef = useRef(null);
  const cameraVideoRef = useRef(null);
  const scanBufferRef = useRef({ code: '', lastTime: 0 });
  const processScannedBarcodeRef = useRef(null);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const isAdmin = String(role).toUpperCase().includes('ADMIN');

  // Detect stale offline/fake fallback tokens so the UI alerts the user right away
  const isOfflineSession = Boolean(
    token && (token.startsWith('offline-') || token.startsWith('session-'))
  );

  // ---------------------------------------------------------------------------
  // Toast, Language, Navigation & Print Helpers
  // ---------------------------------------------------------------------------
  const showToast = useCallback((message, isError = false, action = null) => {
    setToast({ message, isError, action, id: Date.now() });
  }, []);

  const openReauthModal = useCallback(() => {
    setReauthUser(username || '');
    setReauthPass('');
    setReauthError('');
    setShowReauthModal(true);
  }, [username]);

  const navigateToPage = useCallback(
    (nextPage) => {
      if (activePage !== 'main' && nextPage === 'main' && cart.length > 0) {
        setCartPulse(true);
        window.setTimeout(() => setCartPulse(false), 3600);
      }
      if (nextPage !== 'edit-item') {
        setEditingId(null);
        setEditingProduct(null);
        setConfirmDeleteId(null);
      }
      setActivePage(nextPage);
    },
    [activePage, cart.length]
  );

  const changeLanguage = (nextLang) => {
    setLang(nextLang);
    safeSetStorageItem(STORAGE_KEYS.LANG, nextLang);
  };

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 4600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  // Tag body with print target so Receipt and Low-Stock Supplier List print cleanly
  useEffect(() => {
    document.body.setAttribute('data-print', printMode);
    return () => document.body.removeAttribute('data-print');
  }, [printMode]);

  // Track JWT expiration offline (JwtService issues 30-minute tokens)
  useEffect(() => {
    if (!token || isOfflineSession) {
      setSessionMinsLeft(null);
      return undefined;
    }
    const updateRemaining = () => {
      const payload = decodeJwtPayload(token);
      if (!payload || !payload.exp) {
        setSessionMinsLeft(null);
        return;
      }
      const minsLeft = Math.ceil((payload.exp * 1000 - Date.now()) / 60000);
      setSessionMinsLeft(minsLeft);
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 15000);
    return () => window.clearInterval(timer);
  }, [token, isOfflineSession]);

  // ---------------------------------------------------------------------------
  // Web Audio Scan Feedback Beep (100% Offline)
  // ---------------------------------------------------------------------------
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
          osc.stop(now + 0.16);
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
          gain.gain.setValueAtTime(0.09, now);
          osc.start(now);
          osc.stop(now + 0.09);
        }

        window.setTimeout(() => ctx.close().catch(() => {}), 260);
      } catch {
        // Ignore audio permission or device issues
      }
    },
    [soundEnabled]
  );

  // ---------------------------------------------------------------------------
  // API Headers & Product/Inventory Matching Helpers
  // ---------------------------------------------------------------------------
  const authHeaders = useCallback(
    (includeJson = true) => {
      const headers = {};
      if (includeJson) headers['Content-Type'] = 'application/json';
      if (token && !isOfflineSession) {
        headers.Authorization = `Bearer ${token}`;
      }
      return headers;
    },
    [token, isOfflineSession]
  );

  const getProductMeta = useCallback(
    (product) => {
      if (!product) return {};
      const byPid = product.productId ? itemMeta[product.productId] : null;
      const byId = product.id != null ? itemMeta[String(product.id)] : null;
      const bySlug = itemMeta[toConsistentProductId(product.name)];
      const local = byPid || byId || bySlug || {};
      const dbHasCost = product.costPrice !== null && product.costPrice !== undefined && product.costPrice !== '';

      // Prefer MySQL-persisted columns on Product, falling back to legacy localStorage until migrated
      return {
        category: product.category || local.category || '',
        costPrice: dbHasCost ? Number(product.costPrice) : (local.costPrice ?? null),
        expiryDate: product.expiryDate || local.expiryDate || '',
        batchCode: product.batchCode || local.batchCode || '',
        barcode: product.barcode || local.barcode || '',
      };
    },
    [itemMeta]
  );

  const getCategory = useCallback(
    (product) => {
      const meta = getProductMeta(product);
      if (meta.category === 'Cosmetics' || meta.category === 'Electronics') {
        return meta.category;
      }
      const lower = normalizeName(product?.name);
      if (/(lipstick|perfume|serum|cream|wig|lotion|mascara|makeup|cosmetic|powder|gloss)/.test(lower)) {
        return 'Cosmetics';
      }
      return 'Electronics';
    },
    [getProductMeta]
  );

  const getInventoryRecord = useCallback(
    (product) => {
      if (!product) {
        return {
          stock: 0,
          soldCount: 0,
          restockedCount: 0,
          returnedCount: 0,
          productId: '',
          inInventory: false,
        };
      }
      const pid = product.productId || '';
      const idStr = product.id != null ? String(product.id) : '';
      const slug = toConsistentProductId(product.name);
      const hit =
        inventoryMap[pid] ||
        inventoryMap[pid.toLowerCase()] ||
        inventoryMap[idStr] ||
        inventoryMap[slug] ||
        null;

      if (hit) {
        return hit;
      }

      return {
        stock: Math.max(0, Number(product.stock ?? product.quantity ?? 0)),
        soldCount: 0,
        restockedCount: 0,
        returnedCount: 0,
        productId: pid || slug || idStr,
        productName: product.name || '',
        inInventory: false,
      };
    },
    [inventoryMap]
  );

  /** Mirrors the live InventoryService stock count back onto ProductService (products.stock). */
  const syncProductStock = useCallback(
    async (productIdOrId, nextStock) => {
      if (!productIdOrId || token === '' || isOfflineSession) return;
      try {
        await fetch(`${API_BASE}/api/products/${encodeURIComponent(productIdOrId)}/stock`, {
          method: 'PUT',
          headers: authHeaders(true),
          body: JSON.stringify({ stock: Math.max(0, Math.round(Number(nextStock || 0))) }),
        });
      } catch {
        // Non-fatal: InventoryService remains authoritative if ProductService is momentarily unavailable
      }
    },
    [authHeaders, isOfflineSession, token]
  );

  // ---------------------------------------------------------------------------
  // Load Products, Inventory, Receipts & Write-Offs From MySQL (Port 8082 Gateway)
  // ---------------------------------------------------------------------------
  const loadShopData = useCallback(
    async (notify = false) => {
      if (!token || isOfflineSession) return;
      setLoading(true);
      try {
        const [prodRes, invRes, receiptsRes, writeOffsRes] = await Promise.all([
          fetch(`${API_BASE}/api/products`, { headers: authHeaders(false) }),
          fetch(`${API_BASE}/api/inventory/all`, { headers: authHeaders(false) }),
          fetch(`${API_BASE}/api/orders/receipts`, { headers: authHeaders(false) }).catch(() => null),
          fetch(`${API_BASE}/api/orders/writeoffs`, { headers: authHeaders(false) }).catch(() => null),
        ]);

        if (prodRes.status === 401 || invRes.status === 401) {
          showToast(
            'Unauthorized (401) — session expired. Refresh your login to keep working.',
            true,
            { label: t.signInAgain, onClick: openReauthModal }
          );
          return;
        }

        if (!prodRes.ok) {
          throw new Error(`Products HTTP ${prodRes.status}`);
        }

        const prodData = await prodRes.json();
        const productList = Array.isArray(prodData) ? prodData : [];
        setProducts(productList);

        const nextMap = {};
        if (invRes.ok) {
          const invData = await invRes.json();
          const invList = Array.isArray(invData) ? invData : [];
          invList.forEach((rec) => {
            const entry = {
              stock: Math.max(0, Number(rec.stock ?? rec.quantity ?? 0)),
              soldCount: Number(rec.soldCount ?? 0),
              restockedCount: Number(rec.restockedCount ?? 0),
              returnedCount: Number(rec.returnedCount ?? 0),
              productId: rec.productId || '',
              productName: rec.productName || '',
              inInventory: true,
            };
            if (rec.productId) {
              nextMap[rec.productId] = entry;
              nextMap[String(rec.productId).toLowerCase()] = entry;
            }
            if (rec.productName) {
              nextMap[toConsistentProductId(rec.productName)] = entry;
            }
          });
        }
        setInventoryMap(nextMap);

        // Auto-reconcile any existing products.stock rows that drifted from InventoryService
        if (isAdmin && Object.keys(nextMap).length > 0) {
          const reconciled = productList.map((p) => {
            const pid = p.productId || '';
            const slug = toConsistentProductId(p.name);
            const invHit =
              nextMap[pid] ||
              nextMap[pid.toLowerCase()] ||
              nextMap[String(p.id)] ||
              nextMap[slug] ||
              null;
            if (invHit && Number(p.stock ?? 0) !== invHit.stock) {
              syncProductStock(pid || String(p.id), invHit.stock);
              return { ...p, stock: invHit.stock };
            }
            return p;
          });
          setProducts(reconciled);
        }

        // Merge MySQL receipts with any older unmigrated localStorage receipts (never drops local data)
        if (receiptsRes && receiptsRes.ok) {
          const dbReceipts = await receiptsRes.json();
          if (Array.isArray(dbReceipts)) {
            const dbNos = new Set(dbReceipts.map((r) => r.receiptNo));
            setMysqlSalesSet(dbNos);
            const localSales = safeReadJson(STORAGE_KEYS.SALES, []);
            const unsyncedLocalSales = localSales.filter((s) => s?.receiptNo && !dbNos.has(s.receiptNo));
            setSalesHistory([...dbReceipts, ...unsyncedLocalSales]);
          }
        }

        // Merge MySQL write-offs with any older unmigrated localStorage write-offs
        if (writeOffsRes && writeOffsRes.ok) {
          const dbWriteOffs = await writeOffsRes.json();
          if (Array.isArray(dbWriteOffs)) {
            const dbKeys = new Set(
              dbWriteOffs.map((w) => String(w.clientId || w.id))
            );
            setMysqlWriteOffSet(dbKeys);
            const localWriteOffs = safeReadJson(STORAGE_KEYS.WRITEOFFS, []);
            const unsyncedLocalWriteOffs = localWriteOffs.filter(
              (w) => w && !dbKeys.has(String(w.clientId || w.id))
            );
            setWriteOffLog([...dbWriteOffs, ...unsyncedLocalWriteOffs]);
          }
        }

        if (notify) {
          showToast(`Synced ${productList.length} items from local MySQL.`);
        }
      } catch (err) {
        showToast(
          `Could not sync with API Gateway (${API_BASE}): ${err?.message || 'Network error'}`,
          true
        );
      } finally {
        setLoading(false);
      }
    },
    [authHeaders, isAdmin, isOfflineSession, openReauthModal, showToast, syncProductStock, t.signInAgain, token]
  );

  useEffect(() => {
    if (token && !isOfflineSession) {
      loadShopData(false);
    }
  }, [token, isOfflineSession, loadShopData]);

  // ---------------------------------------------------------------------------
  // Authentication (Port 8082 Gateway -> /auth/login) & Inventory Sync Helpers
  // ---------------------------------------------------------------------------
  const authenticateWithGateway = async (rawUser, rawPass) => {
    const trimmedUser = String(rawUser || '').trim();
    const pass = String(rawPass || '');
    if (!trimmedUser || !pass) {
      throw new Error('Please enter both username and password.');
    }

    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ username: trimmedUser, password: pass }).toString(),
    });

    const rawText = await res.text();
    if (res.status === 401) {
      throw new Error('Invalid username or password.');
    }
    if (!res.ok) {
      throw new Error(rawText?.trim() || `Login failed (HTTP ${res.status})`);
    }

    let jwt = rawText.trim().replace(/^"|"$/g, '');
    if (jwt.startsWith('{')) {
      try {
        const parsed = JSON.parse(jwt);
        jwt = String(parsed.token || parsed.jwt || parsed.accessToken || '').trim();
      } catch {
        // Keep raw text if JSON parsing fails
      }
    }
    if (!jwt) {
      throw new Error('AuthService returned an empty token.');
    }

    const payload = decodeJwtPayload(jwt);
    const claimRole = payload?.role || payload?.roles || payload?.authorities || '';
    const resolvedRole = String(claimRole)
      ? String(claimRole).toUpperCase().includes('ADMIN')
        ? 'ADMIN'
        : 'EMPLOYEE'
      : trimmedUser.toLowerCase() === 'employee'
      ? 'EMPLOYEE'
      : 'ADMIN';

    safeSetStorageItem(STORAGE_KEYS.TOKEN, jwt);
    safeSetStorageItem(STORAGE_KEYS.USER, trimmedUser);
    safeSetStorageItem(STORAGE_KEYS.ROLE, resolvedRole);

    setToken(jwt);
    setUsername(trimmedUser);
    setRole(resolvedRole);
    return { jwt, resolvedRole };
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await authenticateWithGateway(loginUser, loginPass);
      setLoginPass('');
      setActivePage('main');
    } catch (err) {
      setLoginError(
        err?.message === 'Failed to fetch'
          ? `Cannot reach API Gateway at ${API_BASE}. Make sure Docker services are running.`
          : err?.message || 'Sign in failed.'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleReauthSubmit = async (e) => {
    e.preventDefault();
    setReauthLoading(true);
    setReauthError('');
    try {
      await authenticateWithGateway(reauthUser, reauthPass);
      setReauthPass('');
      setShowReauthModal(false);
      showToast('Session refreshed — your Cash Cart is intact.');
    } catch (err) {
      setReauthError(err?.message || 'Sign in failed.');
    } finally {
      setReauthLoading(false);
    }
  };

  const handleSignOut = () => {
    safeRemoveStorageItem(STORAGE_KEYS.TOKEN);
    safeRemoveStorageItem(STORAGE_KEYS.USER);
    safeRemoveStorageItem(STORAGE_KEYS.ROLE);
    setToken('');
    setUsername('');
    setRole('ADMIN');
    setProducts([]);
    setInventoryMap({});
    setCart([]);
    setActivePage('main');
    setLoginPass('');
    setLoginError('');
    setShowReauthModal(false);
  };

  const handleSaveUserHints = (e) => {
    e.preventDefault();
    const nextHints = {
      adminUsername: hintAdminUser.trim() || 'Fridom',
      employeeUsername: hintEmpUser.trim() || 'employee',
    };
    safeWriteJson(STORAGE_KEYS.LOCAL_USER_HINTS, nextHints);
    setShowUserHintsModal(false);
    showToast('Updated login screen username hints.');
  };

  /**
   * Adjusts InventoryService stock via InventoryController.java endpoints:
   * - 'add'      -> POST /api/inventory/add (+qty, increments restockedCount)
   * - 'writeoff' -> POST /api/inventory/add (-qty, leaves soldCount & restockedCount untouched)
   * - 'return'   -> POST /api/inventory/return (+stock, -soldCount, +returnedCount, restockedCount unchanged)
   * - 'deduct'   -> POST /api/inventory/deduct (seeds older Product-only rows first if missing)
   */
  const adjustInventoryStock = async (product, mode, qty) => {
    const rec = getInventoryRecord(product);
    const pid = rec.productId || product.productId || toConsistentProductId(product.name) || String(product.id);
    const pname = product.name || rec.productName || pid;
    const amount = Math.abs(Number(qty || 0));

    if (mode === 'return') {
      const res = await fetch(`${API_BASE}/api/inventory/return`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ productId: pid, productName: pname, quantity: amount }),
      });
      if (res.status === 401) {
        throw new Error('Unauthorized (401) — session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(`Inventory /return HTTP ${res.status}`);
      }
      const invJson = await res.json().catch(() => null);
      const returnedStock = invJson?.stock ?? invJson?.quantity;
      const nextStock =
        returnedStock !== undefined && returnedStock !== null && !Number.isNaN(Number(returnedStock))
          ? Math.max(0, Math.round(Number(returnedStock)))
          : Math.max(0, rec.stock + amount);
      await syncProductStock(pid, nextStock);
      return invJson;
    }

    if (mode === 'add' || mode === 'writeoff') {
      const signedQty = mode === 'writeoff' ? -amount : amount;
      const res = await fetch(`${API_BASE}/api/inventory/add`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ productId: pid, productName: pname, quantity: signedQty }),
      });
      if (res.status === 401) {
        throw new Error('Unauthorized (401) — session expired. Please sign in again.');
      }
      if (!res.ok) {
        throw new Error(`Inventory /add HTTP ${res.status}`);
      }
      const invJson = await res.json().catch(() => null);
      const returnedStock = invJson?.stock ?? invJson?.quantity;
      const nextStock =
        returnedStock !== undefined && returnedStock !== null && !Number.isNaN(Number(returnedStock))
          ? Math.max(0, Math.round(Number(returnedStock)))
          : rec.inInventory
          ? Math.max(0, rec.stock + signedQty)
          : Math.max(0, signedQty);
      await syncProductStock(pid, nextStock);
      return invJson;
    }

    // Seed InventoryService first if an older product existed only in ProductService
    if (!rec.inInventory && rec.stock > 0) {
      const seedRes = await fetch(`${API_BASE}/api/inventory/add`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({ productId: pid, productName: pname, quantity: rec.stock }),
      });
      if (!seedRes.ok) {
        throw new Error(`Inventory seed HTTP ${seedRes.status}`);
      }
    }

    const res = await fetch(`${API_BASE}/api/inventory/deduct`, {
      method: 'POST',
      headers: authHeaders(true),
      body: JSON.stringify({ productId: pid, productName: pname, quantity: amount }),
    });
    if (res.status === 401) {
      throw new Error('Unauthorized (401) — session expired. Please sign in again.');
    }
    if (!res.ok) {
      throw new Error(`Inventory /deduct HTTP ${res.status}`);
    }
    const ok = await res.json();
    if (ok === false) {
      throw new Error(`Insufficient stock in InventoryService for "${pname}".`);
    }
    await syncProductStock(pid, Math.max(0, rec.stock - amount));
    return ok;
  };

  // ---------------------------------------------------------------------------
  // Product CRUD (Add, Edit, Delete) — Persisted Directly in MySQL
  // ---------------------------------------------------------------------------
  const saveMetaMap = (nextMeta) => {
    setItemMeta(nextMeta);
    safeWriteJson(STORAGE_KEYS.META, nextMeta);
  };

  /** Counts legacy browser-only metadata, receipts, or write-offs not yet saved in MySQL. */
  const unsyncedLocalCount = useMemo(() => {
    let count = 0;
    products.forEach((p) => {
      const pid = p.productId || String(p.id);
      const local = itemMeta[pid] || itemMeta[String(p.id)] || itemMeta[toConsistentProductId(p.name)];
      if (!local) return;
      const needsBarcode = Boolean(local.barcode && !p.barcode);
      const needsCost =
        local.costPrice != null &&
        !Number.isNaN(Number(local.costPrice)) &&
        (p.costPrice === null || p.costPrice === undefined);
      const needsExpiry = Boolean(local.expiryDate && !p.expiryDate);
      const needsBatch = Boolean(local.batchCode && !p.batchCode);
      const needsCategory = Boolean(local.category && local.category !== p.category);
      if (needsBarcode || needsCost || needsExpiry || needsBatch || needsCategory) {
        count += 1;
      }
    });
    const localSales = safeReadJson(STORAGE_KEYS.SALES, []);
    localSales.forEach((s) => {
      if (s?.receiptNo && !mysqlSalesSet.has(s.receiptNo)) count += 1;
    });
    const localWriteOffs = safeReadJson(STORAGE_KEYS.WRITEOFFS, []);
    localWriteOffs.forEach((w) => {
      if (w && !mysqlWriteOffSet.has(String(w.clientId || w.id))) count += 1;
    });
    return count;
  }, [products, itemMeta, mysqlSalesSet, mysqlWriteOffSet]);

  /** One-click idempotent migration: pushes existing Chrome localStorage data into MySQL. */
  const handleMigrateLocalToMysql = async () => {
    if (!isAdmin || migratingLocal) return;
    setMigratingLocal(true);
    let syncedProducts = 0;
    let syncedReceipts = 0;
    let syncedWriteOffs = 0;
    let failures = 0;

    try {
      // 1. Push product metadata (barcode, category, costPrice, expiryDate, batchCode) to ProductService
      for (const p of products) {
        const pid = p.productId || String(p.id);
        const local = itemMeta[pid] || itemMeta[String(p.id)] || itemMeta[toConsistentProductId(p.name)];
        if (!local) continue;

        const mergedCategory = p.category || local.category || 'Electronics';
        const mergedCost =
          p.costPrice !== null && p.costPrice !== undefined
            ? Number(p.costPrice)
            : local.costPrice != null && !Number.isNaN(Number(local.costPrice))
            ? Number(local.costPrice)
            : null;
        const mergedBarcode = p.barcode || local.barcode || null;
        const mergedExpiry =
          mergedCategory === 'Cosmetics' ? p.expiryDate || local.expiryDate || null : null;
        const mergedBatch =
          mergedCategory === 'Cosmetics' ? p.batchCode || local.batchCode || null : null;

        const changed =
          mergedCategory !== p.category ||
          mergedCost !== (p.costPrice ?? null) ||
          mergedBarcode !== (p.barcode ?? null) ||
          mergedExpiry !== (p.expiryDate ?? null) ||
          mergedBatch !== (p.batchCode ?? null);

        if (!changed) continue;
        try {
          const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(pid)}`, {
            method: 'PUT',
            headers: authHeaders(true),
            body: JSON.stringify({
              name: p.name,
              price: Number(p.price || 0),
              category: mergedCategory,
              costPrice: mergedCost,
              expiryDate: mergedExpiry,
              batchCode: mergedBatch,
              barcode: mergedBarcode,
            }),
          });
          if (res.ok) syncedProducts += 1;
          else failures += 1;
        } catch {
          failures += 1;
        }
      }

      // 2. Push local receipts (oldest first so MySQL IDs stay chronological) to OrderService
      const localSales = safeReadJson(STORAGE_KEYS.SALES, []);
      const unsyncedSales = [...localSales]
        .reverse()
        .filter((s) => s?.receiptNo && !mysqlSalesSet.has(s.receiptNo));
      for (const sale of unsyncedSales) {
        try {
          const res = await fetch(`${API_BASE}/api/orders/receipts`, {
            method: 'POST',
            headers: authHeaders(true),
            body: JSON.stringify(sale),
          });
          if (res.ok) syncedReceipts += 1;
          else failures += 1;
        } catch {
          failures += 1;
        }
      }

      // 3. Push local write-offs to OrderService
      const localWriteOffs = safeReadJson(STORAGE_KEYS.WRITEOFFS, []);
      const unsyncedWriteOffs = [...localWriteOffs]
        .reverse()
        .filter((w) => w && !mysqlWriteOffSet.has(String(w.clientId || w.id)));
      for (const wo of unsyncedWriteOffs) {
        try {
          const res = await fetch(`${API_BASE}/api/orders/writeoffs`, {
            method: 'POST',
            headers: authHeaders(true),
            body: JSON.stringify({
              clientId: String(wo.clientId || wo.id),
              isoDate: wo.isoDate || '',
              timestamp: wo.timestamp || '',
              productId: wo.productId || '',
              productName: wo.productName,
              qty: Number(wo.qty || 1),
              reason: wo.reason || 'Damaged',
              costLoss: Number(wo.costLoss || 0),
              recordedBy: wo.recordedBy || username || 'Admin',
            }),
          });
          if (res.ok) syncedWriteOffs += 1;
          else failures += 1;
        } catch {
          failures += 1;
        }
      }

      await loadShopData(false);

      if (failures > 0) {
        showToast(
          `Synced ${syncedProducts} items, ${syncedReceipts} receipts, ${syncedWriteOffs} write-offs (${failures} skipped/failed).`,
          true
        );
      } else {
        // Clear legacy local caches only after a 100% clean MySQL sync
        saveMetaMap({});
        safeRemoveStorageItem(STORAGE_KEYS.SALES);
        safeRemoveStorageItem(STORAGE_KEYS.WRITEOFFS);
        showToast(
          `Migration complete! Saved ${syncedProducts} items, ${syncedReceipts} receipts, and ${syncedWriteOffs} write-offs into MySQL.`
        );
      }
    } finally {
      setMigratingLocal(false);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!isAdmin) return;

    const trimmedName = newName.trim();
    const parsedPrice = parseFloat(newPrice);
    const parsedQty = parseInt(newQty, 10);
    const parsedCost = newCostPrice.trim() === '' ? null : parseFloat(newCostPrice);
    const trimmedBarcode = newBarcode.trim();

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0 || Number.isNaN(parsedQty) || parsedQty < 0) {
      showToast('Please enter a valid item name, price, and starting quantity.', true);
      return;
    }

    if (trimmedBarcode) {
      const dup = products.find(
        (p) => normalizeName(getProductMeta(p).barcode || p.barcode) === normalizeName(trimmedBarcode)
      );
      if (dup) {
        playScanBeep('error');
        showToast(`Barcode "${trimmedBarcode}" is already registered to "${dup.name}".`, true);
        return;
      }
    }

    try {
      // Send all product fields + metadata directly to MySQL ProductService
      const prodRes = await fetch(`${API_BASE}/api/products`, {
        method: 'POST',
        headers: authHeaders(true),
        body: JSON.stringify({
          name: trimmedName,
          price: parsedPrice,
          stock: parsedQty,
          category: newCategory,
          costPrice: parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
          expiryDate: newCategory === 'Cosmetics' && newExpiryDate ? newExpiryDate : null,
          batchCode: newCategory === 'Cosmetics' && newBatchCode.trim() ? newBatchCode.trim() : null,
          barcode: trimmedBarcode || null,
        }),
      });

      if (prodRes.status === 401) {
        showToast('Unauthorized (401) — session expired. Sign in again to save.', true, {
          label: t.signInAgain,
          onClick: openReauthModal,
        });
        return;
      }

      if (prodRes.status === 409) {
        const conflict = await prodRes.json().catch(() => ({}));
        playScanBeep('error');
        showToast(conflict.error || `Barcode "${trimmedBarcode}" is already registered.`, true);
        return;
      }

      if (!prodRes.ok) {
        throw new Error(`Products HTTP ${prodRes.status}`);
      }

      const saved = await prodRes.json();
      const savedPid =
        saved.productId || toConsistentProductId(saved.name || trimmedName) || String(saved.id);

      let invFailedMsg = '';
      try {
        await adjustInventoryStock(
          { ...saved, productId: savedPid, name: saved.name || trimmedName },
          'add',
          parsedQty
        );
      } catch (invErr) {
        invFailedMsg = invErr?.message || 'Inventory sync failed';
      }

      // Reset form fields and return to dashboard
      setNewName('');
      setNewCategory('Electronics');
      setNewPrice('');
      setNewCostPrice('');
      setNewQty('1');
      setNewExpiryDate('');
      setNewBatchCode('');
      setNewBarcode('');

      playScanBeep('register');
      if (invFailedMsg) {
        showToast(
          `Saved "${trimmedName}", but inventory stock sync failed: ${invFailedMsg}. Use + Restock in Edit.`,
          true
        );
      } else {
        showToast(`Added "${trimmedName}" (${parsedQty} in stock).`);
      }

      setActivePage('main');
      setMainTab('inventory');
      await loadShopData(false);
    } catch (err) {
      showToast(`Could not add item: ${err?.message || 'Backend error'}`, true);
    }
  };

  const startEditing = (product) => {
    const pid = product.productId || String(product.id);
    const meta = getProductMeta(product);
    setEditingId(pid);
    setEditingProduct(product);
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
    setActivePage('edit-item');
    window.setTimeout(() => editNameInputRef.current?.focus(), 60);
  };

  const handleSaveEdit = async (product) => {
    const pid = product.productId || String(product.id);
    const trimmedName = editName.trim();
    const parsedPrice = parseFloat(editPrice);
    const parsedCost = editCostPrice.trim() === '' ? null : parseFloat(editCostPrice);
    const trimmedBarcode = editBarcode.trim();

    if (!trimmedName || Number.isNaN(parsedPrice) || parsedPrice < 0) {
      showToast('Please enter a valid item name and price.', true);
      return;
    }

    if (trimmedBarcode) {
      const dup = products.find((p) => {
        const otherPid = p.productId || String(p.id);
        return (
          otherPid !== pid &&
          normalizeName(getProductMeta(p).barcode || p.barcode) === normalizeName(trimmedBarcode)
        );
      });
      if (dup) {
        playScanBeep('error');
        showToast(`Barcode "${trimmedBarcode}" is already used by "${dup.name}".`, true);
        return;
      }
    }

    try {
      const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(pid)}`, {
        method: 'PUT',
        headers: authHeaders(true),
        body: JSON.stringify({
          name: trimmedName,
          price: parsedPrice,
          category: editCategory,
          costPrice: parsedCost != null && !Number.isNaN(parsedCost) ? parsedCost : null,
          expiryDate: editCategory === 'Cosmetics' && editExpiryDate ? editExpiryDate : null,
          batchCode: editCategory === 'Cosmetics' && editBatchCode.trim() ? editBatchCode.trim() : null,
          barcode: trimmedBarcode || null,
        }),
      });
      if (res.status === 401) {
        showToast('Unauthorized (401) — session expired. Refresh your login.', true, {
          label: t.signInAgain,
          onClick: openReauthModal,
        });
        return;
      }
      if (res.status === 409) {
        const conflict = await res.json().catch(() => ({}));
        playScanBeep('error');
        showToast(conflict.error || `Barcode "${trimmedBarcode}" is already in use.`, true);
        return;
      }
      if (!res.ok) {
        throw new Error(`Update HTTP ${res.status}`);
      }

      // Remove any stale legacy localStorage override for this product now that MySQL holds the truth
      if (itemMeta[pid]) {
        const updatedMeta = { ...itemMeta };
        delete updatedMeta[pid];
        saveMetaMap(updatedMeta);
      }

      setEditingId(null);
      setEditingProduct(null);
      setConfirmDeleteId(null);
      setActivePage('main');
      showToast(`Saved changes for "${trimmedName}".`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Failed to update item: ${err?.message || 'error'}`, true);
    }
  };

  const handleDeleteProduct = async (product) => {
    const pid = product.productId || String(product.id);
    if (confirmDeleteId !== pid) {
      setConfirmDeleteId(pid);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/api/products/${encodeURIComponent(pid)}`, {
        method: 'DELETE',
        headers: authHeaders(false),
      });
      if (res.status === 401) {
        showToast('Unauthorized (401) — session expired. Refresh your login.', true, {
          label: t.signInAgain,
          onClick: openReauthModal,
        });
        return;
      }
      if (!res.ok) {
        throw new Error(`Delete HTTP ${res.status}`);
      }

      // Clean up matching InventoryService row (non-fatal if absent)
      try {
        await fetch(`${API_BASE}/api/inventory/${encodeURIComponent(pid)}`, {
          method: 'DELETE',
          headers: authHeaders(false),
        });
      } catch {
        // Safe to continue if inventory row did not exist
      }

      const updatedMeta = { ...itemMeta };
      delete updatedMeta[pid];
      saveMetaMap(updatedMeta);

      setConfirmDeleteId(null);
      setEditingId(null);
      setEditingProduct(null);
      setActivePage('main');
      setCart((prev) => prev.filter((item) => item.pid !== pid));
      showToast(`Deleted "${product.name}".`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Failed to delete item: ${err?.message || 'error'}`, true);
    }
  };

  // ---------------------------------------------------------------------------
  // Restock & Damaged/Expired Write-Off Modal
  // ---------------------------------------------------------------------------
  const openStockModal = (product, mode) => {
    setStockModalProduct(product);
    setStockModalMode(mode);
    setStockModalQty(mode === 'restock' ? '10' : '1');
    setStockModalReason('Damaged');
  };

  const handleConfirmStockModal = async (e) => {
    e.preventDefault();
    if (!stockModalProduct) return;

    const qty = parseInt(stockModalQty, 10);
    if (Number.isNaN(qty) || qty <= 0) {
      showToast('Enter a quantity greater than 0.', true);
      return;
    }

    const currentStock = getInventoryRecord(stockModalProduct).stock;
    if (stockModalMode === 'writeoff' && qty > currentStock) {
      showToast(`Cannot write off ${qty}; only ${currentStock} in stock.`, true);
      return;
    }

    try {
      if (stockModalMode === 'restock') {
        await adjustInventoryStock(stockModalProduct, 'add', qty);
        showToast(`Restocked +${qty} ${stockModalProduct.name}.`);
      } else {
        const unitCost = Number(getProductMeta(stockModalProduct).costPrice || 0);
        const now = new Date();
        const entry = {
          clientId: `wo-${now.getTime()}`,
          isoDate: getLocalDateKey(now),
          timestamp: now.toLocaleString(),
          productId: stockModalProduct.productId || String(stockModalProduct.id),
          productName: stockModalProduct.name,
          qty,
          reason: stockModalReason,
          costLoss: unitCost * qty,
          recordedBy: username || 'Admin',
        };

        // Always persist write-offs straight to MySQL BEFORE deducting stock.
        // Never fall back silently to browser localStorage.
        const woRes = await fetch(`${API_BASE}/api/orders/writeoffs`, {
          method: 'POST',
          headers: authHeaders(true),
          body: JSON.stringify(entry),
        });
        if (woRes.status === 401) {
          showToast('Unauthorized (401) — session expired. Sign in again to log write-off.', true, {
            label: t.signInAgain,
            onClick: openReauthModal,
          });
          return;
        }
        if (!woRes.ok) {
          const errText = await woRes.text().catch(() => '');
          throw new Error(
            `MySQL write-off save failed (HTTP ${woRes.status})${errText ? `: ${errText}` : ''}`
          );
        }

        await adjustInventoryStock(stockModalProduct, 'writeoff', qty);
        showToast(
          `Logged write-off in MySQL: -${qty} ${stockModalProduct.name} (${stockModalReason}).`
        );
      }

      setStockModalProduct(null);
      await loadShopData(false);
    } catch (err) {
      showToast(`Stock update failed: ${err?.message || 'error'}`, true);
    }
  };

  // ---------------------------------------------------------------------------
  // Cash Cart, Held Carts, Totals & Checkout
  // ---------------------------------------------------------------------------
  const handleAddToCart = useCallback(
    (product, openCartPage = true, fromScanner = false) => {
      const pid = product.productId || String(product.id);
      const stock = getInventoryRecord(product).stock;
      const existing = cart.find((i) => i.pid === pid);
      const currentQty = existing ? existing.quantity : 0;

      if (stock <= 0 || currentQty >= stock) {
        if (fromScanner) {
          playScanBeep('error');
          setLastScannedInfo({
            code: getProductMeta(product).barcode || pid,
            status: 'error',
            message: `Out of stock (${stock})`,
          });
        }
        showToast(`Only ${stock} in stock for "${product.name}".`, true);
        return;
      }

      const nextUnits = cart.reduce((sum, i) => sum + i.quantity, 0) + 1;
      setCart((prev) => {
        const found = prev.find((i) => i.pid === pid);
        if (found) {
          return prev.map((i) => (i.pid === pid ? { ...i, quantity: i.quantity + 1 } : i));
        }
        return [
          ...prev,
          { pid, product, name: product.name, price: Number(product.price || 0), quantity: 1 },
        ];
      });

      if (fromScanner) {
        playScanBeep('success');
        setLastScannedInfo({
          code: getProductMeta(product).barcode || pid,
          status: 'ok',
          message: `+1 ${product.name}`,
        });
        showToast(`Scanned: +1 ${product.name} ($${Number(product.price || 0).toFixed(2)})`);
      } else if (openCartPage) {
        setActivePage('cart');
      } else {
        showToast(`+1 ${product.name} (${nextUnits} in cart)`, false, {
          label: t.goToCart,
          onClick: () => navigateToPage('cart'),
        });
      }
    },
    [cart, getInventoryRecord, getProductMeta, navigateToPage, playScanBeep, showToast, t.goToCart]
  );

  const handleUpdateCartQty = (pid, delta) => {
    const line = cart.find((i) => i.pid === pid);
    if (!line) return;
    const stock = getInventoryRecord(line.product).stock;
    const nextQty = line.quantity + delta;
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((i) => i.pid !== pid));
      return;
    }
    if (nextQty > stock) {
      showToast(`Only ${stock} in stock for "${line.name}".`, true);
      return;
    }
    setCart((prev) => prev.map((i) => (i.pid === pid ? { ...i, quantity: nextQty } : i)));
  };

  const handleRemoveCartItem = (pid) => {
    setCart((prev) => prev.filter((i) => i.pid !== pid));
  };

  const handleClearCart = () => {
    setCart([]);
    setDiscountValue('');
    setCashReceived('');
  };

  const handleHoldCart = () => {
    if (cart.length === 0) return;
    const entry = {
      id: `hold-${Date.now()}`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      items: cart.map((line) => ({
        pid: line.pid,
        name: line.name,
        price: line.price,
        quantity: line.quantity,
        product: line.product,
      })),
      discountType,
      discountValue,
    };
    const updated = [entry, ...heldCarts].slice(0, 10);
    setHeldCarts(updated);
    safeWriteJson(STORAGE_KEYS.HELD_CARTS, updated);
    handleClearCart();
    setActivePage('main');
    showToast(t.cartHeldToast);
  };

  const handleRestoreHeldCart = (heldId) => {
    const target = heldCarts.find((h) => h.id === heldId);
    if (!target) return;

    let nextHeld = heldCarts.filter((h) => h.id !== heldId);
    if (cart.length > 0) {
      const swapped = {
        id: `hold-${Date.now()}`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        items: cart.map((line) => ({
          pid: line.pid,
          name: line.name,
          price: line.price,
          quantity: line.quantity,
          product: line.product,
        })),
        discountType,
        discountValue,
      };
      nextHeld = [swapped, ...nextHeld].slice(0, 10);
    }

    const rehydrated = (target.items || []).map((line) => ({
      ...line,
      product: products.find((p) => (p.productId || String(p.id)) === line.pid) || line.product,
    }));
    setCart(rehydrated);
    setDiscountType(target.discountType || 'percent');
    setDiscountValue(target.discountValue || '');
    setCashReceived('');
    setHeldCarts(nextHeld);
    safeWriteJson(STORAGE_KEYS.HELD_CARTS, nextHeld);
    setActivePage('cart');
    showToast(t.cartRestoredToast);
  };

  const handleDiscardHeldCart = (heldId) => {
    const nextHeld = heldCarts.filter((h) => h.id !== heldId);
    setHeldCarts(nextHeld);
    safeWriteJson(STORAGE_KEYS.HELD_CARTS, nextHeld);
  };

  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const rawDisc = parseFloat(discountValue);
    let discountAmount = 0;
    if (!Number.isNaN(rawDisc) && rawDisc > 0) {
      discountAmount =
        discountType === 'percent' ? subtotal * (Math.min(rawDisc, 100) / 100) : rawDisc;
    }
    discountAmount = Math.min(discountAmount, subtotal);
    const finalTotal = Math.max(0, subtotal - discountAmount);
    const trimmedCash = cashReceived.trim();
    const paidNum = parseFloat(trimmedCash);
    const hasTypedCash = trimmedCash !== '' && !Number.isNaN(paidNum);
    const paid = hasTypedCash ? Math.max(0, paidNum) : 0;
    const isShort = hasTypedCash && paid < finalTotal;
    const amountOwed = isShort ? Math.max(0, finalTotal - paid) : 0;
    const changeDue = hasTypedCash ? Math.max(0, paid - finalTotal) : 0;
    const totalUnits = cart.reduce((sum, item) => sum + item.quantity, 0);
    return {
      subtotal,
      discountAmount,
      finalTotal,
      paid,
      hasTypedCash,
      isShort,
      amountOwed,
      changeDue,
      totalUnits,
    };
  }, [cart, discountType, discountValue, cashReceived]);

  const handleCompleteCartCheckout = async () => {
    if (cart.length === 0) return;
    if (cartTotals.isShort) {
      showToast(`${t.stillOwes}: $${cartTotals.amountOwed.toFixed(2)}`, true);
      return;
    }

    try {
      const deductedItems = [];
      for (const line of cart) {
        await adjustInventoryStock(line.product, 'deduct', line.quantity);
        const meta = getProductMeta(line.product);
        deductedItems.push({
          pid: line.pid,
          name: line.name,
          quantity: line.quantity,
          price: line.price,
          costPrice:
            meta.costPrice != null && !Number.isNaN(Number(meta.costPrice))
              ? Number(meta.costPrice)
              : null,
          category: getCategory(line.product),
        });
      }

      const now = new Date();
      const sale = {
        receiptNo: `S-${now.getTime().toString().slice(-6)}`,
        timestamp: now.toISOString(),
        localDate: getLocalDateKey(now),
        displayTime: now.toLocaleString(),
        cashier: username,
        items: deductedItems,
        subtotal: cartTotals.subtotal,
        discount: cartTotals.discountAmount,
        total: cartTotals.finalTotal,
        cashReceived: cartTotals.hasTypedCash ? cartTotals.paid : cartTotals.finalTotal,
        change: cartTotals.hasTypedCash ? cartTotals.changeDue : 0,
        voided: false,
      };

      // Save full cash receipt permanently into MySQL via OrderService
      let savedToMysql = false;
      try {
        const orderRes = await fetch(`${API_BASE}/api/orders/receipts`, {
          method: 'POST',
          headers: authHeaders(true),
          body: JSON.stringify(sale),
        });
        savedToMysql = orderRes.ok;
      } catch {
        savedToMysql = false;
      }

      if (!savedToMysql) {
        const nextSales = [sale, ...salesHistory].slice(0, 300);
        setSalesHistory(nextSales);
        safeWriteJson(STORAGE_KEYS.SALES, nextSales);
      }

      handleClearCart();
      setActivePage('main');
      setLastCompletedSale(sale);
      setPrintMode('receipt');
      setShowReceiptModal(true);
      showToast(
        savedToMysql
          ? `Sale ${sale.receiptNo} saved to MySQL ($${sale.total.toFixed(2)}).`
          : `Sale ${sale.receiptNo} completed ($${sale.total.toFixed(2)}), cached locally — click Sync Local → MySQL once OrderService is rebuilt.`,
        !savedToMysql
      );
      await loadShopData(false);
    } catch (err) {
      showToast(`Checkout failed: ${err?.message || 'Backend error'}`, true);
    }
  };

  const handleVoidSale = async (sale) => {
    if (!isAdmin || sale.voided) return;
    try {
      for (const si of sale.items || []) {
        const match = products.find(
          (p) => (p.productId || String(p.id)) === si.pid || normalizeName(p.name) === normalizeName(si.name)
        );
        if (match) {
          await adjustInventoryStock(match, 'return', si.quantity);
        }
      }

      // Persist voided=true in MySQL OrderService (fall back to updating local cache if unmigrated)
      try {
        await fetch(
          `${API_BASE}/api/orders/receipts/${encodeURIComponent(sale.receiptNo)}/void`,
          {
            method: 'POST',
            headers: authHeaders(false),
          }
        );
      } catch {
        // Non-fatal if receipt only existed in localStorage
      }

      const localSales = safeReadJson(STORAGE_KEYS.SALES, []);
      if (localSales.some((s) => s.receiptNo === sale.receiptNo)) {
        safeWriteJson(
          STORAGE_KEYS.SALES,
          localSales.map((s) => (s.receiptNo === sale.receiptNo ? { ...s, voided: true } : s))
        );
      }

      showToast(`Voided receipt ${sale.receiptNo} and restored stock.`);
      await loadShopData(false);
    } catch (err) {
      showToast(`Failed to void sale: ${err?.message || 'error'}`, true);
    }
  };

  // ---------------------------------------------------------------------------
  // Barcode Processing (HID Wedge, Manual Entry, & Camera)
  // ---------------------------------------------------------------------------
  const processScannedBarcode = useCallback(
    (rawCode) => {
      const code = String(rawCode || '').trim();
      if (!code) return;

      const matchedProduct = findProductBySmartBarcode(
        products,
        code,
        (p) => getProductMeta(p).barcode || p.barcode
      );

      // Context-aware mode: auto-register while on Add Item or Edit Item page
      const isRegisterContext =
        isAdmin && (activePage === 'add-item' || activePage === 'edit-item' || editingId !== null);

      if (isRegisterContext) {
        if (editingId) {
          const matchedPid = matchedProduct
            ? matchedProduct.productId || String(matchedProduct.id)
            : null;
          const conflict = Boolean(matchedProduct && matchedPid !== editingId);
          setEditBarcode(code);
          playScanBeep(conflict ? 'error' : 'register');
          setLastScannedInfo({
            code,
            status: conflict ? 'error' : 'ok',
            message: conflict ? `In use by ${matchedProduct.name}` : 'Assigned to edit item',
          });
          showToast(
            conflict
              ? `Warning: "${code}" is already used by "${matchedProduct.name}".`
              : `Barcode "${code}" placed in Edit Item — click ${t.saveChanges}!`,
            conflict
          );
          return;
        }

        setNewBarcode(code);
        if (matchedProduct) {
          playScanBeep('error');
          setLastScannedInfo({
            code,
            status: 'error',
            message: `Exists: ${matchedProduct.name}`,
          });
          showToast(`Barcode "${code}" is already registered to "${matchedProduct.name}".`, true);
        } else {
          playScanBeep('register');
          setLastScannedInfo({
            code,
            status: 'ok',
            message: 'Ready to register',
          });
          showToast(`Barcode "${code}" captured — enter item details and click ${t.addItemBtn}.`);
          if (!newName.trim()) {
            window.setTimeout(() => newNameInputRef.current?.focus(), 40);
          }
        }
        return;
      }

      // Checkout context: add matched item straight to Cash Cart
      if (!matchedProduct) {
        playScanBeep('error');
        setLastScannedInfo({ code, status: 'error', message: 'Not found' });
        if (isAdmin) {
          setNewBarcode(code);
          setActivePage('add-item');
          showToast(`Unknown barcode "${code}" — prefilled in Add Item so you can register it!`, true);
          window.setTimeout(() => newNameInputRef.current?.focus(), 60);
        } else {
          showToast(`Barcode "${code}" not found. Ask an Admin to register it.`, true);
        }
        return;
      }

      handleAddToCart(matchedProduct, false, true);
    },
    [
      activePage,
      editingId,
      getProductMeta,
      handleAddToCart,
      isAdmin,
      newName,
      playScanBeep,
      products,
      showToast,
      t.addItemBtn,
      t.saveChanges,
    ]
  );

  useEffect(() => {
    processScannedBarcodeRef.current = processScannedBarcode;
  }, [processScannedBarcode]);

  const handleManualBarcodeSubmit = (e) => {
    e.preventDefault();
    const code = manualBarcode.trim();
    if (!code) return;
    setManualBarcode('');
    processScannedBarcode(code);
  };

  // Global USB / Bluetooth HID scanner listener + Esc & / shortcuts
  useEffect(() => {
    if (!token) return undefined;

    const handleGlobalKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (showReauthModal) {
          setShowReauthModal(false);
          return;
        }
        if (showCameraModal) {
          setShowCameraModal(false);
          return;
        }
        if (stockModalProduct) {
          setStockModalProduct(null);
          return;
        }
        if (showReceiptModal) {
          setShowReceiptModal(false);
          return;
        }
        if (showLowStockModal) {
          setShowLowStockModal(false);
          return;
        }
        if (showUserHintsModal) {
          setShowUserHintsModal(false);
          return;
        }
        if (activePage !== 'main') {
          navigateToPage('main');
        }
        return;
      }

      if (
        showReauthModal ||
        showUserHintsModal ||
        stockModalProduct ||
        showCameraModal ||
        showReceiptModal ||
        showLowStockModal
      ) {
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

      // Shortcut: '/' focuses the inventory search box
      if (e.key === '/' && now - buf.lastTime > 120) {
        e.preventDefault();
        navigateToPage('main');
        setMainTab('inventory');
        window.setTimeout(() => searchInputRef.current?.focus(), 40);
        return;
      }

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
  }, [
    token,
    activePage,
    navigateToPage,
    showReauthModal,
    showUserHintsModal,
    stockModalProduct,
    showCameraModal,
    showReceiptModal,
    showLowStockModal,
  ]);

  // Camera BarcodeDetector lifecycle (stops stream cleanly on close)
  useEffect(() => {
    if (!showCameraModal) return undefined;

    let cancelled = false;
    let stream = null;
    let rafId = null;
    let lastCode = '';
    let lastAt = 0;

    const startCamera = async () => {
      setCameraError('');
      if (typeof window.BarcodeDetector !== 'function') {
        setCameraError(t.cameraUnsupported);
        return;
      }
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(t.cameraUnsupported);
        return;
      }
      try {
        const detector = new window.BarcodeDetector({ formats: BARCODE_FORMATS });
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        const video = cameraVideoRef.current;
        if (!video) return;
        video.srcObject = stream;
        await video.play();

        const scanFrame = async () => {
          if (cancelled) return;
          if (video.readyState >= 2) {
            try {
              const found = await detector.detect(video);
              if (found && found.length > 0 && found[0].rawValue) {
                const value = String(found[0].rawValue).trim();
                const now = Date.now();
                if (value && (value !== lastCode || now - lastAt > 1400)) {
                  lastCode = value;
                  lastAt = now;
                  setShowCameraModal(false);
                  processScannedBarcodeRef.current?.(value);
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
        setCameraError(`Could not open camera: ${err?.message || 'Permission denied'}`);
      }
    };

    startCamera();

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach((track) => track.stop());
    };
  }, [showCameraModal, t.cameraUnsupported]);

  // ---------------------------------------------------------------------------
  // Memoized Counts, Filtering, Sorting & Profit Report Calculations
  // ---------------------------------------------------------------------------
  const categoryCounts = useMemo(() => {
    let electronics = 0;
    let cosmetics = 0;
    let lowStock = 0;
    let expiring = 0;
    products.forEach((p) => {
      if (getCategory(p) === 'Cosmetics') cosmetics += 1;
      else electronics += 1;
      if (getInventoryRecord(p).stock <= 3) lowStock += 1;
      const st = getExpiryStatus(getProductMeta(p).expiryDate).status;
      if (st === 'soon' || st === 'expired') expiring += 1;
    });
    return { all: products.length, electronics, cosmetics, lowStock, expiring };
  }, [products, getCategory, getInventoryRecord, getProductMeta]);

  const filteredProducts = useMemo(() => {
    const base = products.filter((p) => {
      const cat = getCategory(p);
      const stock = getInventoryRecord(p).stock;
      const meta = getProductMeta(p);
      const expiry = getExpiryStatus(meta.expiryDate);

      if (activeCategory === 'Electronics' && cat !== 'Electronics') return false;
      if (activeCategory === 'Cosmetics' && cat !== 'Cosmetics') return false;
      if (activeCategory === 'LowStock' && stock > 3) return false;
      if (activeCategory === 'Expiring' && expiry.status !== 'soon' && expiry.status !== 'expired') {
        return false;
      }

      if (searchTerm.trim()) {
        const q = normalizeName(searchTerm);
        const batch = normalizeName(meta.batchCode);
        const barcode = normalizeName(meta.barcode || p.barcode);
        if (!normalizeName(p.name).includes(q) && !batch.includes(q) && !barcode.includes(q)) {
          return false;
        }
      }
      return true;
    });

    return [...base].sort((a, b) => {
      if (sortBy === 'stock-asc') {
        const diff = getInventoryRecord(a).stock - getInventoryRecord(b).stock;
        return diff !== 0 ? diff : String(a.name || '').localeCompare(String(b.name || ''));
      }
      if (sortBy === 'price-desc') {
        const diff = Number(b.price || 0) - Number(a.price || 0);
        return diff !== 0 ? diff : String(a.name || '').localeCompare(String(b.name || ''));
      }
      if (sortBy === 'expiry-asc') {
        const ea = getProductMeta(a).expiryDate || '9999-12-31';
        const eb = getProductMeta(b).expiryDate || '9999-12-31';
        const diff = ea.localeCompare(eb);
        return diff !== 0 ? diff : String(a.name || '').localeCompare(String(b.name || ''));
      }
      return String(a.name || '').localeCompare(String(b.name || ''));
    });
  }, [products, activeCategory, searchTerm, sortBy, getCategory, getInventoryRecord, getProductMeta]);

  const dashboardStats = useMemo(() => {
    const todayKey = getLocalDateKey();
    const todaysSales = salesHistory.filter((s) => {
      if (s.voided) return false;
      if (s.localDate) return s.localDate === todayKey;
      return String(s.timestamp || '').startsWith(todayKey);
    });
    const cashTotal = todaysSales.reduce((sum, s) => sum + Number(s.total || 0), 0);
    const lowStockItems = products.filter((p) => getInventoryRecord(p).stock <= 3);
    const expiryAlertCount = products.filter((p) => {
      const st = getExpiryStatus(getProductMeta(p).expiryDate).status;
      return st === 'soon' || st === 'expired';
    }).length;
    return { cashTotal, lowStockItems, expiryAlertCount };
  }, [salesHistory, products, getInventoryRecord, getProductMeta]);

  const profitReport = useMemo(() => {
    const todayKey = getLocalDateKey();
    const scopedSales = salesHistory.filter((s) => {
      if (s.voided) return false;
      if (profitScope === 'today') {
        if (s.localDate) return s.localDate === todayKey;
        return String(s.timestamp || '').startsWith(todayKey);
      }
      return true;
    });

    const rows = scopedSales.map((s) => {
      let cogs = 0;
      let missingCost = false;
      (s.items || []).forEach((line) => {
        let unitCost = line.costPrice;
        if (unitCost == null || Number.isNaN(Number(unitCost))) {
          const match = products.find(
            (p) => (p.productId || String(p.id)) === line.pid || normalizeName(p.name) === normalizeName(line.name)
          );
          const fallbackCost = match ? getProductMeta(match).costPrice : null;
          unitCost = fallbackCost != null && !Number.isNaN(Number(fallbackCost)) ? Number(fallbackCost) : null;
        }
        if (unitCost == null) {
          missingCost = true;
        } else {
          cogs += Number(unitCost) * Number(line.quantity || 0);
        }
      });
      const revenue = Number(s.total || 0);
      return {
        receiptNo: s.receiptNo,
        displayTime: s.displayTime,
        itemsLabel: (s.items || []).map((i) => `${i.quantity}x ${i.name}`).join(', '),
        revenue,
        cogs,
        profit: revenue - cogs,
        missingCost,
      };
    });

    const revenue = rows.reduce((sum, r) => sum + r.revenue, 0);
    const cogs = rows.reduce((sum, r) => sum + r.cogs, 0);
    const netProfit = revenue - cogs;
    const marginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;

    const scopedWriteOffs = writeOffLog.filter((w) => {
      if (profitScope === 'today') {
        if (w.isoDate) return w.isoDate === todayKey;
        return String(w.timestamp || '').includes(todayKey);
      }
      return true;
    });
    const writeOffLoss = scopedWriteOffs.reduce((sum, w) => sum + Number(w.costLoss || 0), 0);

    return { rows, revenue, cogs, netProfit, marginPct, writeOffLoss };
  }, [salesHistory, writeOffLog, profitScope, products, getProductMeta]);

  // ---------------------------------------------------------------------------
  // Print & Copy Helpers
  // ---------------------------------------------------------------------------
  const handleCopyLowStock = async () => {
    const lines = [
      `${t.shopTitle} — ${t.lowStockList} (${new Date().toLocaleDateString()})`,
      '----------------------------------------',
    ];
    let totalEst = 0;
    dashboardStats.lowStockItems.forEach((p) => {
      const cur = getInventoryRecord(p).stock;
      const buyQty = Math.max(5 - cur, 5);
      const cost = Number(getProductMeta(p).costPrice || 0);
      const est = cost * buyQty;
      totalEst += est;
      lines.push(
        `${p.name} | ${t.colInStock}: ${cur} | ${t.colBuyQty}: ${buyQty}${cost > 0 ? ` | $${est.toFixed(2)}` : ''}`
      );
    });
    if (totalEst > 0) {
      lines.push('----------------------------------------');
      lines.push(`${t.colEstCost}: $${totalEst.toFixed(2)}`);
    }
    const ok = await copyTextSafely(lines.join('\n'));
    showToast(ok ? t.listCopiedToast : 'Could not copy automatically — use Print List.', !ok);
  };

  const triggerPrintReceipt = () => {
    setPrintMode('receipt');
    window.setTimeout(() => window.print(), 60);
  };

  const triggerPrintLowStock = () => {
    setPrintMode('lowstock');
    window.setTimeout(() => window.print(), 60);
  };

  const renderProfitPreview = (priceStr, costStr) => {
    const stats = getUnitProfitStats(priceStr, costStr);
    if (!stats) {
      return <div className="profit-preview profit-preview--neutral">{t.costBlankHint}</div>;
    }
    const sign = stats.profit >= 0 ? '+' : '-';
    return (
      <div className={`profit-preview ${stats.isLoss ? 'profit-preview--loss' : ''}`}>
        {stats.isLoss ? t.lossPerUnit : t.profitPerUnit}: {sign}$
        {Math.abs(stats.profit).toFixed(2)} ({stats.margin.toFixed(1)}% {t.marginWord})
      </div>
    );
  };

  const renderReceiptBody = (sale) => {
    const hasElectronics = (sale.items || []).some((i) => i.category === 'Electronics');
    const hasCosmetics = (sale.items || []).some((i) => i.category === 'Cosmetics');
    return (
      <div className="receipt-box">
        <div className="receipt-center">
          <strong style={{ fontSize: 15 }}>{t.shopTitle.toUpperCase()}</strong>
          <br />
          <span>{t.brandPill}</span>
          <br />
          <span>
            {t.receipt}: {sale.receiptNo}
          </span>
          <br />
          <span>{sale.displayTime}</span>
          <br />
          <span>
            {t.staff}: {sale.cashier}
          </span>
        </div>
        <div className="receipt-divider" />
        {(sale.items || []).map((i, idx) => (
          <div className="receipt-line" key={`${i.pid || i.name}-${idx}`}>
            <span>
              {i.quantity}x {i.name}
            </span>
            <span>${(Number(i.price || 0) * Number(i.quantity || 0)).toFixed(2)}</span>
          </div>
        ))}
        <div className="receipt-divider" />
        <div className="receipt-line">
          <span>{t.subtotal}</span>
          <span>${Number(sale.subtotal || 0).toFixed(2)}</span>
        </div>
        {Number(sale.discount || 0) > 0 && (
          <div className="receipt-line">
            <span>{t.discount}</span>
            <span>-${Number(sale.discount).toFixed(2)}</span>
          </div>
        )}
        <div className="receipt-line">
          <strong>{t.total.toUpperCase()}</strong>
          <strong>${Number(sale.total || 0).toFixed(2)}</strong>
        </div>
        <div className="receipt-line">
          <span>{t.cashReceived}</span>
          <span>${Number(sale.cashReceived || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-line">
          <span>{t.changeDue}</span>
          <span>${Number(sale.change || 0).toFixed(2)}</span>
        </div>
        <div className="receipt-divider" />
        <div className="receipt-note">
          {hasElectronics && (
            <div>{t.receiptElectronicsNote}</div>
          )}
          {hasCosmetics && (
            <div>{t.receiptCosmeticsNote}</div>
          )}
          <div style={{ marginTop: 4 }}>Thank you for shopping at {t.shopTitle}!</div>
        </div>
      </div>
    );
  };

  // ===========================================================================
  // RENDER: LOGIN SCREEN (When Signed Out)
  // ===========================================================================
  if (!token) {
    return (
      <>
        <style>{APP_STYLES}</style>
        <div className="login-page">
          <SplitElectronicsCosmeticsBg />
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
                className={`btn-filter ${loginRoleTab === 'admin' ? 'active' : ''}`}
                onClick={() => {
                  setLoginRoleTab('admin');
                  setLoginUser(getLocalUserHints().adminUsername || 'Fridom');
                  setLoginPass('');
                  setLoginError('');
                }}
              >
                {t.admin}
              </button>
              <button
                type="button"
                className={`btn-filter ${loginRoleTab === 'employee' ? 'active' : ''}`}
                onClick={() => {
                  setLoginRoleTab('employee');
                  setLoginUser(getLocalUserHints().employeeUsername || 'employee');
                  setLoginPass('');
                  setLoginError('');
                }}
              >
                {t.employee}
              </button>
            </div>

            {loginError && <div className="error-banner" style={{ marginBottom: 0 }}>{loginError}</div>}

            <label className="field-label" htmlFor="login-username">
              {t.username}
            </label>
            <input
              id="login-username"
              className="input input-full"
              type="text"
              autoComplete="username"
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              required
            />

            <label className="field-label" htmlFor="login-password">
              {t.password}
            </label>
            <input
              id="login-password"
              className="input input-full"
              type="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              autoFocus
              required
            />

            <button
              type="submit"
              className="btn btn-primary btn-full"
              style={{ marginTop: 6 }}
              disabled={loginLoading}
            >
              {loginLoading ? t.signingIn : t.signIn}
            </button>

            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              style={{
                marginTop: 10,
                background: 'transparent',
                border: 'none',
                color: '#2563eb',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
                alignSelf: 'center',
                textDecoration: 'underline',
              }}
            >
              Forgot Password?
            </button>

            <div className="login-footer-note">
              <span>{t.offlineReady}</span>
              <span>{t.mysqlSync}</span>
            </div>
            <div className="login-copyright">{t.copyright}</div>
          </form>

          {showForgotModal && (
            <ChangePasswordModal
              isOpen={showForgotModal}
              apiBase={API_BASE}
              mode="forgot"
              onClose={() => setShowForgotModal(false)}
            />
          )}
        </div>
      </>
    );
  }

  // ===========================================================================
  // RENDER: MAIN SHOP DASHBOARD & DEDICATED SUBPAGES
  // ===========================================================================
  const activeEditProduct =
    activePage === 'edit-item'
      ? products.find((p) => (p.productId || String(p.id)) === editingId) || editingProduct
      : null;

  return (
    <>
      <style>{APP_STYLES}</style>
      <div className="shop-page">
        <div className="shop-container">
          {/* Header: strictly account & utility controls (no duplicate Add/Cart buttons) */}
          <header className="shop-header">
            <div>
              <h1 className="shop-title">{t.shopTitle}</h1>
              <p className="shop-subtitle">
                {t.staff}: <strong>{username}</strong> ({isAdmin ? t.admin : t.employee})
              </p>
            </div>
            <div className="header-actions">
              {sessionMinsLeft !== null && sessionMinsLeft <= 5 && (
                <button
                  type="button"
                  className={`session-pill ${sessionMinsLeft <= 0 ? 'session-pill--expired' : ''}`}
                  onClick={openReauthModal}
                >
                  {sessionMinsLeft <= 0
                    ? t.sessionExpired
                    : `${t.sessionExpiresIn} ${sessionMinsLeft} ${t.minUnit}`}
                </button>
              )}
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
              {isAdmin && unsyncedLocalCount > 0 && (
                <button
                  type="button"
                  className="btn btn-sm btn-success"
                  disabled={migratingLocal}
                  onClick={handleMigrateLocalToMysql}
                >
                  {migratingLocal
                    ? t.syncingLocal
                    : `${t.syncLocalBtn} (${unsyncedLocalCount})`}
                </button>
              )}
              {isAdmin && (
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => {
                    const hints = getLocalUserHints();
                    setHintAdminUser(hints.adminUsername);
                    setHintEmpUser(hints.employeeUsername);
                    setShowUserHintsModal(true);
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

          {/* Sticky Prominent Top Action Bar */}
          <div className="top-action-bar">
            {activePage !== 'main' && (
              <button
                type="button"
                className="btn btn-secondary btn-top-action"
                onClick={() => navigateToPage('main')}
              >
                {t.backToShop}
              </button>
            )}
            {isAdmin && activePage !== 'add-item' && (
              <button
                type="button"
                className="btn btn-primary btn-top-action"
                onClick={() => {
                  navigateToPage('add-item');
                  window.setTimeout(() => newNameInputRef.current?.focus(), 60);
                }}
              >
                {t.addItemBtn}
              </button>
            )}
            {activePage !== 'cart' && (
              <button
                type="button"
                className={`btn btn-success btn-top-action ${cartPulse ? 'btn-cart-pulse' : ''}`}
                onClick={() => navigateToPage('cart')}
              >
                {t.addToCartTop} ({cartTotals.totalUnits})
              </button>
            )}
            {heldCarts.length > 0 && activePage !== 'cart' && (
              <button
                type="button"
                className="btn btn-warning btn-top-action"
                onClick={() => handleRestoreHeldCart(heldCarts[0].id)}
              >
                {t.heldCarts} ({heldCarts.length})
              </button>
            )}
          </div>

          {/* 30-Minute JWT Session Timeout Warning Banner */}
          {sessionMinsLeft !== null && sessionMinsLeft <= 5 && (
            <div
              className={`session-banner ${sessionMinsLeft <= 0 ? 'session-banner--expired' : ''}`}
            >
              <span>
                {sessionMinsLeft <= 0
                  ? `${t.sessionExpired} — ${t.reauthSubtitle}`
                  : `${t.sessionExpiresIn} ${sessionMinsLeft} ${t.minUnit}. ${t.reauthSubtitle}`}
              </span>
              <button type="button" className="btn btn-sm btn-primary" onClick={openReauthModal}>
                {t.signInAgain}
              </button>
            </div>
          )}

          {isOfflineSession && <div className="error-banner">{t.offlineBanner}</div>}

          {toast && (
            <div
              className={`${toast.isError ? 'error-banner' : 'toast'} toast-with-action`}
              role="status"
            >
              <span>{toast.message}</span>
              {toast.action && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => {
                    const fn = toast.action.onClick;
                    setToast(null);
                    fn();
                  }}
                >
                  {toast.action.label}
                </button>
              )}
            </div>
          )}

          {/* Parked / Held Carts Strip */}
          {heldCarts.length > 0 && (
            <div className="held-carts-bar">
              <strong>{t.heldCarts}:</strong>
              {heldCarts.map((hc) => {
                const count = (hc.items || []).reduce((s, i) => s + i.quantity, 0);
                return (
                  <span key={hc.id} className="held-cart-chip">
                    <span>
                      {hc.time} · {count} {t.itemsWord}
                    </span>
                    <button
                      type="button"
                      className="btn btn-sm btn-success"
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => handleRestoreHeldCart(hc.id)}
                    >
                      {t.restoreCart}
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      style={{ padding: '3px 7px', fontSize: 11 }}
                      onClick={() => handleDiscardHeldCart(hc.id)}
                    >
                      {t.discardCart}
                    </button>
                  </span>
                );
              })}
            </div>
          )}

          {/* ================================================================= */}
          {/* PAGE 1: DEDICATED ADD NEW ITEM PAGE (Admin)                       */}
          {/* ================================================================= */}
          {activePage === 'add-item' && isAdmin && (
            <section className="subpage-card" aria-label={t.addNewItemTitle}>
              <div className="subpage-header">
                <div>
                  <h2 className="subpage-title">{t.addNewItemTitle}</h2>
                  <p className="subpage-subtitle">{t.addNewItemSubtitle}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigateToPage('main')}
                >
                  {t.backToShop}
                </button>
              </div>

              <form onSubmit={handleAddItem}>
                <div className="form-grid">
                  <div className="form-field form-field--full">
                    <label className="field-label" htmlFor="add-item-name">
                      {t.itemNamePlaceholder} *
                    </label>
                    <input
                      id="add-item-name"
                      ref={newNameInputRef}
                      className="input input-full"
                      type="text"
                      placeholder="e.g., USB-C Fast Charger or Rose Perfume"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      autoFocus
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="add-item-category">
                      {t.categoryLabel} *
                    </label>
                    <select
                      id="add-item-category"
                      className="select input-full"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                    >
                      <option value="Electronics">{t.electronics}</option>
                      <option value="Cosmetics">{t.cosmetics}</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="add-item-price">
                      {t.pricePlaceholder} *
                    </label>
                    <input
                      id="add-item-price"
                      className="input input-full"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={newPrice}
                      onChange={(e) => setNewPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="add-item-cost">
                      {t.costPlaceholder} ({t.optionalLabel})
                    </label>
                    <input
                      id="add-item-cost"
                      className="input input-full"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={newCostPrice}
                      onChange={(e) => setNewCostPrice(e.target.value)}
                    />
                    {renderProfitPreview(newPrice, newCostPrice)}
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="add-item-qty">
                      {t.startingQtyLabel} *
                    </label>
                    <input
                      id="add-item-qty"
                      className="input input-full"
                      type="number"
                      min="0"
                      step="1"
                      placeholder="1"
                      value={newQty}
                      onChange={(e) => setNewQty(e.target.value)}
                      required
                    />
                  </div>

                  {newCategory === 'Cosmetics' && (
                    <>
                      <div className="form-field">
                        <label className="field-label" htmlFor="add-item-expiry">
                          {t.expiryDateLabel} ({t.optionalLabel})
                        </label>
                        <input
                          id="add-item-expiry"
                          className="input input-full"
                          type="date"
                          value={newExpiryDate}
                          onChange={(e) => setNewExpiryDate(e.target.value)}
                        />
                      </div>

                      <div className="form-field">
                        <label className="field-label" htmlFor="add-item-batch">
                          {t.batchPlaceholder} ({t.optionalLabel})
                        </label>
                        <input
                          id="add-item-batch"
                          className="input input-full"
                          type="text"
                          placeholder="e.g., B-104"
                          value={newBatchCode}
                          onChange={(e) => setNewBatchCode(e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div className="form-field form-field--full">
                    <label className="field-label" htmlFor="add-item-barcode">
                      {t.barcodePlaceholder}
                    </label>
                    <div className="barcode-input-row">
                      <input
                        id="add-item-barcode"
                        ref={newBarcodeInputRef}
                        data-barcode-field="true"
                        className="input"
                        type="text"
                        placeholder={t.scanInputPlaceholder}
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
                      <button
                        type="button"
                        className="btn btn-scanner-tool"
                        onClick={() => setShowCameraModal(true)}
                      >
                        {t.cameraScan}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="subpage-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigateToPage('main')}
                  >
                    {t.cancel}
                  </button>
                  <button type="submit" className="btn btn-primary">
                    {t.addItemBtn}
                  </button>
                </div>
              </form>
            </section>
          )}

          {/* ================================================================= */}
          {/* PAGE 2: DEDICATED EDIT ITEM PAGE (Admin)                          */}
          {/* ================================================================= */}
          {activePage === 'edit-item' && isAdmin && activeEditProduct && (
            <section className="subpage-card" aria-label={t.editItemTitle}>
              <div className="subpage-header">
                <div>
                  <h2 className="subpage-title">
                    {t.editItemTitle}: {activeEditProduct.name}
                  </h2>
                  <p className="subpage-subtitle">{t.editItemSubtitle}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => navigateToPage('main')}
                >
                  {t.backToShop}
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveEdit(activeEditProduct);
                }}
              >
                <div className="form-grid">
                  <div className="form-field form-field--full">
                    <label className="field-label" htmlFor="edit-item-name">
                      {t.itemNamePlaceholder} *
                    </label>
                    <input
                      id="edit-item-name"
                      ref={editNameInputRef}
                      className="input input-full"
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="edit-item-category">
                      {t.categoryLabel} *
                    </label>
                    <select
                      id="edit-item-category"
                      className="select input-full"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                    >
                      <option value="Electronics">{t.electronics}</option>
                      <option value="Cosmetics">{t.cosmetics}</option>
                    </select>
                  </div>

                  <div className="form-field">
                    <label className="field-label" htmlFor="edit-item-price">
                      {t.pricePlaceholder} *
                    </label>
                    <input
                      id="edit-item-price"
                      className="input input-full"
                      type="number"
                      step="0.01"
                      min="0"
                      value={editPrice}
                      onChange={(e) => setEditPrice(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-field form-field--full">
                    <label className="field-label" htmlFor="edit-item-cost">
                      {t.costPlaceholder} ({t.optionalLabel})
                    </label>
                    <input
                      id="edit-item-cost"
                      className="input input-full"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={editCostPrice}
                      onChange={(e) => setEditCostPrice(e.target.value)}
                    />
                    {renderProfitPreview(editPrice, editCostPrice)}
                  </div>

                  {editCategory === 'Cosmetics' && (
                    <>
                      <div className="form-field">
                        <label className="field-label" htmlFor="edit-item-expiry">
                          {t.expiryDateLabel} ({t.optionalLabel})
                        </label>
                        <input
                          id="edit-item-expiry"
                          className="input input-full"
                          type="date"
                          value={editExpiryDate}
                          onChange={(e) => setEditExpiryDate(e.target.value)}
                        />
                      </div>

                      <div className="form-field">
                        <label className="field-label" htmlFor="edit-item-batch">
                          {t.batchPlaceholder} ({t.optionalLabel})
                        </label>
                        <input
                          id="edit-item-batch"
                          className="input input-full"
                          type="text"
                          value={editBatchCode}
                          onChange={(e) => setEditBatchCode(e.target.value)}
                        />
                      </div>
                    </>
                  )}

                  <div className="form-field form-field--full">
                    <label className="field-label" htmlFor="edit-item-barcode">
                      {t.barcodePlaceholder}
                    </label>
                    <div className="barcode-input-row">
                      <input
                        id="edit-item-barcode"
                        ref={editBarcodeInputRef}
                        data-barcode-field="true"
                        className="input"
                        type="text"
                        placeholder={t.scanInputPlaceholder}
                        value={editBarcode}
                        onChange={(e) => setEditBarcode(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            playScanBeep('register');
                            showToast(
                              `Barcode "${e.currentTarget.value.trim()}" ready — click ${t.saveChanges}.`
                            );
                          }
                        }}
                      />
                      <button
                        type="button"
                        className="btn btn-scanner-tool"
                        onClick={() => setShowCameraModal(true)}
                      >
                        {t.cameraScan}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="subpage-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => navigateToPage('main')}
                  >
                    {t.cancel}
                  </button>
                  <button type="submit" className="btn btn-success">
                    {t.saveChanges}
                  </button>
                </div>
              </form>

              <div className="edit-extra-grid">
                <div className="stock-actions-card">
                  <h3 className="section-title" style={{ marginBottom: 0 }}>
                    {t.stockActionsTitle}
                  </h3>
                  <div className="shop-subtitle">
                    {t.currentStockLabel}:{' '}
                    <strong style={{ fontSize: 16 }}>
                      {getInventoryRecord(activeEditProduct).stock}
                    </strong>
                  </div>
                  <div className="action-group">
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={() => openStockModal(activeEditProduct, 'restock')}
                    >
                      {t.restock}
                    </button>
                    <button
                      type="button"
                      className="btn btn-warning"
                      onClick={() => openStockModal(activeEditProduct, 'writeoff')}
                    >
                      {t.writeOff}
                    </button>
                  </div>
                </div>

                <div className="danger-zone-card">
                  <h3 className="section-title" style={{ marginBottom: 0, color: '#b91c1c' }}>
                    {t.dangerZoneTitle}
                  </h3>
                  <div className="shop-subtitle" style={{ color: '#991b1b' }}>
                    {t.dangerZoneDesc}
                  </div>
                  <div>
                    <button
                      type="button"
                      className="btn btn-danger"
                      onClick={() => handleDeleteProduct(activeEditProduct)}
                    >
                      {confirmDeleteId === editingId ? t.confirmDelete : t.delete}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* ================================================================= */}
          {/* PAGE 3: DEDICATED CASH CART & CHECKOUT PAGE                       */}
          {/* ================================================================= */}
          {activePage === 'cart' && (
            <section className="subpage-card" aria-label={t.cashCart}>
              <div className="subpage-header">
                <div>
                  <h2 className="subpage-title">
                    {t.cashCart} ({cartTotals.totalUnits} {t.itemsWord})
                  </h2>
                  <p className="subpage-subtitle">
                    {t.addMoreItems} / {t.quickCashLabel}
                  </p>
                </div>
                <div className="header-actions">
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => navigateToPage('main')}
                  >
                    {t.addMoreItems}
                  </button>
                  {cart.length > 0 && (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm btn-warning"
                        onClick={handleHoldCart}
                      >
                        {t.holdCart}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={handleClearCart}
                      >
                        {t.clearCart}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <form className="cart-scan-bar" onSubmit={handleManualBarcodeSubmit}>
                <span className="scanner-dot" />
                <input
                  ref={scanInputRef}
                  data-barcode-field="true"
                  className="input input-scanner"
                  style={{ flex: '1 1 200px' }}
                  type="text"
                  placeholder={t.scanInputPlaceholder}
                  value={manualBarcode}
                  onChange={(e) => setManualBarcode(e.target.value)}
                />
                <button type="submit" className="btn btn-sm btn-success">
                  {t.scanBtn}
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-scanner-tool"
                  onClick={() => setShowCameraModal(true)}
                >
                  {t.cameraScan}
                </button>
              </form>

              {cart.length === 0 ? (
                <div className="empty-state">
                  <p style={{ margin: 0, fontSize: 15 }}>{t.emptyCartText}</p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => navigateToPage('main')}
                  >
                    {t.backToShop}
                  </button>
                </div>
              ) : (
                <div className="cart-page-grid">
                  <div className="table-wrapper" style={{ marginBottom: 0 }}>
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>{t.colItem}</th>
                          <th>{t.colUnitPrice}</th>
                          <th>{t.colQty}</th>
                          <th>{t.colLineTotal}</th>
                          <th>{t.colActions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cart.map((item) => {
                          const stock = getInventoryRecord(item.product).stock;
                          return (
                            <tr key={item.pid}>
                              <td>
                                <strong>{item.name}</strong>
                                <div className="summary-sub">
                                  {t.inStockWord}: {stock}
                                </div>
                              </td>
                              <td>${item.price.toFixed(2)}</td>
                              <td>
                                <div className="inline-group">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => handleUpdateCartQty(item.pid, -1)}
                                  >
                                    -
                                  </button>
                                  <strong style={{ minWidth: 22, textAlign: 'center' }}>
                                    {item.quantity}
                                  </strong>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => handleUpdateCartQty(item.pid, 1)}
                                  >
                                    +
                                  </button>
                                </div>
                              </td>
                              <td>
                                <strong>${(item.price * item.quantity).toFixed(2)}</strong>
                              </td>
                              <td>
                                <button
                                  type="button"
                                  className="btn btn-sm btn-danger"
                                  onClick={() => handleRemoveCartItem(item.pid)}
                                >
                                  {t.removeItem}
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="cart-summary-card">
                    <div className="cart-summary-line">
                      <span>{t.subtotal}</span>
                      <strong>${cartTotals.subtotal.toFixed(2)}</strong>
                    </div>

                    <div className="form-field">
                      <label className="field-label" htmlFor="cart-discount-type">
                        {t.discount}
                      </label>
                      <div className="inline-group">
                        <select
                          id="cart-discount-type"
                          className="select input-inline"
                          style={{ width: 92 }}
                          value={discountType}
                          onChange={(e) => setDiscountType(e.target.value)}
                        >
                          <option value="percent">% Off</option>
                          <option value="fixed">$ Off</option>
                        </select>
                        <input
                          className="input input-inline"
                          style={{ flex: 1 }}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0"
                          value={discountValue}
                          onChange={(e) => setDiscountValue(e.target.value)}
                        />
                      </div>
                    </div>

                    {cartTotals.discountAmount > 0 && (
                      <div className="cart-summary-line" style={{ color: '#b91c1c' }}>
                        <span>{t.discount}</span>
                        <strong>-${cartTotals.discountAmount.toFixed(2)}</strong>
                      </div>
                    )}

                    <div className="cart-summary-line cart-summary-total">
                      <span>{t.total}</span>
                      <span>${cartTotals.finalTotal.toFixed(2)}</span>
                    </div>

                    <div className="form-field">
                      <label className="field-label" htmlFor="cash-received">
                        {t.cashReceived}
                      </label>
                      <div className="inline-group">
                        <input
                          id="cash-received"
                          className="input input-inline"
                          style={{ flex: 1 }}
                          type="number"
                          min="0"
                          step="0.01"
                          placeholder="0.00"
                          value={cashReceived}
                          onChange={(e) => setCashReceived(e.target.value)}
                        />
                        <button
                          type="button"
                          className="btn btn-sm btn-secondary"
                          onClick={() => setCashReceived(cartTotals.finalTotal.toFixed(2))}
                        >
                          {t.exactCash}
                        </button>
                      </div>
                      <div className="quick-cash-row" aria-label={t.quickCashLabel}>
                        {[5, 10, 20, 50, 100].map((amt) => (
                          <button
                            key={amt}
                            type="button"
                            className="btn btn-sm btn-secondary"
                            onClick={() => setCashReceived(amt.toFixed(2))}
                          >
                            ${amt}
                          </button>
                        ))}
                        {cashReceived !== '' && (
                          <button
                            type="button"
                            className="btn btn-sm btn-danger"
                            onClick={() => setCashReceived('')}
                          >
                            {t.clearCash}
                          </button>
                        )}
                      </div>
                    </div>

                    {cartTotals.isShort && (
                      <div className="cash-owes" role="alert">
                        <span>{t.stillOwes}</span>
                        <strong>${cartTotals.amountOwed.toFixed(2)}</strong>
                      </div>
                    )}

                    <div className="cart-summary-line">
                      <span>{t.changeDue}</span>
                      <strong style={{ fontSize: 16 }}>${cartTotals.changeDue.toFixed(2)}</strong>
                    </div>

                    <button
                      type="button"
                      className="btn btn-success btn-full"
                      disabled={cartTotals.isShort}
                      onClick={handleCompleteCartCheckout}
                    >
                      {t.completeSale}
                    </button>
                  </div>
                </div>
              )}
            </section>
          )}

          {/* ================================================================= */}
          {/* PAGE 4: DEDICATED NET PROFIT REPORT PAGE (Admin)                  */}
          {/* ================================================================= */}
          {activePage === 'profit' && isAdmin && (
            <section className="subpage-card" aria-label={t.profitReportTitle}>
              <div className="subpage-header">
                <div>
                  <h2 className="subpage-title">{t.profitReportTitle}</h2>
                  <p className="subpage-subtitle">{t.profitReportSubtitle}</p>
                </div>
                <div className="header-actions">
                  <div className="filter-group">
                    <button
                      type="button"
                      className={`btn-filter ${profitScope === 'today' ? 'active' : ''}`}
                      onClick={() => setProfitScope('today')}
                    >
                      {t.todayLabel}
                    </button>
                    <button
                      type="button"
                      className={`btn-filter ${profitScope === 'all' ? 'active' : ''}`}
                      onClick={() => setProfitScope('all')}
                    >
                      {t.allRecordedLabel}
                    </button>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-secondary"
                    onClick={() => navigateToPage('main')}
                  >
                    {t.backToShop}
                  </button>
                </div>
              </div>

              <div className="summary-grid">
                <div className="summary-card">
                  <span className="summary-label">
                    {t.todaysProfit} ({profitScope === 'today' ? t.todayLabel : t.allRecordedLabel})
                  </span>
                  <strong
                    className={`summary-value ${profitReport.netProfit >= 0 ? 'stock-ok' : 'stock-out'}`}
                  >
                    ${profitReport.netProfit.toFixed(2)}
                  </strong>
                </div>
                <div className="summary-card">
                  <span className="summary-label">{t.revenueLabel}</span>
                  <strong className="summary-value">${profitReport.revenue.toFixed(2)}</strong>
                </div>
                <div className="summary-card">
                  <span className="summary-label">{t.cogsLabel}</span>
                  <strong className="summary-value">${profitReport.cogs.toFixed(2)}</strong>
                </div>
                <div className="summary-card">
                  <span className="summary-label">{t.marginLabel}</span>
                  <strong className="summary-value">{profitReport.marginPct.toFixed(1)}%</strong>
                </div>
                <div className="summary-card">
                  <span className="summary-label">{t.writeOffLossLabel}</span>
                  <strong className="summary-value stock-out">
                    ${profitReport.writeOffLoss.toFixed(2)}
                  </strong>
                </div>
              </div>

              <div className="table-wrapper" style={{ marginBottom: 0 }}>
                <table className="inventory-table">
                  <thead>
                    <tr>
                      <th>{t.colReceiptNo}</th>
                      <th>{t.colTime}</th>
                      <th>{t.colItems}</th>
                      <th>{t.revenueLabel}</th>
                      <th>{t.cogsLabel}</th>
                      <th>{t.colProfit}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profitReport.rows.length === 0 ? (
                      <tr>
                        <td colSpan={6} style={{ color: '#64748b', fontSize: 13 }}>
                          {t.noProfitSalesFound}
                        </td>
                      </tr>
                    ) : (
                      profitReport.rows.map((r) => (
                        <tr key={r.receiptNo}>
                          <td>
                            <strong>{r.receiptNo}</strong>
                          </td>
                          <td>{r.displayTime}</td>
                          <td>
                            {r.itemsLabel}
                            {r.missingCost && (
                              <div className="summary-sub" style={{ color: '#b45309' }}>
                                {t.missingCostNote}
                              </div>
                            )}
                          </td>
                          <td>${r.revenue.toFixed(2)}</td>
                          <td>${r.cogs.toFixed(2)}</td>
                          <td className={r.profit >= 0 ? 'stock-ok' : 'stock-out'}>
                            ${r.profit.toFixed(2)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* ================================================================= */}
          {/* MAIN PAGE: DASHBOARD OVERVIEW & TABBED WORKSPACE                  */}
          {/* ================================================================= */}
          {activePage === 'main' && (
            <>
              {/* KPI Grid (Net Profit dollar value hidden behind accessible clickable card) */}
              <div className="summary-grid">
                <div className="summary-card">
                  <span className="summary-label">{t.todaysCash}</span>
                  <strong className="summary-value">${dashboardStats.cashTotal.toFixed(2)}</strong>
                </div>
                {isAdmin && (
                  <button
                    type="button"
                    className="summary-card summary-card-btn summary-card-btn--profit"
                    onClick={() => navigateToPage('profit')}
                    aria-label={`${t.todaysProfit} — ${t.viewReport}`}
                  >
                    <span className="summary-label">{t.todaysProfit}</span>
                    <span className="summary-hidden-pill">{t.viewReport}</span>
                    <span className="summary-sub">{t.profitHiddenHint}</span>
                  </button>
                )}
                <div className="summary-card">
                  <span className="summary-label">{t.totalItems}</span>
                  <strong className="summary-value">{products.length}</strong>
                </div>
                <button
                  type="button"
                  className="summary-card summary-card-btn"
                  onClick={() => setShowLowStockModal(true)}
                  aria-label={`${t.lowStockLabel}: ${dashboardStats.lowStockItems.length}`}
                >
                  <span className="summary-label">{t.lowStockLabel}</span>
                  <strong className="summary-value stock-low">
                    {dashboardStats.lowStockItems.length}
                  </strong>
                </button>
                <button
                  type="button"
                  className="summary-card summary-card-btn"
                  onClick={() => {
                    setMainTab('inventory');
                    setActiveCategory('Expiring');
                  }}
                  aria-label={`${t.expiryAlerts}: ${dashboardStats.expiryAlertCount}`}
                >
                  <span className="summary-label">{t.expiryAlerts}</span>
                  <strong
                    className={`summary-value ${dashboardStats.expiryAlertCount > 0 ? 'stock-out' : 'stock-ok'}`}
                  >
                    {dashboardStats.expiryAlertCount}
                  </strong>
                </button>
              </div>

              {/* Simplified Barcode Scanner Bar */}
              <section className="scanner-bar" aria-label="Barcode scanner controls">
                <div className="scanner-status">
                  <span className="scanner-dot" />
                  <span>{t.scannerReady}</span>
                  {lastScannedInfo && (
                    <span
                      className={`scanner-last ${lastScannedInfo.status === 'error' ? 'scanner-last--error' : 'scanner-last--ok'}`}
                    >
                      {lastScannedInfo.code} · {lastScannedInfo.message}
                    </span>
                  )}
                </div>

                <div className="scanner-controls">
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
                    <button type="submit" className="btn btn-sm btn-success">
                      {t.scanBtn}
                    </button>
                  </form>

                  <button
                    type="button"
                    className="btn btn-sm btn-scanner-tool"
                    onClick={() => setShowCameraModal(true)}
                  >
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

              {/* Workspace Tabs: Inventory | Recent Sales | Write-Offs */}
              <div className="section-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={mainTab === 'inventory'}
                  className={`section-tab-btn ${mainTab === 'inventory' ? 'active' : ''}`}
                  onClick={() => setMainTab('inventory')}
                >
                  {t.tabInventory} ({products.length})
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mainTab === 'sales'}
                  className={`section-tab-btn ${mainTab === 'sales' ? 'active' : ''}`}
                  onClick={() => setMainTab('sales')}
                >
                  {t.tabSales} ({salesHistory.length})
                </button>
                {isAdmin && (
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mainTab === 'writeoffs'}
                    className={`section-tab-btn ${mainTab === 'writeoffs' ? 'active' : ''}`}
                    onClick={() => setMainTab('writeoffs')}
                  >
                    {t.tabWriteOffs} ({writeOffLog.length})
                  </button>
                )}
              </div>

              {/* TAB 1: INVENTORY */}
              {mainTab === 'inventory' && (
                <>
                  <div className="toolbar">
                    <div className="filter-group">
                      {[
                        { key: 'All', label: `${t.all} (${categoryCounts.all})` },
                        {
                          key: 'Electronics',
                          label: `${t.electronics} (${categoryCounts.electronics})`,
                        },
                        { key: 'Cosmetics', label: `${t.cosmetics} (${categoryCounts.cosmetics})` },
                        {
                          key: 'LowStock',
                          label: `${t.lowStockLabel} (${categoryCounts.lowStock})`,
                        },
                        {
                          key: 'Expiring',
                          label: `${t.expiringFilter} (${categoryCounts.expiring})`,
                        },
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
                      <select
                        className="select sort-select"
                        aria-label={t.sortLabel}
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value)}
                      >
                        <option value="name-asc">{t.sortName}</option>
                        <option value="stock-asc">{t.sortStock}</option>
                        <option value="price-desc">{t.sortPrice}</option>
                        <option value="expiry-asc">{t.sortExpiry}</option>
                      </select>
                      <div className="search-box-wrap">
                        <input
                          ref={searchInputRef}
                          className="input input-search"
                          type="text"
                          placeholder={t.searchPlaceholder}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && searchTerm.trim()) {
                              const exactMatch = findProductBySmartBarcode(
                                products,
                                searchTerm.trim(),
                                (p) => getProductMeta(p).barcode || p.barcode
                              );
                              if (exactMatch) {
                                e.preventDefault();
                                processScannedBarcode(searchTerm.trim());
                                setSearchTerm('');
                              }
                            }
                          }}
                        />
                        {searchTerm && (
                          <button
                            type="button"
                            className="search-clear-btn"
                            onClick={() => {
                              setSearchTerm('');
                              searchInputRef.current?.focus();
                            }}
                          >
                            {t.clearSearch}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="table-wrapper">
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>{t.colItem}</th>
                          <th>{t.colCategory}</th>
                          <th>{t.colPrice}</th>
                          <th>{t.colInStock}</th>
                          <th>{t.colActions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredProducts.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ color: '#64748b', fontSize: 13 }}>
                              {t.noItemsFound}
                            </td>
                          </tr>
                        ) : (
                          filteredProducts.map((product) => {
                            const pid = product.productId || String(product.id);
                            const inv = getInventoryRecord(product);
                            const meta = getProductMeta(product);
                            const cat = getCategory(product);
                            const expiry = getExpiryStatus(meta.expiryDate);
                            const stockClass =
                              inv.stock <= 0 ? 'stock-out' : inv.stock <= 3 ? 'stock-low' : 'stock-ok';

                            return (
                              <tr key={pid} className={expiry.status === 'expired' ? 'row-expired' : ''}>
                                <td>
                                  <div>
                                    <span className="item-name">{product.name}</span>
                                    {(expiry.status !== 'none' ||
                                      meta.batchCode ||
                                      meta.barcode ||
                                      product.barcode) && (
                                      <div className="meta-tags">
                                        {(meta.barcode || product.barcode) && (
                                          <span className="barcode-pill">
                                            # {meta.barcode || product.barcode}
                                          </span>
                                        )}
                                        {expiry.status !== 'none' && (
                                          <span className={`expiry-pill expiry-pill--${expiry.status}`}>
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
                                </td>
                                <td>
                                  <span
                                    className={`cat-pill ${
                                      cat === 'Cosmetics' ? 'cat-pill--cosmetics' : 'cat-pill--electronics'
                                    }`}
                                  >
                                    {cat === 'Cosmetics' ? t.cosmetics : t.electronics}
                                  </span>
                                </td>
                                <td>
                                  <div>
                                    <strong>${Number(product.price || 0).toFixed(2)}</strong>
                                    {isAdmin &&
                                      meta.costPrice != null &&
                                      !Number.isNaN(Number(meta.costPrice)) && (
                                        <div className="summary-sub">
                                          {t.costLabelShort}: ${Number(meta.costPrice).toFixed(2)}
                                        </div>
                                      )}
                                  </div>
                                </td>
                                <td className={stockClass}>{inv.stock}</td>
                                <td>
                                  <div className="action-group">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-primary"
                                      disabled={inv.stock <= 0}
                                      onClick={() => handleAddToCart(product, true)}
                                    >
                                      {t.addCart}
                                    </button>
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-success btn-quick-plus"
                                      disabled={inv.stock <= 0}
                                      title={t.quickAddTitle}
                                      aria-label={`${t.quickAddTitle}: ${product.name}`}
                                      onClick={() => handleAddToCart(product, false)}
                                    >
                                      +
                                    </button>
                                    {isAdmin && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-secondary"
                                        onClick={() => startEditing(product)}
                                      >
                                        {t.edit}
                                      </button>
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
                </>
              )}

              {/* TAB 2: RECENT SALES */}
              {mainTab === 'sales' && (
                <section className="section-card">
                  <h2 className="section-title">{t.recentSales}</h2>
                  <div className="table-wrapper" style={{ marginBottom: 0, border: 'none' }}>
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>{t.colReceiptNo}</th>
                          <th>{t.colTime}</th>
                          <th>{t.colItems}</th>
                          <th>{t.discount}</th>
                          <th>{t.total}</th>
                          <th>{t.colActions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {salesHistory.length === 0 ? (
                          <tr>
                            <td colSpan={6} style={{ color: '#64748b', fontSize: 13 }}>
                              {t.noSalesFound}
                            </td>
                          </tr>
                        ) : (
                          salesHistory.slice(0, 50).map((sale) => (
                            <tr
                              key={sale.receiptNo}
                              style={
                                sale.voided
                                  ? { opacity: 0.55, textDecoration: 'line-through' }
                                  : undefined
                              }
                            >
                              <td>
                                <strong>{sale.receiptNo}</strong>
                                {sale.voided && <span className="void-badge">{t.voidedBadge}</span>}
                              </td>
                              <td>{sale.displayTime}</td>
                              <td>
                                {(sale.items || []).map((i) => `${i.quantity}x ${i.name}`).join(', ')}
                              </td>
                              <td>
                                {Number(sale.discount || 0) > 0
                                  ? `-$${Number(sale.discount).toFixed(2)}`
                                  : '—'}
                              </td>
                              <td>
                                <strong>${Number(sale.total || 0).toFixed(2)}</strong>
                              </td>
                              <td>
                                <div className="action-group">
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-secondary"
                                    onClick={() => {
                                      setLastCompletedSale(sale);
                                      setPrintMode('receipt');
                                      setShowReceiptModal(true);
                                    }}
                                  >
                                    {t.receipt}
                                  </button>
                                  {isAdmin && !sale.voided && (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-danger"
                                      onClick={() => handleVoidSale(sale)}
                                    >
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
              )}

              {/* TAB 3: WRITE-OFF LOG (Admin) */}
              {mainTab === 'writeoffs' && isAdmin && (
                <section className="section-card">
                  <h2 className="section-title">{t.writeOffLog}</h2>
                  <div className="table-wrapper" style={{ marginBottom: 0, border: 'none' }}>
                    <table className="inventory-table">
                      <thead>
                        <tr>
                          <th>{t.colTime}</th>
                          <th>{t.colItem}</th>
                          <th>{t.colQtyLost}</th>
                          <th>{t.colReason}</th>
                          <th>{t.colCostLoss}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {writeOffLog.length === 0 ? (
                          <tr>
                            <td colSpan={5} style={{ color: '#64748b', fontSize: 13 }}>
                              {t.noWriteOffsFound}
                            </td>
                          </tr>
                        ) : (
                          writeOffLog.slice(0, 50).map((entry) => (
                            <tr key={entry.id}>
                              <td>{entry.timestamp}</td>
                              <td>
                                <strong>{entry.productName}</strong>
                              </td>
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
            </>
          )}

          <div className="shortcut-hint">{t.shortcutHint}</div>
          <footer className="shop-footer">{t.copyright}</footer>
        </div>

        {/* ================================================================= */}
        {/* MODALS                                                            */}
        {/* ================================================================= */}

        {/* In-Place Re-Authenticate Modal (protects Cash Cart on 30-min JWT expiry) */}
        {showReauthModal && (
          <div className="modal-backdrop" onClick={() => setShowReauthModal(false)}>
            <form
              className="modal-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleReauthSubmit}
            >
              <div className="modal-header">
                <h2 className="modal-title">{t.reauthTitle}</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowReauthModal(false)}
                >
                  {t.close}
                </button>
              </div>
              <p className="shop-subtitle">{t.reauthSubtitle}</p>
              {reauthError && (
                <div className="error-banner" style={{ marginBottom: 0 }}>
                  {reauthError}
                </div>
              )}
              <label className="field-label" htmlFor="reauth-user">
                {t.username}
              </label>
              <input
                id="reauth-user"
                className="input input-full"
                type="text"
                value={reauthUser}
                onChange={(e) => setReauthUser(e.target.value)}
                required
              />
              <label className="field-label" htmlFor="reauth-pass">
                {t.password}
              </label>
              <input
                id="reauth-pass"
                className="input input-full"
                type="password"
                value={reauthPass}
                onChange={(e) => setReauthPass(e.target.value)}
                autoFocus
                required
              />
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowReauthModal(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="btn btn-primary" disabled={reauthLoading}>
                  {reauthLoading ? t.signingIn : t.signInAgain}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Quick Restock / Damaged Write-Off Modal */}
        {stockModalProduct && isAdmin && (
          <div className="modal-backdrop" onClick={() => setStockModalProduct(null)}>
            <form
              className="modal-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleConfirmStockModal}
            >
              <div className="modal-header">
                <h2 className="modal-title">
                  {stockModalMode === 'restock' ? t.stockModalRestock : t.stockModalWriteOff}
                </h2>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setStockModalProduct(null)}
                >
                  {t.close}
                </button>
              </div>
              <p className="shop-subtitle">
                <strong>{stockModalProduct.name}</strong> — {t.currentStockLabel}:{' '}
                <strong>{getInventoryRecord(stockModalProduct).stock}</strong>
              </p>
              <label className="field-label" htmlFor="stock-modal-qty">
                {t.quantityLabel}
              </label>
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
                    {t.reasonLabel}
                  </label>
                  <select
                    id="stock-modal-reason"
                    className="select input-full"
                    value={stockModalReason}
                    onChange={(e) => setStockModalReason(e.target.value)}
                  >
                    <option value="Damaged">{t.reasonDamaged}</option>
                    <option value="Expired">{t.reasonExpired}</option>
                    <option value="Lost">{t.reasonLost}</option>
                  </select>
                </>
              )}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setStockModalProduct(null)}
                >
                  {t.cancel}
                </button>
                <button
                  type="submit"
                  className={`btn ${stockModalMode === 'restock' ? 'btn-success' : 'btn-danger'}`}
                >
                  {stockModalMode === 'restock' ? t.addToStock : t.deductStock}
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
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowReceiptModal(false)}
                >
                  {t.close}
                </button>
              </div>
              {renderReceiptBody(lastCompletedSale)}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowReceiptModal(false)}
                >
                  {t.close}
                </button>
                <button type="button" className="btn btn-primary" onClick={triggerPrintReceipt}>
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
                <h2 className="modal-title">{t.lowStockLabel}</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowLowStockModal(false)}
                >
                  {t.close}
                </button>
              </div>
              {dashboardStats.lowStockItems.length === 0 ? (
                <p style={{ color: '#047857', fontWeight: 600 }}>{t.lowStockEmpty}</p>
              ) : (
                <div className="table-wrapper" style={{ marginBottom: 0 }}>
                  <table className="inventory-table">
                    <thead>
                      <tr>
                        <th>{t.colItem}</th>
                        <th>{t.colInStock}</th>
                        <th>{t.colBuyQty}</th>
                        <th>{t.colEstCost}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {dashboardStats.lowStockItems.map((p) => {
                        const cur = getInventoryRecord(p).stock;
                        const buyQty = Math.max(5 - cur, 5);
                        const cost = Number(getProductMeta(p).costPrice || 0);
                        return (
                          <tr key={p.productId || p.id}>
                            <td>
                              <strong>{p.name}</strong>
                            </td>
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
                {dashboardStats.lowStockItems.length > 0 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={handleCopyLowStock}
                    >
                      {t.copyList}
                    </button>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={triggerPrintLowStock}
                    >
                      {t.printList}
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowLowStockModal(false)}
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Quick-Fill Username Hints Modal (No Hardcoded Passwords) */}
        {showUserHintsModal && isAdmin && (
          <div className="modal-backdrop" onClick={() => setShowUserHintsModal(false)}>
            <form
              className="modal-card"
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSaveUserHints}
            >
              <div className="modal-header">
                <h2 className="modal-title">{t.changeLogin}</h2>
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowUserHintsModal(false)}
                >
                  {t.close}
                </button>
              </div>
              <p className="shop-subtitle">{t.loginHintsNote}</p>
              <label className="field-label" htmlFor="hint-admin-user">
                {t.admin} {t.username}
              </label>
              <input
                id="hint-admin-user"
                className="input input-full"
                type="text"
                value={hintAdminUser}
                onChange={(e) => setHintAdminUser(e.target.value)}
                required
              />
              <label className="field-label" htmlFor="hint-emp-user">
                {t.employee} {t.username}
              </label>
              <input
                id="hint-emp-user"
                className="input input-full"
                type="text"
                value={hintEmpUser}
                onChange={(e) => setHintEmpUser(e.target.value)}
                required
              />
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowUserHintsModal(false)}
                >
                  {t.cancel}
                </button>
                <button type="submit" className="btn btn-primary">
                  {t.save}
                </button>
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
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowCameraModal(false)}
                >
                  {t.close}
                </button>
              </div>
              {cameraError ? (
                <div className="error-banner" style={{ marginBottom: 0 }}>
                  {cameraError}
                </div>
              ) : (
                <>
                  <div className="camera-preview-box">
                    <video
                      ref={cameraVideoRef}
                      className="camera-video"
                      autoPlay
                      playsInline
                      muted
                    />
                    <div className="camera-target-box" />
                  </div>
                  <p className="shop-subtitle" style={{ marginTop: 6 }}>
                    {t.cameraHint}
                  </p>
                </>
              )}
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-sm btn-secondary"
                  onClick={() => setShowCameraModal(false)}
                >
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

        {/* Printable Low-Stock Supplier List Target */}
        <div id="sabina-printable-lowstock" className="sabina-print-only">
          <h2 style={{ margin: '0 0 4px' }}>
            {t.shopTitle} — {t.lowStockList}
          </h2>
          <p style={{ margin: '0 0 14px', fontSize: 13 }}>{new Date().toLocaleString()}</p>
          <table className="inventory-table">
            <thead>
              <tr>
                <th>{t.colItem}</th>
                <th>{t.colInStock}</th>
                <th>{t.colBuyQty}</th>
                <th>{t.colEstCost}</th>
              </tr>
            </thead>
            <tbody>
              {dashboardStats.lowStockItems.map((p) => {
                const cur = getInventoryRecord(p).stock;
                const buyQty = Math.max(5 - cur, 5);
                const cost = Number(getProductMeta(p).costPrice || 0);
                return (
                  <tr key={p.productId || p.id}>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{cur}</td>
                    <td>{buyQty}</td>
                    <td>${(cost * buyQty).toFixed(2)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}

/** Root component wrapped with an Error Boundary to prevent blank-screen crashes. */
export default function App() {
  return (
    <ShopErrorBoundary>
      <SabinaShopApp />
    </ShopErrorBoundary>
  );
}