/* ============================================================================
 * GEL — GURUKUL EASY LEARNING
 * Frontend Single-Page Application (Vanilla JS)
 * ============================================================================ */

/**
 * BACKEND CONNECTION CONFIGURATION
 * Replace APPS_SCRIPT_URL with your deployed Google Apps Script Web App URL.
 * Example: 'https://script.google.com/macros/s/AKfycb.../exec'
 */
const GEL_CONFIG = {
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbxZhaZqaVfDttoB3Xfzw4bK8asThetqXBJ42uR6m4NIk5BtDgmOU3Fa2twGzWc8xhTs/exec',
  TIMEZONE: 'Asia/Kolkata',
  CURRENCY_LOCALE: 'en-IN',
  STORAGE_SESSION_KEY: 'gel_auth_session_v10',
  EXPECTED_BUILD: 'GEL-2026-12-05-r10'
};

/* ---------- Application State ---------- */
const state = {
  session: null, // { token, expiresAt, user }
  activeView: 'login',
  viewHistory: [],
  searchQuery: '',
  loading: false,
  studentData: null,
  adminData: null,
  attendanceDraft: {
    batchId: '',
    classDate: '',
    entries: [],
    holidayWarning: null,
    loaded: false
  },
  feesTab: 'records', // 'records' | 'receipts'
  studentsFilter: { batchId: 'ALL', status: 'ALL', query: '' },
  feesFilter: 'ALL',
  selectedChartPoint: null
};

/* ---------- Inline SVG Brand Logo & Icons ---------- */
const SVG = {
  logo(size = 44) {
    return `
      <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <linearGradient id="gelLogoGrad" x1="6" y1="4" x2="58" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="#5AA2F8"/>
            <stop offset="100%" stop-color="#2867DC"/>
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="18" fill="url(#gelLogoGrad)"/>
        <rect x="2" y="2" width="60" height="60" rx="16.5" stroke="rgba(255,255,255,0.35)" stroke-width="1.5"/>
        <path d="M16 24.5C21.6 22 27.2 22.4 32 25.4C36.8 22.4 42.4 22 48 24.5V46C42.4 43.7 36.8 44.1 32 47.1C27.2 44.1 21.6 43.7 16 46V24.5Z" fill="#FFFFFF" fill-opacity="0.96"/>
        <path d="M32 25.4V47.1" stroke="#4089ED" stroke-width="2" stroke-linecap="round"/>
        <path d="M32 11.5C35.2 15.2 35.6 19 32 22.4C28.4 19 28.8 15.2 32 11.5Z" fill="#C4F5CB"/>
        <circle cx="32" cy="17.2" r="2.1" fill="#4089ED"/>
      </svg>`;
  },
  bell() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`;
  },
  back() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>`;
  },
  search() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`;
  },
  sliders() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/></svg>`;
  },
  arrowRight() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M13 6l6 6-6 6"/></svg>`;
  },
  clock() {
    return `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`;
  },
  eye(open) {
    return open
      ? `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/></svg>`
      : `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"/><path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
  },
  card3d() {
    return `
      <svg width="58" height="46" viewBox="0 0 64 52" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect x="14" y="4" width="42" height="30" rx="8" transform="rotate(8 14 4)" fill="#CFE2FD"/>
        <rect x="8" y="12" width="44" height="32" rx="9" fill="url(#card3dGrad)"/>
        <rect x="14" y="20" width="16" height="4" rx="2" fill="rgba(255,255,255,0.85)"/>
        <rect x="14" y="28" width="24" height="3.5" rx="1.75" fill="rgba(255,255,255,0.55)"/>
        <circle cx="43" cy="34" r="4" fill="#C4F5CB"/>
        <defs>
          <linearGradient id="card3dGrad" x1="8" y1="12" x2="52" y2="44" gradientUnits="userSpaceOnUse">
            <stop stop-color="#60A5FA"/>
            <stop offset="1" stop-color="#357AE8"/>
          </linearGradient>
        </defs>
      </svg>`;
  },
  navHome() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.5L12 3l9 7.5V20a1.5 1.5 0 0 1-1.5 1.5H4.5A1.5 1.5 0 0 1 3 20v-9.5z"/><path d="M9 21.5V13h6v8.5"/></svg>`;
  },
  navAttendance() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="17" rx="3"/><path d="M8 2v4M16 2v4M3 10h18"/><path d="M9 15l2 2 4-4"/></svg>`;
  },
  navFees() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="5" width="20" height="14" rx="3"/><path d="M2 10h20"/><circle cx="17" cy="14.5" r="1.5"/></svg>`;
  },
  navResults() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20h18"/><path d="M5 15l4-4 4 3 6-7"/><circle cx="19" cy="7" r="1.5" fill="currentColor"/></svg>`;
  },
  navProfile() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/></svg>`;
  },
  navStudents() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
  },
  navManage() {
    return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/></svg>`;
  },
  tasks() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`;
  },
  calendar() {
    return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`;
  },
  plus() {
    return `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`;
  },
  download() {
    return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
  }
};

/* ---------- Formatting & Safety Helpers ---------- */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatINR(amount) {
  const num = Number(amount) || 0;
  return '₹' + num.toLocaleString(GEL_CONFIG.CURRENCY_LOCALE, { maximumFractionDigits: 2 });
}

function getInitials(name) {
  const parts = String(name || 'G').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'G';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function getTodayIST() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: GEL_CONFIG.TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(new Date());
  const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

function formatDateDisplay(isoDate) {
  if (!isoDate) return '—';
  const clean = String(isoDate).slice(0, 10);
  const [y, m, d] = clean.split('-').map(Number);
  if (!y || !m || !d) return escapeHtml(isoDate);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'UTC',
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  }).format(dt);
}

function formatTime12h(hhmm) {
  if (!hhmm || !String(hhmm).includes(':')) return hhmm || '';
  const [hStr, mStr] = String(hhmm).split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return hhmm;
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${suffix}`;
}

function generateIdempotencyKey() {
  if (window.crypto && crypto.randomUUID) return 'pay_' + crypto.randomUUID();
  return 'pay_' + Date.now() + '_' + Math.random().toString(36).slice(2, 10);
}

function isBackendConfigured() {
  const url = (GEL_CONFIG.APPS_SCRIPT_URL || '').trim();
  return /^https:\/\/script\.google\.com\/macros\/s\/[^/?#]+\/exec(?:\?[^#]*)?$/.test(url);
}

/* ---------- Toast & Sheet UI Helpers ---------- */
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  container.innerHTML = '';
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    if (!toast.isConnected) return;
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.2s ease';
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}

function openSheet(title, htmlContent, onBind) {
  const backdrop = document.getElementById('sheet-backdrop');
  const titleEl = document.getElementById('sheet-title');
  const bodyEl = document.getElementById('sheet-body');
  titleEl.textContent = title;
  bodyEl.innerHTML = htmlContent;
  backdrop.classList.remove('hidden');
  backdrop.setAttribute('aria-hidden', 'false');
  if (typeof onBind === 'function') onBind(bodyEl);
}

function closeSheet() {
  const backdrop = document.getElementById('sheet-backdrop');
  backdrop.classList.add('hidden');
  backdrop.setAttribute('aria-hidden', 'true');
  document.getElementById('sheet-body').innerHTML = '';
}

/* ---------- Network Layer (Google Apps Script Web App) ---------- */
// Diagnostics stay in the browser console (never logging passwords, tokens, or private student data).
const GEL_ERROR_MESSAGES = {
  NETWORK_ERROR: 'Unable to reach the server. Please check your internet connection and try again.',
  DEPLOYMENT_ERROR: 'The backend service is not publicly accessible or needs redeployment. Please contact Sir.',
  SERVER_ERROR: 'The server encountered an internal error. Please try again or contact Sir.',
  DATABASE_ERROR: 'Unable to access coaching records right now. Please contact Sir.',
  AUTHENTICATION_ERROR: 'Invalid mobile number or password.',
  SESSION_ERROR: 'Your session has expired. Please sign in again.',
  RESPONSE_ERROR: 'Received an unexpected response from the server. Please try again.',
  VALIDATION_ERROR: 'Please check your entered details and try again.',
  TIMEOUT_ERROR: 'The server took too long to respond. Please try again.'
};

function createGelError(code, action, userMessage, meta = {}) {
  const normalizedCode = GEL_ERROR_MESSAGES[code] ? code : 'SERVER_ERROR';
  console.error('[GEL API]', {
    action,
    code: normalizedCode,
    status: meta.status || null,
    reference: meta.reference || null,
    detail: meta.detail || null
  });
  const supportTag = normalizedCode.replace(/_ERROR$/, '');
  const text = userMessage || `${GEL_ERROR_MESSAGES[normalizedCode]} Support: ${supportTag}${meta.reference ? ' / ' + meta.reference : ''}`;
  const err = new Error(text);
  err.gelCode = normalizedCode;
  err.reference = meta.reference || null;
  return err;
}

function mapServerErrorCode(rawCode, action) {
  switch (rawCode) {
    case 'NETWORK_ERROR':
    case 'DEPLOYMENT_ERROR':
    case 'SERVER_ERROR':
    case 'DATABASE_ERROR':
    case 'AUTHENTICATION_ERROR':
    case 'SESSION_ERROR':
    case 'RESPONSE_ERROR':
    case 'VALIDATION_ERROR':
    case 'TIMEOUT_ERROR':
      return rawCode;
    case 'DUPLICATE':
    case 'FORBIDDEN':
    case 'RATE_LIMITED':
      return 'VALIDATION_ERROR';
    case 'UNAUTHORIZED':
      return action === 'login' || action === 'changePassword' ? 'AUTHENTICATION_ERROR' : 'SESSION_ERROR';
    case 'NOT_READY':
      return 'DEPLOYMENT_ERROR';
    default:
      return 'SERVER_ERROR';
  }
}

async function callApi(action, payload = {}) {
  if (!isBackendConfigured()) {
    throw createGelError('DEPLOYMENT_ERROR', action, null, { detail: 'APPS_SCRIPT_URL is not configured.' });
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    let response;
    try {
      response = await fetch(GEL_CONFIG.APPS_SCRIPT_URL.trim(), {
        signal: controller.signal,
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, token: state.session ? state.session.token : '', payload }),
        redirect: 'follow',
        credentials: 'omit'
      });
    } catch (fetchErr) {
      if (controller.signal.aborted) {
        throw createGelError('TIMEOUT_ERROR', action);
      }
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        throw createGelError('NETWORK_ERROR', action, null, { detail: 'Browser offline' });
      }
      throw createGelError('DEPLOYMENT_ERROR', action, null, {
        detail: 'Cross-origin request failed (check Apps Script Web App access is set to Anyone).'
      });
    }

    if (response.status === 401 || response.status === 403 || response.status === 404) {
      throw createGelError('DEPLOYMENT_ERROR', action, null, { status: response.status });
    }
    if (response.status >= 500) {
      throw createGelError('SERVER_ERROR', action, null, { status: response.status });
    }
    if (!response.ok) {
      throw createGelError('RESPONSE_ERROR', action, null, { status: response.status });
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const rawText = await response.text();
    let json;
    try {
      json = JSON.parse(rawText);
    } catch (parseErr) {
      const looksLikeHtml = contentType.includes('text/html') || /^\s*</.test(rawText);
      throw createGelError(
        looksLikeHtml ? 'DEPLOYMENT_ERROR' : 'RESPONSE_ERROR',
        action,
        null,
        { status: response.status, detail: looksLikeHtml ? 'HTML returned instead of JSON' : 'Invalid JSON' }
      );
    }

    if (!json || typeof json !== 'object') {
      throw createGelError('RESPONSE_ERROR', action, null, { detail: 'Empty JSON envelope' });
    }
    if (json.build !== GEL_CONFIG.EXPECTED_BUILD) {
      throw createGelError('DEPLOYMENT_ERROR', action, null, {
        detail: `Build expected ${GEL_CONFIG.EXPECTED_BUILD}, received ${json.build || '(none)'}`
      });
    }
    if (json.success !== true) {
      const mappedCode = mapServerErrorCode(json.code, action);
      if (mappedCode === 'SESSION_ERROR' && state.session && action !== 'login' && action !== 'changePassword') {
        clearSession();
        render();
      }
      if (['VALIDATION_ERROR', 'AUTHENTICATION_ERROR', 'SESSION_ERROR'].includes(mappedCode)) {
        throw createGelError(mappedCode, action, json.error || GEL_ERROR_MESSAGES[mappedCode], { reference: json.reference });
      }
      throw createGelError(mappedCode, action, null, { reference: json.reference });
    }
    return json.data;
  } finally {
    clearTimeout(timer);
  }
}

async function runGelDiagnostics() {
  const started = performance.now();
  const report = {
    configured: isBackendConfigured(),
    online: typeof navigator !== 'undefined' ? navigator.onLine : true,
    expectedBuild: GEL_CONFIG.EXPECTED_BUILD,
    getCheck: null,
    postCheck: null,
    ok: false,
    code: 'SERVER_ERROR',
    summary: '',
    totalMs: 0
  };

  if (!report.configured) {
    report.code = 'DEPLOYMENT_ERROR';
    report.summary = 'APPS_SCRIPT_URL is missing or invalid.';
    report.totalMs = Math.round(performance.now() - started);
    return report;
  }
  if (!report.online) {
    report.code = 'NETWORK_ERROR';
    report.summary = 'Browser reports offline status.';
    report.totalMs = Math.round(performance.now() - started);
    return report;
  }

  const baseUrl = GEL_CONFIG.APPS_SCRIPT_URL.trim();
  const sep = baseUrl.includes('?') ? '&' : '?';

  try {
    const t0 = performance.now();
    const res = await fetch(`${baseUrl}${sep}action=health`, {
      method: 'GET',
      redirect: 'follow',
      credentials: 'omit'
    });
    const text = await res.text();
    let parsed = null;
    try { parsed = JSON.parse(text); } catch { /* ignore */ }
    report.getCheck = {
      status: res.status,
      ms: Math.round(performance.now() - t0),
      json: Boolean(parsed),
      build: parsed ? parsed.build || null : null,
      dbReady: parsed ? Boolean(parsed.dbReady) : false
    };
  } catch (err) {
    report.getCheck = { error: 'FETCH_FAILED', ms: 0 };
  }

  try {
    const t1 = performance.now();
    const health = await callApi('health', {});
    report.postCheck = {
      ok: true,
      ms: Math.round(performance.now() - t1),
      build: health.build || null,
      dbReady: Boolean(health.dbReady),
      serverTime: health.serverTime || null
    };
    report.ok = true;
    report.code = 'OK';
    report.summary = `Connected (${report.postCheck.ms} ms, build ${report.postCheck.build}).`;
  } catch (err) {
    report.postCheck = { ok: false, code: err.gelCode || 'SERVER_ERROR', message: err.message };
    report.code = err.gelCode || 'SERVER_ERROR';
    report.summary = err.message;
  }

  report.totalMs = Math.round(performance.now() - started);
  console.info('[GEL Diagnostics]', report);
  return report;
}
window.runGelDiagnostics = runGelDiagnostics;

function saveSession(sessionObj) {
  state.session = sessionObj;
  try { sessionStorage.setItem(GEL_CONFIG.STORAGE_SESSION_KEY, JSON.stringify(sessionObj)); } catch(e) { console.warn('[GEL] Session persistence unavailable'); }
}

function clearSession() {
  closeSheet();
  state.attendanceDraft = {batchId:'',classDate:'',entries:[],holidayWarning:null,loaded:false};
  state.session = null;
  state.studentData = null;
  state.adminData = null;
  state.activeView = 'login';
  state.viewHistory = [];
  try {sessionStorage.removeItem(GEL_CONFIG.STORAGE_SESSION_KEY);} catch(e) {}
}

function restoreSession() {
  try {
    const raw = sessionStorage.getItem(GEL_CONFIG.STORAGE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.token || !parsed.user) return null;
    if (parsed.expiresAt && new Date(parsed.expiresAt).getTime() < Date.now()) {
      sessionStorage.removeItem(GEL_CONFIG.STORAGE_SESSION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

/* ---------- PDF & Printable Receipt Delivery ---------- */
function downloadBase64Pdf(base64, filename) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) bytes[i] = binary.charCodeAt(i);
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename || 'GEL-Receipt.pdf';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

async function handleDownloadReceipt(receiptId) {
  try {
    showToast('Preparing receipt PDF...', 'info');
    const res = await callApi('downloadReceiptPdf', { receiptId });
    if (res.pdfBase64) {
      downloadBase64Pdf(res.pdfBase64, res.filename || `${res.receipt.receiptNumber}.pdf`);
      showToast(`Downloaded ${res.receipt.receiptNumber}`, 'success');
      return;
    }
    throw new Error('The server did not return a PDF. Please try again.');
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ---------- Interactive SVG Performance Chart ---------- */
function renderPerformanceChart(tests) {
  if (!tests || tests.length === 0) {
    return `
      <div class="empty-state">
        <div class="empty-icon-wrap">${SVG.navResults()}</div>
        <p class="empty-title">No published test results yet</p>
        <p class="empty-desc">Your performance chart will appear automatically once Sir publishes test results.</p>
      </div>`;
  }

  const ordered = [...tests].sort((a, b) => String(a.testDate).localeCompare(String(b.testDate)));
  const w = 320;
  const h = 156;
  const padL = 26;
  const padR = 16;
  const padT = 18;
  const padB = 30;
  const chartW = w - padL - padR;
  const chartH = h - padT - padB;

  const pts = ordered.map((t, idx) => {
    const x = ordered.length === 1 ? padL + chartW / 2 : padL + (idx / (ordered.length - 1)) * chartW;
    const pct = Math.max(0, Math.min(100, Number(t.percentage) || 0));
    const y = padT + chartH - (pct / 100) * chartH;
    return { x, y, pct, test: t };
  });

  // Smooth cubic path
  let linePath = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const curr = pts[i];
    const next = pts[i + 1];
    const cx = ((curr.x + next.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${curr.y.toFixed(1)}, ${cx} ${next.y.toFixed(1)}, ${next.x.toFixed(1)} ${next.y.toFixed(1)}`;
  }

  const areaPath = pts.length === 1
    ? `M ${pts[0].x - 24} ${padT + chartH} L ${pts[0].x} ${pts[0].y} L ${pts[0].x + 24} ${padT + chartH} Z`
    : `${linePath} L ${pts[pts.length - 1].x.toFixed(1)} ${(padT + chartH).toFixed(1)} L ${pts[0].x.toFixed(1)} ${(padT + chartH).toFixed(1)} Z`;

  const selectedIdx = state.selectedChartPoint !== null && pts[state.selectedChartPoint]
    ? state.selectedChartPoint
    : pts.length - 1;
  const activePt = pts[selectedIdx];

  return `
    <div class="chart-wrap">
      <svg viewBox="0 0 ${w} ${h}" style="width:100%;height:auto;display:block;" role="img" aria-label="Performance history chart">
        <defs>
          <linearGradient id="perfArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#4089ED" stop-opacity="0.34"/>
            <stop offset="100%" stop-color="#4089ED" stop-opacity="0.02"/>
          </linearGradient>
        </defs>
        ${[0, 50, 100].map(val => {
          const gy = padT + chartH - (val / 100) * chartH;
          return `
            <line x1="${padL}" y1="${gy}" x2="${w - padR}" y2="${gy}" stroke="#EDF1F7" stroke-width="1"/>
            <text x="2" y="${gy + 4}" font-size="9.5" fill="#98A5B8">${val}%</text>`;
        }).join('')}
        <path d="${areaPath}" fill="url(#perfArea)"/>
        ${pts.length > 1 ? `<path d="${linePath}" fill="none" stroke="#4089ED" stroke-width="2.8" stroke-linecap="round"/>` : ''}
        ${pts.map((p, idx) => {
          const shortDate = formatDateDisplay(p.test.testDate).replace(/,\s*\d{4}$/, '').replace(/\s\d{4}$/, '');
          return `
          <g class="chart-pt" data-pt-idx="${idx}" style="cursor:pointer;">
            <circle cx="${p.x}" cy="${p.y}" r="${idx === selectedIdx ? 7 : 5}" fill="#FFFFFF" stroke="#4089ED" stroke-width="${idx === selectedIdx ? 3 : 2.2}"/>
            <text x="${p.x}" y="${h - 8}" text-anchor="middle" font-size="9.5" fill="#7C8BA1">${escapeHtml(shortDate)}</text>
          </g>`;
        }).join('')}
      </svg>
      <div class="chart-tooltip">
        <span><strong>${escapeHtml(activePt.test.testName)}</strong> (${formatDateDisplay(activePt.test.testDate)})</span>
        <span class="badge badge-blue">${activePt.test.marksObtained}/${activePt.test.maxMarks} (${activePt.pct}%)</span>
      </div>
    </div>`;
}

/* ---------- Navigation & Data Loading ---------- */
function navigate(viewName, pushHistory = true) {
  if (pushHistory && state.activeView && state.activeView !== viewName) {
    state.viewHistory.push(state.activeView);
  }
  state.activeView = viewName;
  window.scrollTo({ top: 0, behavior: 'instant' });
  render();
}

function goBack() {
  const prev = state.viewHistory.pop();
  if (prev) {
    state.activeView = prev;
    render();
  } else if (state.session) {
    navigate(state.session.user.role === 'admin' ? 'admin-home' : 'student-home', false);
  }
}

async function loadDashboardData(silent = false) {
  if (!state.session) return;
  if (!silent) {
    state.loading = true;
    render();
  }
  try {
    if (state.session.user.role === 'admin') {
      state.adminData = await callApi('getAdminDashboard', {});
    } else {
      state.studentData = await callApi('getStudentDashboard', {});
    }
  } catch (err) {
    showToast(err.message, 'error');
  } finally {
    state.loading = false;
    render();
  }
}

/* ---------- Main Renderer ---------- */
function render() {
  const mainEl = document.getElementById('app-main');
  const navEl = document.getElementById('bottom-nav');
  if (!state.session) {
    navEl.classList.add('hidden');
    mainEl.classList.add('no-nav');
    renderLoginScreen(mainEl);
    return;
  }

  if (state.loading) {
    renderBottomNav(navEl);
    navEl.classList.remove('hidden');
    mainEl.classList.remove('no-nav');
    mainEl.innerHTML = renderSkeletonScreen();
    return;
  }

  if(state.session.user.role==='student' && state.studentData?.onboarding){navEl.classList.add('hidden');mainEl.classList.add('no-nav');renderBatchOnboarding(mainEl,state.studentData);return;}
  const isSubViewWithBack = [
    'student-tasks', 'student-schedule',
    'admin-batches', 'admin-schedule', 'admin-tasks',
    'admin-results', 'admin-notices', 'admin-profile'
  ].includes(state.activeView);

  if (isSubViewWithBack) {
    navEl.classList.add('hidden');
    mainEl.classList.add('no-nav');
  } else {
    renderBottomNav(navEl);
    navEl.classList.remove('hidden');
    mainEl.classList.remove('no-nav');
  }

  if (state.session.user.role === 'student') {
    renderStudentViews(mainEl);
  } else {
    renderAdminViews(mainEl);
  }
}

function renderSkeletonScreen() {
  return `
    <div class="hero-surface">
      <div class="top-header">
        <div class="skeleton" style="width:40px;height:40px;border-radius:50%;"></div>
        <div class="skeleton" style="width:40px;height:40px;border-radius:50%;"></div>
      </div>
      <div class="skeleton" style="width:68%;height:28px;margin-bottom:8px;"></div>
      <div class="skeleton" style="width:45%;height:16px;margin-bottom:16px;"></div>
      <div class="skeleton" style="width:100%;height:46px;border-radius:999px;"></div>
    </div>
    <div class="page-content">
      <div class="skeleton" style="width:100%;height:56px;border-radius:999px;"></div>
      <div class="skeleton" style="width:100%;height:140px;border-radius:24px;"></div>
      <div class="skeleton" style="width:100%;height:160px;border-radius:24px;"></div>
    </div>`;
}

function renderBottomNav(navEl) {
  const isAdmin = state.session.user.role === 'admin';
  const items = isAdmin
    ? [
        { id: 'admin-home', label: 'Home', icon: SVG.navHome() },
        { id: 'admin-students', label: 'Students', icon: SVG.navStudents() },
        { id: 'admin-attendance', label: 'Attend', icon: SVG.navAttendance() },
        { id: 'admin-fees', label: 'Fees', icon: SVG.navFees() },
        { id: 'admin-manage', label: 'Manage', icon: SVG.navManage() }
      ]
    : [
        { id: 'student-home', label: 'Home', icon: SVG.navHome() },
        { id: 'student-attendance', label: 'Attend', icon: SVG.navAttendance() },
        { id: 'student-fees', label: 'Fees', icon: SVG.navFees() },
        { id: 'student-results', label: 'Results', icon: SVG.navResults() },
        { id: 'student-profile', label: 'Profile', icon: SVG.navProfile() }
      ];

  navEl.innerHTML = items.map(item => `
    <button type="button" class="nav-item ${state.activeView === item.id ? 'active' : ''}" data-nav="${item.id}" aria-label="${item.label}">
      ${item.icon}
      <span class="nav-item-label">${item.label}</span>
    </button>
  `).join('');

  navEl.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.viewHistory = [];
      navigate(btn.dataset.nav, false);
    });
  });
}

/* ---------- LOGIN SCREEN ---------- */
function renderLoginScreen(container) {
  let selectedRole = 'student';
  let passwordVisible = false;

  container.innerHTML = `
    <section class="login-page">
      <div>
        <div class="login-hero">
          <div class="login-logo-wrap">${SVG.logo(72)}</div>
          <h1 class="login-brand-name">Gurukul Easy Learning</h1>
          <p class="login-brand-sub">Competitive Exam & Government Job Preparation</p>
        </div>

        <div class="login-card">
          <div class="segmented" role="tablist" aria-label="Login type">
            <button type="button" id="role-student-btn" class="seg-btn active" role="tab" aria-selected="true">Student Login</button>
            <button type="button" id="role-admin-btn" class="seg-btn" role="tab" aria-selected="false">Admin Login (Sir)</button>
          </div>

          <form id="login-form" class="form-stack mt-12" novalidate>
            <div id="login-error" class="alert-box alert-error hidden"></div>
            <div id="login-diag-wrap" class="hidden" style="text-align:right;margin-top:-6px;">
              <button type="button" id="login-diag-btn" class="section-link" style="font-size:12px;">Test Backend Connection</button>
            </div>

            <div class="form-field">
              <label for="login-identifier" id="login-id-label" class="form-label">Mobile Number</label>
              <input id="login-identifier" class="input-control" type="tel" inputmode="numeric" maxlength="10" autocomplete="username" placeholder="Enter your mobile number" required>
            </div>

            <div class="form-field">
              <label for="login-password" class="form-label">Password</label>
              <div class="input-wrap">
                <input id="login-password" class="input-control input-with-toggle" type="password" autocomplete="current-password" placeholder="Enter your password" required>
                <button type="button" id="toggle-pwd-btn" class="eye-toggle-btn" aria-label="Show or hide password">
                  ${SVG.eye(false)}
                </button>
              </div>
            </div>

            <button type="submit" id="login-submit-btn" class="btn-pill-primary btn-block mt-8">
              <span>Sign In</span>
            </button>
          </form>
          <button type="button" id="signup-btn" class="btn-pill-secondary btn-block mt-12">Student Sign Up</button>
        </div>
      </div>
    </section>
  `;

  const studentTab = container.querySelector('#role-student-btn');
  const adminTab = container.querySelector('#role-admin-btn');
  const idLabel = container.querySelector('#login-id-label');
  const idInput = container.querySelector('#login-identifier');
  const pwdInput = container.querySelector('#login-password');
  const toggleBtn = container.querySelector('#toggle-pwd-btn');
  const form = container.querySelector('#login-form');
  const errBox = container.querySelector('#login-error');
  const diagWrap = container.querySelector('#login-diag-wrap');
  const diagBtn = container.querySelector('#login-diag-btn');
  const submitBtn = container.querySelector('#login-submit-btn');

  function setRole(role) {
    selectedRole = role;
    studentTab.classList.toggle('active', role === 'student');
    adminTab.classList.toggle('active', role === 'admin');
    studentTab.setAttribute('aria-selected', String(role === 'student'));
    adminTab.setAttribute('aria-selected', String(role === 'admin'));
    idLabel.textContent = role === 'admin' ? 'Admin Mobile Number' : 'Mobile Number';
    idInput.placeholder = role === 'admin' ? 'Enter admin mobile number' : 'Enter your mobile number';
    submitBtn.innerHTML = role === 'admin' ? '<span>Admin Sign In</span>' : '<span>Student Sign In</span>';
    errBox.classList.add('hidden');
    diagWrap.classList.add('hidden');
    container.querySelector('#signup-btn').classList.toggle('hidden',role==='admin');
  }

  studentTab.addEventListener('click', () => setRole('student'));
  adminTab.addEventListener('click', () => setRole('admin'));

  toggleBtn.addEventListener('click', () => {
    passwordVisible = !passwordVisible;
    pwdInput.type = passwordVisible ? 'text' : 'password';
    toggleBtn.innerHTML = SVG.eye(passwordVisible);
  });

  diagBtn.addEventListener('click', async () => {
    diagBtn.disabled = true;
    diagBtn.textContent = 'Checking connection...';
    const report = await runGelDiagnostics();
    diagBtn.disabled = false;
    diagBtn.textContent = 'Test Backend Connection';
    showToast(report.ok ? report.summary : `[${report.code}] ${report.summary}`, report.ok ? 'success' : 'error');
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    errBox.classList.add('hidden');
    diagWrap.classList.add('hidden');
    const identifier = idInput.value.trim();
    const password = pwdInput.value;

    if (!/^[6-9][0-9]{9}$/.test(identifier) || !password) {
      errBox.textContent = 'Please enter your valid 10-digit mobile number and password.';
      errBox.classList.remove('hidden');
      return;
    }

    if (!isBackendConfigured()) {
      errBox.textContent = createGelError('DEPLOYMENT_ERROR', 'login').message;
      errBox.classList.remove('hidden');
      diagWrap.classList.remove('hidden');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span class="spinner"></span><span>Signing in...</span>`;
    try {
      const data = await callApi('login', { loginRole: selectedRole, identifier, password });
      if (!data || !data.token || !data.user || data.user.role !== selectedRole) {
        throw createGelError('RESPONSE_ERROR', 'login', null, { detail: 'Missing session fields in login response' });
      }
      saveSession({ token: data.token, expiresAt: data.expiresAt, user: data.user });
      state.activeView = data.user.role === 'admin' ? 'admin-home' : 'student-home';
      await loadDashboardData();
      showToast(`Welcome back, ${data.user.fullName}`, 'success');
    } catch (err) {
      if (state.session) {
        console.error('[GEL UI] Login view transition failed', err);
        showToast('Signed in, but dashboard could not load. Refresh and try again.', 'error');
      } else {
        errBox.textContent = err.message;
        errBox.classList.remove('hidden');
        if (['DEPLOYMENT_ERROR', 'NETWORK_ERROR', 'TIMEOUT_ERROR', 'RESPONSE_ERROR'].includes(err.gelCode)) {
          diagWrap.classList.remove('hidden');
        }
      }
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = selectedRole === 'admin' ? '<span>Admin Sign In</span>' : '<span>Student Sign In</span>';
    }
  });

  container.querySelector('#signup-btn').addEventListener('click', () => {if(selectedRole==='student')openSignupSheet();});
}

function openSignupSheet() {
  openSheet('Create Student Account', `<form id="signup-form" class="form-stack">
    <p class="item-sub">Start your competitive exam preparation with GEL.</p>
    <div class="form-field"><label class="form-label">Full Name</label><input name="fullName" class="input-control" required minlength="2" maxlength="100" autocomplete="name" placeholder="Your full name"></div>
    <div class="form-field"><label class="form-label">Mobile Number</label><input name="mobile" class="input-control" type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" required autocomplete="tel-national" placeholder="10-digit mobile number"></div>
    <div class="form-field"><label class="form-label">Password</label><input name="password" class="input-control" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></div>
    <div class="form-field"><label class="form-label">Confirm Password</label><input name="confirmPassword" class="input-control" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></div>
    <div class="alert-box alert-error hidden" id="signup-error" role="alert"></div>
    <button class="btn-pill-primary btn-block" type="submit">Create Account</button></form>`, body=>{
    const form=body.querySelector('form'),btn=form.querySelector('button'),error=body.querySelector('#signup-error');
    form.addEventListener('submit',async e=>{e.preventDefault();const fields=Object.fromEntries(new FormData(form));error.classList.add('hidden');if(fields.password!==fields.confirmPassword){error.textContent='Passwords do not match.';error.classList.remove('hidden');return;}btn.disabled=true;btn.textContent='Creating account…';try{await callApi('signupStudent',fields);closeSheet();document.querySelector('#login-identifier').value=fields.mobile;showToast('Account created. Sign in to choose your batch.','success');}catch(err){error.textContent=err.message;error.classList.remove('hidden');}finally{btn.disabled=false;btn.textContent='Create Account';}});
  });
}
function renderBatchOnboarding(container,d){
  const batches=d.availableBatches||[], pending=d.student.requestedBatchId;
  container.innerHTML=`<div class="hero-surface"><div class="top-header"><div class="brand-chip">${SVG.logo(30)} <span class="brand-chip-text">GEL</span></div><button class="btn-pill-secondary" id="onboard-logout">Sign out</button></div><h1 class="welcome-title">Welcome back, ${escapeHtml(d.student.fullName)}</h1><p class="welcome-subtitle">Your government job preparation starts here.</p></div><div class="page-content"><h2 class="section-title">${pending?'Batch request pending':'Choose your batch'}</h2><p class="item-sub">${pending?'Sir will approve your enrollment. Refresh to check your status.':'Select the competitive exam batch you want to join. Sir will approve your enrollment.'}</p>${batches.length?batches.map(b=>`<div class="card"><h3 class="section-title">${escapeHtml(b.batchName)}</h3><p class="item-sub">${escapeHtml(b.subject||'Competitive exam preparation')}</p><p class="item-sub">${escapeHtml(formatTime12h(b.defaultStartTime))} – ${escapeHtml(formatTime12h(b.defaultEndTime))}</p><div class="flex-between mt-12"><strong>${formatINR(b.monthlyFee)} / ${escapeHtml(b.billingPeriodType||'period')}</strong><button class="btn-pill-primary" data-join="${escapeHtml(b.batchId)}" ${pending===b.batchId?'disabled':''}>${pending===b.batchId?'Requested':'Select batch'}</button></div></div>`).join(''):'<div class="card">No batches are available yet. Please check again later.</div>'}<button class="btn-pill-secondary btn-block" id="onboard-refresh">Refresh status</button></div>`;
  container.querySelector('#onboard-logout').onclick=handleLogout;
  container.querySelector('#onboard-refresh').onclick=()=>loadDashboardData();
  container.querySelectorAll('[data-join]').forEach(btn=>btn.onclick=async()=>{btn.disabled=true;try{await callApi('requestBatch',{batchId:btn.dataset.join});await loadDashboardData(true);showToast('Batch request sent to Sir.','success');}catch(err){showToast(err.message,'error');btn.disabled=false;}});
}

/* ============================================================================
 * STUDENT VIEWS
 * ============================================================================ */
function renderStudentViews(container) {
  const d = state.studentData;
  if (!d) {
    container.innerHTML = `<div class="page-content mt-12"><button class="btn-pill-primary" id="retry-load">Reload Dashboard</button></div>`;
    container.querySelector('#retry-load').addEventListener('click', () => loadDashboardData());
    return;
  }

  switch (state.activeView) {
    case 'student-home':
      renderStudentHome(container, d);
      break;
    case 'student-attendance':
      renderStudentAttendance(container, d);
      break;
    case 'student-fees':
      renderStudentFees(container, d);
      break;
    case 'student-results':
      renderStudentResults(container, d);
      break;
    case 'student-tasks':
      renderStudentTasks(container, d);
      break;
    case 'student-schedule':
      renderStudentSchedule(container, d);
      break;
    case 'student-profile':
      renderStudentProfile(container, d);
      break;
    default:
      renderStudentHome(container, d);
  }
}

function renderStudentHome(container, d) {
  const s = d.student;
  const nc = d.nextClass;
  const fees = d.fees;
  const unreadNotices = (d.notices || []).length;
  const q = state.searchQuery.trim().toLowerCase();

  const filteredTasks = (d.tasks || []).filter(t =>
    !q || t.title.toLowerCase().includes(q) || (t.instructions || '').toLowerCase().includes(q)
  );
  const filteredNotices = (d.notices || []).filter(n =>
    !q || n.title.toLowerCase().includes(q) || (n.message || '').toLowerCase().includes(q)
  );

  const pendingTasksCount = (d.tasks || []).filter(t => t.assignmentStatus !== 'completed').length;
  const bannerTitle = pendingTasksCount > 0
    ? `You have ${pendingTasksCount} pending ${pendingTasksCount === 1 ? 'task' : 'tasks'}`
    : (unreadNotices > 0 ? `${unreadNotices} active coaching ${unreadNotices === 1 ? 'notice' : 'notices'}` : 'All tasks completed');
  const bannerSub = pendingTasksCount > 0
    ? 'Tap to view instructions & due dates'
    : 'View your assigned tasks & updates';

  container.innerHTML = `
    <div class="hero-surface">
      <header class="top-header">
        <div class="header-left">
          <button type="button" class="avatar-circle" id="hdr-avatar-btn" aria-label="Open profile">${escapeHtml(getInitials(s.fullName))}</button>
          <div class="brand-chip">
            ${SVG.logo(22)}
            <span class="brand-chip-text">GEL</span>
          </div>
        </div>
        <button type="button" class="icon-circle-btn" id="hdr-notif-btn" aria-label="Notices">
          ${SVG.bell()}
          ${unreadNotices > 0 ? '<span class="notif-dot"></span>' : ''}
        </button>
      </header>

      <h1 class="welcome-title">Welcome back,<br>${escapeHtml(s.fullName)}</h1>
      <p class="welcome-subtitle">
        <span>${escapeHtml(s.batchName || 'Unassigned Batch')}</span>
        <span>•</span>
        <span>${escapeHtml(s.studentId)}</span>
      </p>

      <div class="search-pill">
        ${SVG.search()}
        <input type="search" id="student-search-input" placeholder="Search tasks, notices, tests..." value="${escapeHtml(state.searchQuery)}">
        <button type="button" class="search-filter-btn" id="student-quick-filter" aria-label="Schedule">
          ${SVG.sliders()}
        </button>
      </div>
    </div>

    <div class="page-content">
      <!-- Reference-style Highlighted Gradient Status Pill -->
      <button type="button" class="gradient-status-pill" id="banner-tasks-btn">
        <span class="pill-icon-badge" style="color:var(--primary-blue);">
          ${SVG.tasks()}
        </span>
        <span class="pill-text-wrap">
          <span class="pill-main-text">${escapeHtml(bannerTitle)}</span>
          <span class="pill-sub-text">${escapeHtml(bannerSub)}</span>
        </span>
        <span class="pill-arrow">${SVG.arrowRight()}</span>
      </button>

      <!-- Next Class Detail Card -->
      <div class="next-class-card card-interactive" id="next-class-card" role="button" tabindex="0">
        <div class="next-class-top">
          <span style="font-size:12.5px;font-weight:600;opacity:0.92;">NEXT CLASS</span>
          <span class="next-class-tag">${escapeHtml(nc ? nc.status : 'Check Schedule')}</span>
        </div>
        ${nc ? `
          <div class="next-class-time">${formatTime12h(nc.startTime)} – ${formatTime12h(nc.endTime)}</div>
          <div class="next-class-meta">
            <span>${escapeHtml(nc.dayName)}, ${formatDateDisplay(nc.date)}</span>
            <span>• ${escapeHtml(nc.batchName)}</span>
          </div>
          ${nc.note ? `<div style="margin-top:8px;font-size:12px;opacity:0.92;">Note: ${escapeHtml(nc.note)}</div>` : ''}
        ` : `<div class="next-class-time">No upcoming class found</div><div class="next-class-meta">Tap to view full batch schedule</div>`}
      </div>

      <!-- Reference-style Main White Fee Card -->
      <div class="card hero-fee-card">
        <div class="hero-fee-top">
          <div>
            <h2 class="hero-fee-title">Pending Fee Balance</h2>
            <div class="hero-fee-meta">
              ${SVG.clock()}
              <span>Status: <strong>${escapeHtml(fees.overallStatus || 'Up to date')}</strong></span>
            </div>
          </div>
          ${SVG.card3d()}
        </div>
        <div class="hero-fee-bottom">
          <span class="metric-amount">${formatINR(fees.remainingBalance)}</span>
          <button type="button" class="btn-pill-primary" id="home-view-fees-btn">View Fees</button>
        </div>
      </div>

      <!-- Services Horizontal Pastel Pills -->
      <div class="section-head">
        <h2 class="section-title">Services</h2>
      </div>
      <div class="services-strip">
        <button type="button" class="service-pill service-blue" data-go="student-attendance">
          <span class="service-pill-icon" style="color:#4089ED;">${SVG.navAttendance()}</span>
          <span>Attendance</span>
        </button>
        <button type="button" class="service-pill service-green" data-go="student-fees">
          <span class="service-pill-icon" style="color:#1B7A3B;">${SVG.navFees()}</span>
          <span>Fees</span>
        </button>
        <button type="button" class="service-pill service-lavender" data-go="student-tasks">
          <span class="service-pill-icon" style="color:#5B3FC4;">${SVG.tasks()}</span>
          <span>Tasks</span>
        </button>
        <button type="button" class="service-pill service-sky" data-go="student-schedule">
          <span class="service-pill-icon" style="color:#0369A1;">${SVG.calendar()}</span>
          <span>Schedule</span>
        </button>
        <button type="button" class="service-pill service-amber" data-go="student-results">
          <span class="service-pill-icon" style="color:#B45309;">${SVG.navResults()}</span>
          <span>Results</span>
        </button>
      </div>

      <!-- My Performance Section -->
      <div class="section-head">
        <h2 class="section-title">My Performance</h2>
        <button type="button" class="section-link" id="home-see-results">Full History</button>
      </div>
      <div class="card">
        ${d.results.latestResult ? `
          <div class="flex-between" style="margin-bottom:10px;">
            <div>
              <div style="font-size:12px;color:var(--text-secondary);">Latest: ${escapeHtml(d.results.latestResult.testName)}</div>
              <div style="font-size:18px;font-weight:700;">${d.results.latestResult.marksObtained}/${d.results.latestResult.maxMarks} <span style="font-size:13px;color:var(--primary-blue);">(${d.results.latestResult.percentage}%)</span></div>
            </div>
            <span class="badge badge-blue">Avg ${d.results.averagePercentage}%</span>
          </div>` : ''}
        <div id="home-perf-chart">${renderPerformanceChart(d.results.tests)}</div>
      </div>

      <!-- Upcoming Tasks -->
      <div class="section-head">
        <h2 class="section-title">Upcoming Tasks</h2>
        <button type="button" class="section-link" id="home-see-tasks">View All (${(d.tasks || []).length})</button>
      </div>
      <div class="stack-list">
        ${filteredTasks.length === 0 ? `
          <div class="card card-compact"><p class="item-sub" style="margin:0;">No tasks assigned right now.</p></div>
        ` : filteredTasks.slice(0, 3).map(t => `
          <button type="button" class="card card-compact card-interactive item-row" style="text-align:left;" data-task-id="${escapeHtml(t.taskId)}">
            <div class="item-main">
              <p class="item-title">${escapeHtml(t.title)}</p>
              <div class="item-sub">Due ${formatDateDisplay(t.dueDate)} • ${t.targetType === 'batch' ? 'Batch Task' : 'Personal Task'}</div>
            </div>
            <span class="badge ${t.assignmentStatus === 'completed' ? 'badge-green' : 'badge-lavender'}">
              ${t.assignmentStatus === 'completed' ? 'Done' : 'Pending'}
            </span>
          </button>
        `).join('')}
      </div>

      <!-- Notices -->
      <div class="section-head">
        <h2 class="section-title">Notices</h2>
      </div>
      <div class="stack-list">
        ${filteredNotices.length === 0 ? `
          <div class="card card-compact"><p class="item-sub" style="margin:0;">No active notices.</p></div>
        ` : filteredNotices.slice(0, 4).map(n => `
          <div class="card card-compact">
            <div class="flex-between">
              <strong style="font-size:14px;">${escapeHtml(n.title)}</strong>
              <span class="badge ${n.category === 'closure' || n.category === 'holiday' ? 'badge-rose' : 'badge-blue'}">${escapeHtml(n.category)}</span>
            </div>
            <p style="margin:6px 0 4px;font-size:13px;color:#4D5E78;">${escapeHtml(n.message)}</p>
            <div style="font-size:11.5px;color:var(--text-secondary);">${n.effectiveDate ? formatDateDisplay(n.effectiveDate) : formatDateDisplay(n.createdAt)}</div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#hdr-avatar-btn').addEventListener('click', () => navigate('student-profile'));
  container.querySelector('#hdr-notif-btn').addEventListener('click', () => openNoticesSheet(d.notices));
  container.querySelector('#banner-tasks-btn').addEventListener('click', () => navigate('student-tasks'));
  container.querySelector('#next-class-card').addEventListener('click', () => navigate('student-schedule'));
  container.querySelector('#home-view-fees-btn').addEventListener('click', () => navigate('student-fees'));
  container.querySelector('#home-see-results').addEventListener('click', () => navigate('student-results'));
  container.querySelector('#home-see-tasks').addEventListener('click', () => navigate('student-tasks'));
  container.querySelector('#student-quick-filter').addEventListener('click', () => navigate('student-schedule'));

  container.querySelectorAll('[data-go]').forEach(btn => {
    btn.addEventListener('click', () => navigate(btn.dataset.go));
  });

  const searchInput = container.querySelector('#student-search-input');
  searchInput.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderStudentHome(container, d);
    const nextInput = container.querySelector('#student-search-input');
    if (nextInput) {
      nextInput.focus();
      nextInput.setSelectionRange(nextInput.value.length, nextInput.value.length);
    }
  });

  container.querySelectorAll('[data-task-id]').forEach(card => {
    card.addEventListener('click', () => {
      const task = d.tasks.find(x => x.taskId === card.dataset.taskId);
      if (task) openStudentTaskSheet(task);
    });
  });

  bindChartEvents(container);
}

function bindChartEvents(container) {
  container.querySelectorAll('.chart-pt').forEach(pt => {
    pt.addEventListener('click', () => {
      state.selectedChartPoint = Number(pt.dataset.ptIdx);
      render();
    });
  });
}

function openNoticesSheet(notices) {
  openSheet('Notices & Alerts', `
    <div class="stack-list">
      ${(!notices || notices.length === 0) ? '<p class="item-sub">No notices posted.</p>' : notices.map(n => `
        <div class="card card-compact" style="background:#F7F9FD;">
          <div class="flex-between">
            <strong>${escapeHtml(n.title)}</strong>
            <span class="badge ${n.category === 'closure' || n.category === 'holiday' ? 'badge-rose' : 'badge-blue'}">${escapeHtml(n.category)}</span>
          </div>
          <p style="margin:6px 0 4px;font-size:13px;color:#4D5E78;">${escapeHtml(n.message)}</p>
          <div class="item-sub">${n.effectiveDate ? formatDateDisplay(n.effectiveDate) : formatDateDisplay(n.createdAt)}</div>
        </div>
      `).join('')}
    </div>
  `);
}

function openStudentTaskSheet(task) {
  openSheet('Task Details', `
    <div class="stack-list">
      <div class="flex-between">
        <span class="badge badge-lavender">${task.targetType === 'batch' ? 'Batch Task' : 'Individual Task'}</span>
        <span class="badge ${task.assignmentStatus === 'completed' ? 'badge-green' : 'badge-amber'}">
          ${task.assignmentStatus === 'completed' ? 'Completed' : 'Pending'}
        </span>
      </div>
      <h3 style="margin:4px 0 0;font-size:17px;">${escapeHtml(task.title)}</h3>
      <div class="item-sub">Due Date: <strong>${formatDateDisplay(task.dueDate)}</strong></div>
      <div class="card card-compact" style="background:#F7F9FD;white-space:pre-wrap;font-size:13.5px;color:#2D3A4F;">${escapeHtml(task.instructions)}</div>
      <button type="button" id="toggle-task-done-btn" class="btn-pill-primary btn-block mt-8">
        ${task.assignmentStatus === 'completed' ? 'Mark as Pending' : 'Mark as Completed'}
      </button>
    </div>
  `, (body) => {
    body.querySelector('#toggle-task-done-btn').addEventListener('click', async () => {
      const nextStatus = task.assignmentStatus === 'completed' ? 'assigned' : 'completed';
      try {
        await callApi('toggleTaskCompletion', { taskId: task.taskId, status: nextStatus });
        closeSheet();
        await loadDashboardData(true);
        showToast('Task updated', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function renderStudentAttendance(container, d) {
  const att = d.attendanceSummary;
  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:8px;">
        <h1 class="welcome-title" style="font-size:21px;">My Attendance</h1>
        <span class="badge badge-blue">${escapeHtml(d.student.batchName || '')}</span>
      </header>
      <p class="welcome-subtitle">Holidays & cancelled classes are excluded from absences</p>
    </div>
    <div class="page-content">
      <div class="card">
        <div class="flex-between">
          <div>
            <div style="font-size:12.5px;color:var(--text-secondary);">Overall Attendance</div>
            <div class="metric-amount" style="font-size:32px;color:var(--primary-blue);">${att.totalRecorded ? att.percentage + '%' : '—'}</div>
          </div>
          <div style="text-align:right;font-size:13px;">
            <div>Recorded Classes: <strong>${att.totalRecorded}</strong></div>
            <div style="color:var(--pastel-green-text);">Present: <strong>${att.presentCount}</strong>${att.lateCount ? ` (+${att.lateCount} Late)` : ''}</div>
            <div style="color:var(--pastel-rose-text);">Absent: <strong>${att.absentCount}</strong></div>
          </div>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">Attendance History</h2></div>
      <div class="stack-list">
        ${(!att.history || att.history.length === 0) ? `
          <div class="empty-state">
            <div class="empty-icon-wrap">${SVG.navAttendance()}</div>
            <p class="empty-title">No attendance recorded yet</p>
            <p class="empty-desc">Your attendance entries will appear here after classes.</p>
          </div>
        ` : att.history.map(item => {
          const badgeClass = item.status === 'present' ? 'badge-green'
            : item.status === 'absent' ? 'badge-rose'
            : item.status === 'late' ? 'badge-amber' : 'badge-muted';
          return `
            <div class="card card-compact item-row">
              <div class="item-main">
                <p class="item-title">${formatDateDisplay(item.classDate)}</p>
                <div class="item-sub">${escapeHtml(item.batchName || d.student.batchName)}${item.remarks ? ` • ${escapeHtml(item.remarks)}` : ''}</div>
              </div>
              <span class="badge ${badgeClass}" style="text-transform:capitalize;">${escapeHtml(item.status)}</span>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
}

function renderStudentFees(container, d) {
  const f = d.fees;
  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:8px;">
        <h1 class="welcome-title" style="font-size:21px;">Fees & Receipts</h1>
        <span class="badge ${f.remainingBalance <= 0 ? 'badge-green' : 'badge-amber'}">${escapeHtml(f.overallStatus)}</span>
      </header>
      <p class="welcome-subtitle">Official payment history & downloadable receipts</p>
    </div>

    <div class="page-content">
      <div class="card">
        <div class="kpi-grid" style="gap:10px;">
          <div>
            <div class="item-sub">Total Payable</div>
            <div style="font-size:18px;font-weight:700;">${formatINR(f.totalPayable)}</div>
          </div>
          <div>
            <div class="item-sub">Total Paid</div>
            <div style="font-size:18px;font-weight:700;color:var(--pastel-green-text);">${formatINR(f.totalReceived)}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="flex-between">
          <span style="font-size:13.5px;color:var(--text-secondary);">Remaining Balance</span>
          <strong style="font-size:21px;color:${f.remainingBalance > 0 ? 'var(--pastel-rose-text)' : 'var(--pastel-green-text)'};">${formatINR(f.remainingBalance)}</strong>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">Billing Periods</h2></div>
      <div class="stack-list">
        ${(!f.records || f.records.length === 0) ? `
          <div class="empty-state"><p class="empty-title">No fee records yet</p></div>
        ` : f.records.map(r => `
          <div class="card card-compact">
            <div class="flex-between">
              <div>
                <strong style="font-size:14.5px;">${escapeHtml(r.billingPeriod)}</strong>
                <div class="item-sub">${escapeHtml(r.batchNameSnapshot)} • Due ${formatDateDisplay(r.dueDate)}</div>
              </div>
              <span class="badge ${r.status === 'paid' ? 'badge-green' : r.status === 'partial' ? 'badge-amber' : 'badge-rose'}" style="text-transform:capitalize;">${escapeHtml(r.status)}</span>
            </div>
            <div class="divider"></div>
            <div class="flex-between" style="font-size:13px;">
              <span>Payable: <strong>${formatINR(r.totalPayable)}</strong></span>
              <span>Paid: <strong>${formatINR(r.amountReceived)}</strong></span>
              <span>Bal: <strong>${formatINR(r.remainingBalance)}</strong></span>
            </div>
          </div>
        `).join('')}
      </div>

      <div class="section-head"><h2 class="section-title">Payment Receipts (PDF)</h2></div>
      <div class="stack-list">
        ${(!f.receipts || f.receipts.length === 0) ? `
          <div class="card card-compact"><p class="item-sub" style="margin:0;">Receipts appear here after payments are recorded.</p></div>
        ` : f.receipts.map(rc => `
          <div class="card card-compact item-row">
            <div class="item-main">
              <p class="item-title">${escapeHtml(rc.receiptNumber)}</p>
              <div class="item-sub">${formatDateDisplay(rc.paymentDate)} • ${escapeHtml(rc.billingPeriod)} • Paid ${formatINR(rc.amountReceived)}</div>
            </div>
            <button type="button" class="btn-pill-secondary" data-receipt-id="${escapeHtml(rc.receiptId)}">
              ${SVG.download()}
              <span>PDF</span>
            </button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-receipt-id]').forEach(btn => {
    btn.addEventListener('click', () => handleDownloadReceipt(btn.dataset.receiptId));
  });
}

function renderStudentResults(container, d) {
  const res = d.results;
  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:8px;">
        <h1 class="welcome-title" style="font-size:21px;">My Performance</h1>
        <span class="badge badge-blue">Avg ${res.averagePercentage}%</span>
      </header>
      <p class="welcome-subtitle">Published test scores & progress trend</p>
    </div>

    <div class="page-content">
      ${res.latestResult ? `
        <div class="card">
          <div class="flex-between">
            <div>
              <div class="item-sub">Latest Published Test</div>
              <strong style="font-size:16px;">${escapeHtml(res.latestResult.testName)}</strong>
              <div class="item-sub">${formatDateDisplay(res.latestResult.testDate)} • ${escapeHtml(res.latestResult.subject || '')}</div>
            </div>
            <div style="text-align:right;">
              <div style="font-size:24px;font-weight:700;color:var(--primary-blue);">${res.latestResult.percentage}%</div>
              <div class="item-sub">${res.latestResult.marksObtained} / ${res.latestResult.maxMarks}</div>
            </div>
          </div>
        </div>` : ''}

      <div class="card">
        <h2 class="section-title" style="margin-bottom:10px;">Score Trend</h2>
        ${renderPerformanceChart(res.tests)}
      </div>

      <div class="section-head"><h2 class="section-title">Test History</h2></div>
      <div class="stack-list">
        ${(!res.tests || res.tests.length === 0) ? `
          <div class="card card-compact"><p class="item-sub" style="margin:0;">No published results available yet.</p></div>
        ` : [...res.tests].reverse().map(t => `
          <div class="card card-compact item-row">
            <div class="item-main">
              <p class="item-title">${escapeHtml(t.testName)}</p>
              <div class="item-sub">${formatDateDisplay(t.testDate)}${t.subject ? ` • ${escapeHtml(t.subject)}` : ''}${t.remarks ? ` • ${escapeHtml(t.remarks)}` : ''}</div>
            </div>
            <div style="text-align:right;">
              <strong style="font-size:15px;">${t.marksObtained}/${t.maxMarks}</strong>
              <div><span class="badge badge-blue">${t.percentage}%</span></div>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
  bindChartEvents(container);
}

function renderStudentTasks(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn" aria-label="Back">${SVG.back()}</button>
      <h1 class="sub-header-title">Assigned Tasks</h1>
      <div style="width:40px;"></div>
    </div>
    <div class="page-content mt-8">
      ${(!d.tasks || d.tasks.length === 0) ? `
        <div class="empty-state">
          <div class="empty-icon-wrap">${SVG.tasks()}</div>
          <p class="empty-title">All caught up!</p>
          <p class="empty-desc">No tasks assigned to you or your batch right now.</p>
        </div>
      ` : `<div class="stack-list">${d.tasks.map(t => `
        <button type="button" class="card card-compact card-interactive" style="text-align:left;" data-task-id="${escapeHtml(t.taskId)}">
          <div class="flex-between">
            <strong style="font-size:15px;">${escapeHtml(t.title)}</strong>
            <span class="badge ${t.assignmentStatus === 'completed' ? 'badge-green' : 'badge-lavender'}">
              ${t.assignmentStatus === 'completed' ? 'Done' : 'Pending'}
            </span>
          </div>
          <p style="margin:6px 0 6px;font-size:13px;color:#4D5E78;">${escapeHtml(t.instructions)}</p>
          <div class="item-sub">Due ${formatDateDisplay(t.dueDate)} • ${t.targetType === 'batch' ? 'Batch Assignment' : 'Personal Assignment'}</div>
        </button>
      `).join('')}</div>`}
    </div>
  `;
  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelectorAll('[data-task-id]').forEach(el => {
    el.addEventListener('click', () => {
      const task = d.tasks.find(x => x.taskId === el.dataset.taskId);
      if (task) openStudentTaskSheet(task);
    });
  });
}

function renderStudentSchedule(container, d) {
  const sched = d.weeklySchedule || [];
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn" aria-label="Back">${SVG.back()}</button>
      <h1 class="sub-header-title">Class Schedule</h1>
      <div style="width:40px;"></div>
    </div>
    <div class="page-content mt-8">
      <div class="card card-compact">
        <div class="flex-between">
          <div>
            <div class="item-sub">Batch</div>
            <strong>${escapeHtml(d.student.batchName || 'Unassigned')}</strong>
          </div>
          <span class="badge badge-blue">IST (Asia/Kolkata)</span>
        </div>
      </div>

      <div class="section-head"><h2 class="section-title">Upcoming 14 Days</h2></div>
      <div class="stack-list">
        ${sched.length === 0 ? `
          <div class="empty-state"><p class="empty-title">No upcoming classes scheduled</p></div>
        ` : sched.map(item => {
          const badgeCls = item.status === 'Holiday' || item.status === 'Closed' ? 'badge-rose'
            : item.status === 'Timing Changed' ? 'badge-amber' : 'badge-green';
          return `
            <div class="card card-compact item-row">
              <div class="item-main">
                <p class="item-title">${escapeHtml(item.dayName)}, ${formatDateDisplay(item.date)}</p>
                <div class="item-sub">
                  ${item.status === 'Holiday' || item.status === 'Closed'
                    ? escapeHtml(item.note || 'No class on this date')
                    : `${formatTime12h(item.startTime)} – ${formatTime12h(item.endTime)}${item.note ? ` • ${escapeHtml(item.note)}` : ''}`}
                </div>
              </div>
              <span class="badge ${badgeCls}">${escapeHtml(item.status)}</span>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;
  container.querySelector('#back-btn').addEventListener('click', goBack);
}

function renderStudentProfile(container, d) {
  const s = d.student;
  container.innerHTML = `
    <div class="hero-surface" style="text-align:center;padding-bottom:22px;">
      <div class="avatar-circle avatar-lg" style="margin:6px auto 12px;">${escapeHtml(getInitials(s.fullName))}</div>
      <h1 class="welcome-title" style="font-size:21px;">${escapeHtml(s.fullName)}</h1>
      <p class="welcome-subtitle" style="justify-content:center;">${escapeHtml(s.studentId)} • ${escapeHtml(s.batchName || (s.requestedBatchName ? 'Requested: '+s.requestedBatchName : 'Unassigned'))}</p>
    </div>

    <div class="page-content">
      <div class="card">
        <h2 class="section-title" style="margin-bottom:10px;">Account Details</h2>
        <div class="stack-list" style="gap:8px;font-size:13.5px;">
          <div class="flex-between"><span class="item-sub">Student ID</span><strong>${escapeHtml(s.studentId)}</strong></div>
          <div class="flex-between"><span class="item-sub">Batch</span><strong>${escapeHtml(s.batchName || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Phone</span><strong>${escapeHtml(s.phone || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Emergency Contact</span><strong>${escapeHtml(s.parentName || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Emergency Contact Mobile</span><strong>${escapeHtml(s.parentPhone || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Joined Date</span><strong>${formatDateDisplay(s.joinedDate)}</strong></div>
          <div class="flex-between"><span class="item-sub">Status</span><span class="badge badge-green">${escapeHtml(s.status)}</span></div>
        </div>
        <p class="item-sub mt-12">Contact Sir if any administrative profile details need updating.</p>
      </div>

      <div class="card">
        <h2 class="section-title" style="margin-bottom:12px;">Change Password</h2>
        <form id="student-pwd-form" class="form-stack">
          <div class="form-field">
            <label class="form-label">Current Password</label>
            <input type="password" name="currentPassword" class="input-control" required>
          </div>
          <div class="form-field">
            <label class="form-label">New Password (min 8 chars)</label>
            <input type="password" name="newPassword" class="input-control" minlength="8" required>
          </div>
          <div class="form-field"><label class="form-label">Confirm New Password</label><input type="password" name="confirmPassword" class="input-control" required minlength="8"></div><button type="submit" class="btn-pill-primary btn-block">Update Password</button>
        </form>
      </div>

      <button type="button" id="logout-btn" class="btn-pill-danger btn-block">Sign Out</button>
    </div>
  `;

  container.querySelector('#student-pwd-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if(fd.get('newPassword')!==fd.get('confirmPassword')){showToast('Passwords do not match.','error');return;}
    try {
      await callApi('changePassword', {
        currentPassword: fd.get('currentPassword'),
        newPassword: fd.get('newPassword'), confirmPassword:fd.get('confirmPassword')
      });
      e.target.reset();
      showToast('Password updated successfully', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  });

  container.querySelector('#logout-btn').addEventListener('click', handleLogout);
}

/* ============================================================================
 * ADMIN VIEWS (SIR)
 * ============================================================================ */
function renderAdminViews(container) {
  const d = state.adminData;
  if (!d) {
    container.innerHTML = `<div class="page-content mt-12"><button class="btn-pill-primary" id="retry-load">Reload Admin Dashboard</button></div>`;
    container.querySelector('#retry-load').addEventListener('click', () => loadDashboardData());
    return;
  }

  switch (state.activeView) {
    case 'admin-home': renderAdminHome(container, d); break;
    case 'admin-students': renderAdminStudents(container, d); break;
    case 'admin-attendance': renderAdminAttendance(container, d); break;
    case 'admin-fees': renderAdminFees(container, d); break;
    case 'admin-manage': renderAdminManageHub(container, d); break;
    case 'admin-batches': renderAdminBatches(container, d); break;
    case 'admin-schedule': renderAdminSchedule(container, d); break;
    case 'admin-tasks': renderAdminTasks(container, d); break;
    case 'admin-results': renderAdminResults(container, d); break;
    case 'admin-notices': renderAdminNotices(container, d); break;
    case 'admin-profile': renderAdminProfile(container, d); break;
    default: renderAdminHome(container, d);
  }
}

function renderAdminHome(container, d) {
  const st = d.stats;
  const q = state.searchQuery.trim().toLowerCase();
  const matchedStudents = q
    ? (d.students || []).filter(s => s.fullName.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q) || (s.phone || '').includes(q))
    : [];
  const pendingApprovalStudents = (d.students || []).filter(s => Boolean(s.requestedBatchId));

  container.innerHTML = `
    <div class="hero-surface">
      <header class="top-header">
        <div class="header-left">
          <button type="button" class="avatar-circle" id="admin-avatar-btn" aria-label="Admin profile">SIR</button>
          <div class="brand-chip">
            ${SVG.logo(22)}
            <span class="brand-chip-text">GEL Admin</span>
          </div>
        </div>
        <button type="button" class="icon-circle-btn" id="admin-logs-btn" aria-label="Activity Logs">
          ${SVG.bell()}
        </button>
      </header>

      <h1 class="welcome-title">Welcome back,<br>${escapeHtml(state.session.user.fullName || 'Sir')}</h1>
      <p class="welcome-subtitle">Gurukul Easy Learning • ${formatDateDisplay(getTodayIST())}</p>

      <div class="search-pill">
        ${SVG.search()}
        <input type="search" id="admin-search-input" placeholder="Search students by name or ID..." value="${escapeHtml(state.searchQuery)}">
        <button type="button" class="search-filter-btn" id="admin-go-students" aria-label="Students">${SVG.sliders()}</button>
      </div>
    </div>

    <div class="page-content">
      ${q ? `
        <div class="card card-compact">
          <div class="section-head" style="margin-bottom:8px;">
            <h2 class="section-title">Search Results (${matchedStudents.length})</h2>
          </div>
          ${matchedStudents.length === 0 ? '<p class="item-sub">No matching students.</p>' : `
            <div class="stack-list">
              ${matchedStudents.slice(0, 5).map(s => `
                <button type="button" class="item-row" style="text-align:left;padding:6px 0;" data-open-student="${escapeHtml(s.studentId)}">
                  <div class="item-main">
                    <p class="item-title">${escapeHtml(s.fullName)}</p>
                    <div class="item-sub">${escapeHtml(s.studentId)} • ${escapeHtml(s.batchName || 'No Batch')}</div>
                  </div>
                  <span class="badge ${s.status === 'active' ? 'badge-green' : 'badge-muted'}">${escapeHtml(s.status)}</span>
                </button>
              `).join('')}
            </div>`}
        </div>` : ''}

      <!-- Highlighted Blue Status Pill -->
      <button type="button" class="gradient-status-pill" id="admin-today-banner">
        <span class="pill-icon-badge" style="color:var(--primary-blue);">${SVG.calendar()}</span>
        <span class="pill-text-wrap">
          <span class="pill-main-text">${st.todaysClassesCount} ${st.todaysClassesCount === 1 ? 'Class' : 'Classes'} Scheduled Today</span>
          <span class="pill-sub-text">Tap to mark attendance or manage today's schedule</span>
        </span>
        <span class="pill-arrow">${SVG.arrowRight()}</span>
      </button>

      ${pendingApprovalStudents.length > 0 ? `
        <button type="button" class="alert-box alert-warn" id="admin-pending-banner" style="width:100%;text-align:left;justify-content:space-between;align-items:center;">
          <span><strong>${pendingApprovalStudents.length} Pending Batch ${pendingApprovalStudents.length === 1 ? 'Request' : 'Requests'}</strong> — Tap to review &amp; approve</span>
          <span>${SVG.arrowRight()}</span>
        </button>` : ''}

      <!-- Main White Hero Card: Fees Summary -->
      <div class="card hero-fee-card">
        <div class="hero-fee-top">
          <div>
            <h2 class="hero-fee-title">Fees Overview</h2>
            <div class="hero-fee-meta">
              ${SVG.clock()}
              <span>Collected: <strong>${formatINR(st.collectedFees)}</strong></span>
            </div>
          </div>
          ${SVG.card3d()}
        </div>
        <div class="hero-fee-bottom">
          <div>
            <div style="font-size:11.5px;color:var(--text-secondary);">Pending Dues</div>
            <span class="metric-amount">${formatINR(st.pendingFees)}</span>
          </div>
          <button type="button" class="btn-pill-primary" id="admin-go-fees">Manage Fees</button>
        </div>
      </div>

      <!-- Quick Actions Pastel Services Strip -->
      <div class="section-head"><h2 class="section-title">Quick Actions</h2></div>
      <div class="services-strip">
        <button type="button" class="service-pill service-blue" data-go="admin-attendance">
          <span class="service-pill-icon" style="color:#4089ED;">${SVG.navAttendance()}</span>
          <span>Attendance</span>
        </button>
        <button type="button" class="service-pill service-green" id="quick-pay-btn">
          <span class="service-pill-icon" style="color:#1B7A3B;">${SVG.navFees()}</span>
          <span>Record Fee</span>
        </button>
        <button type="button" class="service-pill service-lavender" id="quick-student-btn">
          <span class="service-pill-icon" style="color:#5B3FC4;">${SVG.navStudents()}</span>
          <span>Add Student</span>
        </button>
        <button type="button" class="service-pill service-sky" data-go="admin-tasks">
          <span class="service-pill-icon" style="color:#0369A1;">${SVG.tasks()}</span>
          <span>Tasks</span>
        </button>
        <button type="button" class="service-pill service-amber" data-go="admin-results">
          <span class="service-pill-icon" style="color:#B45309;">${SVG.navResults()}</span>
          <span>Results</span>
        </button>
      </div>

      <!-- Summary KPI Grid -->
      <div class="section-head"><h2 class="section-title">Coaching Summary</h2></div>
      <div class="kpi-grid">
        <button type="button" class="kpi-card" data-go="admin-students">
          <div class="kpi-top">
            <span class="kpi-icon service-blue" style="color:#4089ED;">${SVG.navStudents()}</span>
            <span class="badge badge-blue">${st.activeStudents} active</span>
          </div>
          <div class="kpi-value">${st.totalStudents}</div>
          <div class="kpi-label">Students</div>
        </button>

        <button type="button" class="kpi-card" data-go="admin-batches">
          <div class="kpi-top">
            <span class="kpi-icon service-lavender" style="color:#5B3FC4;">${SVG.navManage()}</span>
            <span class="badge badge-lavender">Batches</span>
          </div>
          <div class="kpi-value">${st.activeBatches}</div>
          <div class="kpi-label">Active Batches</div>
        </button>

        <button type="button" class="kpi-card" data-go="admin-attendance">
          <div class="kpi-top">
            <span class="kpi-icon service-green" style="color:#1B7A3B;">${SVG.navAttendance()}</span>
            <span class="badge badge-green">Overall</span>
          </div>
          <div class="kpi-value">${st.attendanceOverallPct == null ? '—' : st.attendanceOverallPct + '%'}</div>
          <div class="kpi-label">Attendance Rate</div>
        </button>

        <button type="button" class="kpi-card" data-go="admin-tasks">
          <div class="kpi-top">
            <span class="kpi-icon service-amber" style="color:#B45309;">${SVG.tasks()}</span>
            <span class="badge badge-amber">${st.publishedTestsCount} pub</span>
          </div>
          <div class="kpi-value">${st.activeTasksCount}</div>
          <div class="kpi-label">Active Tasks</div>
        </button>
      </div>

      <!-- Today's Classes -->
      <div class="section-head">
        <h2 class="section-title">Today's Classes</h2>
        <button type="button" class="section-link" data-go="admin-schedule">Schedule</button>
      </div>
      <div class="stack-list">
        ${(!d.todaysClasses || d.todaysClasses.length === 0) ? `
          <div class="card card-compact"><p class="item-sub" style="margin:0;">No classes scheduled for today.</p></div>
        ` : d.todaysClasses.map(c => `
          <div class="card card-compact item-row">
            <div class="item-main">
              <p class="item-title">${escapeHtml(c.batchName)}</p>
              <div class="item-sub">${c.status === 'Holiday' || c.status === 'Closed' ? escapeHtml(c.note || 'Closed') : `${formatTime12h(c.startTime)} – ${formatTime12h(c.endTime)}`}</div>
            </div>
            <span class="badge ${c.status === 'Holiday' || c.status === 'Closed' ? 'badge-rose' : 'badge-green'}">${escapeHtml(c.status)}</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#admin-avatar-btn').addEventListener('click', () => navigate('admin-profile'));
  container.querySelector('#admin-logs-btn').addEventListener('click', () => openActivityLogsSheet(d.activityLogs));
  container.querySelector('#admin-today-banner').addEventListener('click', () => navigate('admin-attendance'));
  container.querySelector('#admin-pending-banner')?.addEventListener('click', () => {
    state.studentsFilter = { batchId: 'ALL', status: 'pending', query: '' };
    navigate('admin-students');
  });
  container.querySelector('#admin-go-fees').addEventListener('click', () => navigate('admin-fees'));
  container.querySelector('#admin-go-students').addEventListener('click', () => navigate('admin-students'));
  container.querySelector('#quick-pay-btn').addEventListener('click', () => openRecordPaymentSheet(d));
  container.querySelector('#quick-student-btn').addEventListener('click', () => openStudentFormSheet(d, null));

  container.querySelectorAll('[data-go]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.go));
  });

  container.querySelectorAll('[data-open-student]').forEach(el => {
    el.addEventListener('click', () => {
      const stu = d.students.find(x => x.studentId === el.dataset.openStudent);
      if (stu) openStudentDetailSheet(d, stu);
    });
  });

  const searchEl = container.querySelector('#admin-search-input');
  searchEl.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderAdminHome(container, d);
    const reFocus = container.querySelector('#admin-search-input');
    if (reFocus) {
      reFocus.focus();
      reFocus.setSelectionRange(reFocus.value.length, reFocus.value.length);
    }
  });
}

function openActivityLogsSheet(logs) {
  openSheet('Recent Activity Logs', `
    <div class="stack-list">
      ${(!logs || logs.length === 0) ? '<p class="item-sub">No activity logs yet.</p>' : logs.map(l => `
        <div class="card card-compact" style="background:#F7F9FD;">
          <div class="flex-between">
            <strong style="font-size:13px;">${escapeHtml(l.action)}</strong>
            <span class="badge badge-muted">${escapeHtml(l.actorRole)}</span>
          </div>
          <div class="item-sub">${escapeHtml(l.details)}</div>
          <div style="font-size:11px;color:var(--text-muted);margin-top:4px;">${escapeHtml(l.timestamp)}</div>
        </div>
      `).join('')}
    </div>
  `);
}

/* ---------- ADMIN: STUDENTS ---------- */
function renderAdminStudents(container, d) {
  const f = state.studentsFilter;
  const q = f.query.trim().toLowerCase();
  const list = (d.students || []).filter(s => {
    if (f.batchId !== 'ALL' && s.batchId !== f.batchId) return false;
    if (f.status === 'pending') {
      if (!s.requestedBatchId) return false;
    } else if (f.status !== 'ALL' && s.status !== f.status) {
      return false;
    }
    if (q && !s.fullName.toLowerCase().includes(q) && !s.studentId.toLowerCase().includes(q) && !(s.phone || '').includes(q)) return false;
    return true;
  });

  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:12px;">
        <h1 class="welcome-title" style="font-size:21px;">Students (${list.length})</h1>
        <button type="button" class="btn-pill-primary" id="add-student-btn">
          ${SVG.plus()}
          <span>Add Student</span>
        </button>
      </header>

      <div class="search-pill" style="margin-top:0;">
        ${SVG.search()}
        <input type="search" id="stu-search-input" placeholder="Search name, ID, phone..." value="${escapeHtml(f.query)}">
      </div>
    </div>

    <div class="page-content">
      <div class="filter-strip">
        <button type="button" class="filter-chip ${f.batchId === 'ALL' ? 'active' : ''}" data-batch-filter="ALL">All Batches</button>
        ${(d.batches || []).map(b => `
          <button type="button" class="filter-chip ${f.batchId === b.batchId ? 'active' : ''}" data-batch-filter="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)}</button>
        `).join('')}
      </div>

      <div class="segmented">
        <button type="button" class="seg-btn ${f.status === 'ALL' ? 'active' : ''}" data-status-filter="ALL">All</button>
        <button type="button" class="seg-btn ${f.status === 'active' ? 'active' : ''}" data-status-filter="active">Active</button>
        <button type="button" class="seg-btn ${f.status === 'pending' ? 'active' : ''}" data-status-filter="pending">Pending</button>
        <button type="button" class="seg-btn ${f.status === 'inactive' ? 'active' : ''}" data-status-filter="inactive">Inactive</button>
      </div>

      <div class="stack-list">
        ${list.length === 0 ? `
          <div class="empty-state">
            <div class="empty-icon-wrap">${SVG.navStudents()}</div>
            <p class="empty-title">No students found</p>
            <p class="empty-desc">Try adjusting your filters or tap Add Student.</p>
          </div>
        ` : list.map(s => `
          <button type="button" class="card card-compact card-interactive item-row" style="text-align:left;" data-stu-id="${escapeHtml(s.studentId)}">
            <div class="header-left" style="flex:1;min-width:0;">
              <div class="avatar-circle">${escapeHtml(getInitials(s.fullName))}</div>
              <div class="item-main">
                <p class="item-title">${escapeHtml(s.fullName)}</p>
                <div class="item-sub">${escapeHtml(s.studentId)} • ${escapeHtml(s.batchName || (s.requestedBatchName ? 'Requested: '+s.requestedBatchName : 'Unassigned'))}</div>
              </div>
            </div>
            <div style="text-align:right;flex-shrink:0;">
              <span class="badge ${s.requestedBatchId ? 'badge-amber' : (s.status === 'active' ? 'badge-green' : 'badge-muted')}">${s.requestedBatchId ? 'Pending' : escapeHtml(s.status)}</span>
              ${s.pendingBalance > 0 ? `<div style="font-size:11.5px;color:var(--pastel-rose-text);margin-top:3px;font-weight:600;">Due ${formatINR(s.pendingBalance)}</div>` : ''}
            </div>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#add-student-btn').addEventListener('click', () => openStudentFormSheet(d, null));
  const sInput = container.querySelector('#stu-search-input');
  sInput.addEventListener('input', (e) => {
    state.studentsFilter.query = e.target.value;
    renderAdminStudents(container, d);
    const nf = container.querySelector('#stu-search-input');
    if (nf) { nf.focus(); nf.setSelectionRange(nf.value.length, nf.value.length); }
  });

  container.querySelectorAll('[data-batch-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.studentsFilter.batchId = btn.dataset.batchFilter;
      renderAdminStudents(container, d);
    });
  });

  container.querySelectorAll('[data-status-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.studentsFilter.status = btn.dataset.statusFilter;
      renderAdminStudents(container, d);
    });
  });

  container.querySelectorAll('[data-stu-id]').forEach(btn => {
    btn.addEventListener('click', () => {
      const stu = d.students.find(x => x.studentId === btn.dataset.stuId);
      if (stu) openStudentDetailSheet(d, stu);
    });
  });
}

function openStudentDetailSheet(d, stu) {
  const history = (d.batchHistory || []).filter(h => h.studentId === stu.studentId);
  openSheet('Student Profile', `
    <div class="stack-list">
      <div class="flex-between">
        <div class="header-left">
          <div class="avatar-circle">${escapeHtml(getInitials(stu.fullName))}</div>
          <div>
            <strong style="font-size:16px;">${escapeHtml(stu.fullName)}</strong>
            <div class="item-sub">${escapeHtml(stu.studentId)} • @${escapeHtml(stu.username || stu.studentId)}</div>
          </div>
        </div>
        <span class="badge ${stu.status === 'active' ? 'badge-green' : 'badge-muted'}">${escapeHtml(stu.status)}</span>
      </div>

      <div class="card card-compact" style="background:#F7F9FD;">
        <div class="stack-list" style="gap:7px;font-size:13px;">
          <div class="flex-between"><span class="item-sub">Current Batch</span><strong>${escapeHtml(stu.batchName || 'Unassigned')}</strong></div>
          <div class="flex-between"><span class="item-sub">Attendance</span><strong>${stu.attendancePct == null ? '—' : stu.attendancePct + '%'}</strong></div>
          <div class="flex-between"><span class="item-sub">Pending Fees</span><strong>${formatINR(stu.pendingBalance || 0)}</strong></div>
          <div class="flex-between"><span class="item-sub">Phone</span><strong>${escapeHtml(stu.phone || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Emergency Contact</span><strong>${escapeHtml(stu.parentName || '—')} (${escapeHtml(stu.parentPhone || '—')})</strong></div>
          <div class="flex-between"><span class="item-sub">Email</span><strong>${escapeHtml(stu.email || '—')}</strong></div>
          <div class="flex-between"><span class="item-sub">Joined</span><strong>${formatDateDisplay(stu.joinedDate)}</strong></div>
        </div>
      </div>

      <div class="form-row-2">
        <button type="button" id="stu-edit-btn" class="btn-pill-primary">Edit Profile</button>
        <button type="button" id="stu-move-btn" class="btn-pill-secondary">${stu.requestedBatchId ? "Approve Batch" : "Move Batch"}</button>
      </div>
      <div class="form-row-2">
        <button type="button" id="stu-reset-pwd-btn" class="btn-pill-secondary">Reset Password</button>
        <button type="button" id="stu-toggle-btn" class="btn-pill-danger">
          ${stu.status === 'active' ? 'Deactivate' : 'Activate'}
        </button>
      </div>

      ${history.length > 0 ? `
        <div class="divider"></div>
        <strong style="font-size:13.5px;">Batch Transfer History</strong>
        ${history.map(h => `
          <div class="item-sub" style="padding:6px 10px;background:#F7F9FD;border-radius:12px;">
            ${formatDateDisplay(h.effectiveDate)}: <strong>${escapeHtml(h.fromBatchName || h.fromBatchId || 'None')}</strong> → <strong>${escapeHtml(h.toBatchName || h.toBatchId)}</strong>
            ${h.reason ? ` (${escapeHtml(h.reason)})` : ''}
          </div>
        `).join('')}
      ` : ''}
    </div>
  `, (body) => {
    body.querySelector('#stu-edit-btn').addEventListener('click', () => openStudentFormSheet(d, stu));
    body.querySelector('#stu-move-btn').addEventListener('click', () => openMoveBatchSheet(d, stu));
    body.querySelector('#stu-reset-pwd-btn').addEventListener('click', () => openResetStudentPwdSheet(stu));
    body.querySelector('#stu-toggle-btn').addEventListener('click', async () => {
      try {
        const nextStatus = stu.status === 'active' ? 'inactive' : 'active';
        await callApi('toggleStudentStatus', { studentId: stu.studentId, status: nextStatus });
        closeSheet();
        await loadDashboardData(true);
        showToast(`Student ${nextStatus === 'active' ? 'activated' : 'deactivated'}`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openStudentFormSheet(d, existing) {
  const isEdit = Boolean(existing);
  openSheet(isEdit ? 'Edit Student' : 'New Student Profile', `
    <form id="student-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Full Name *</label>
        <input class="input-control" name="fullName" required value="${escapeHtml(existing ? existing.fullName : '')}" placeholder="e.g. Aarav Sharma">
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Student ID</label>
          <input class="input-control" name="studentId" readonly value="${escapeHtml(existing ? existing.studentId : '')}" placeholder="Assigned automatically">
        </div>
        <div class="form-field">
          <label class="form-label">Login Mobile Number *</label>
          <input class="input-control" name="phone" required type="tel" inputmode="numeric" pattern="[6-9][0-9]{9}" maxlength="10" value="${escapeHtml(existing ? (existing.phone || existing.username) : '')}" placeholder="10-digit mobile">
        </div>
      </div>
      ${!isEdit ? `
        <div class="form-field">
          <label class="form-label">Temporary Password *</label>
          <input class="input-control" name="password" type="password" minlength="8" required placeholder="Min 8 characters">
        </div>` : ''}
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Batch *</label>
          <select class="select-control" name="batchId" required>
            <option value="">Select Batch</option>
            ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}" ${existing && (existing.requestedBatchId || existing.batchId) === b.batchId ? 'selected' : ''}>${escapeHtml(b.batchName)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Joined Date</label>
          <input class="input-control" name="joinedDate" type="date" value="${escapeHtml(existing ? String(existing.joinedDate || '').slice(0, 10) : getTodayIST())}">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Email</label>
          <input class="input-control" name="email" type="email" value="${escapeHtml(existing ? existing.email : '')}" placeholder="optional">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Emergency Contact Name</label>
          <input class="input-control" name="parentName" value="${escapeHtml(existing ? existing.parentName : '')}">
        </div>
        <div class="form-field">
          <label class="form-label">Emergency Contact Mobile</label>
          <input class="input-control" name="parentPhone" type="tel" value="${escapeHtml(existing ? existing.parentPhone : '')}">
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Notes</label>
        <textarea class="textarea-control" name="notes" style="min-height:64px;">${escapeHtml(existing ? existing.notes : '')}</textarea>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">${isEdit ? 'Save Changes' : 'Create Student Account'}</button>
    </form>
  `, (body) => {
    body.querySelector('#student-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = e.target.querySelector('button[type="submit"]');
      btn.disabled = true;
      const fd = new FormData(e.target);
      const payload = Object.fromEntries(fd.entries());
      payload.isEdit = isEdit;
      try {
        await callApi('saveStudent', payload);
        closeSheet();
        await loadDashboardData(true);
        showToast(isEdit ? 'Student updated' : 'Student created', 'success');
      } catch (err) {
        showToast(err.message, 'error');
        btn.disabled = false;
      }
    });
  });
}

function openMoveBatchSheet(d, stu) {
  openSheet(`Move ${stu.fullName}`, `
    <form id="move-batch-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Target Batch</label>
        <select class="select-control" name="toBatchId" required>
          ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}" ${b.batchId === (stu.requestedBatchId || stu.batchId) ? 'selected' : ''}>${escapeHtml(b.batchName)} (${formatINR(b.monthlyFee)})</option>`).join('')}
        </select>
      </div>
      <div class="form-field">
        <label class="form-label">Reason / Note</label>
        <input class="input-control" name="reason" placeholder="e.g. Promoted to morning batch">
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Confirm Batch Assignment</button>
    </form>
  `, (body) => {
    body.querySelector('#move-batch-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('moveStudentBatch', {
          studentId: stu.studentId,
          toBatchId: fd.get('toBatchId'),
          reason: fd.get('reason')
        });
        closeSheet();
        await loadDashboardData(true);
        showToast('Batch assignment saved', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openResetStudentPwdSheet(stu) {
  openSheet(`Reset Password — ${stu.fullName}`, `
    <form id="reset-pwd-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Temporary Password (min 8 characters)</label>
        <input class="input-control" type="password" name="newPassword" minlength="8" required>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Reset Student Password</button>
    </form>
  `, (body) => {
    body.querySelector('#reset-pwd-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('resetStudentPassword', {
          studentId: stu.studentId,
          newPassword: fd.get('newPassword')
        });
        closeSheet();
        showToast('Password reset — student can sign in with the new password', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

/* ---------- ADMIN: ATTENDANCE ---------- */
async function loadAttendanceSheetData(batchId, classDate) {
  if (!batchId || !classDate) return;
  try {
    const res = await callApi('getBatchAttendance', { batchId, classDate });
    state.attendanceDraft = {
      batchId,
      classDate,
      entries: res.entries || [],
      holidayWarning: res.holidayWarning || null,
      loaded: true
    };
    render();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

function renderAdminAttendance(container, d) {
  const batches = d.batches || [];
  if (!state.attendanceDraft.batchId && batches.length > 0) {
    state.attendanceDraft.batchId = batches[0].batchId;
  }
  if (!state.attendanceDraft.classDate) {
    state.attendanceDraft.classDate = getTodayIST();
  }

  const draft = state.attendanceDraft;

  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:8px;">
        <h1 class="welcome-title" style="font-size:21px;">Attendance</h1>
        <span class="badge badge-blue">Duplicate-Safe</span>
      </header>
      <p class="welcome-subtitle">Select batch & date to mark or correct entries</p>
    </div>

    <div class="page-content">
      <div class="card">
        <div class="form-stack">
          <div class="form-row-2">
            <div class="form-field">
              <label class="form-label">Batch</label>
              <select id="att-batch-select" class="select-control">
                ${batches.map(b => `<option value="${escapeHtml(b.batchId)}" ${b.batchId === draft.batchId ? 'selected' : ''}>${escapeHtml(b.batchName)}</option>`).join('')}
              </select>
            </div>
            <div class="form-field">
              <label class="form-label">Class Date</label>
              <input id="att-date-input" type="date" class="input-control" value="${escapeHtml(draft.classDate)}">
            </div>
          </div>
          <button type="button" id="att-load-btn" class="btn-pill-secondary btn-block">Load Batch Register</button>
        </div>
      </div>

      ${draft.holidayWarning ? `
        <div class="alert-box alert-warn">
          <span><strong>Holiday / Closure Notice:</strong> ${escapeHtml(draft.holidayWarning)}</span>
        </div>` : ''}

      ${draft.loaded ? `
        <div class="flex-between">
          <strong style="font-size:14.5px;">Students (${draft.entries.length})</strong>
          <button type="button" id="att-all-present" class="btn-pill-secondary" style="padding:6px 12px;font-size:12px;">Mark All Present</button>
        </div>
        <div class="stack-list">
          ${draft.entries.length === 0 ? `
            <div class="empty-state"><p class="empty-title">No active students in this batch</p></div>
          ` : draft.entries.map((entry, idx) => `
            <div class="card card-compact">
              <div class="item-row">
                <div class="item-main">
                  <p class="item-title">${escapeHtml(entry.fullName)}</p>
                  <div class="item-sub">${escapeHtml(entry.studentId)}</div>
                </div>
                <div class="att-toggle-group">
                  <button type="button" class="att-pill ${entry.status === 'present' ? 'active-present' : ''}" data-att-idx="${idx}" data-att-val="present">P</button>
                  <button type="button" class="att-pill ${entry.status === 'absent' ? 'active-absent' : ''}" data-att-idx="${idx}" data-att-val="absent">A</button>
                  <button type="button" class="att-pill ${entry.status === 'late' ? 'active-late' : ''}" data-att-idx="${idx}" data-att-val="late">Late</button>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
        ${draft.entries.length > 0 ? `<button type="button" id="att-save-btn" class="btn-pill-primary btn-block">Save Attendance</button>` : ''}
      ` : `
        <div class="card card-compact">
          <p class="item-sub" style="margin:0;">Tap <strong>Load Batch Register</strong> to mark or correct attendance for the selected date.</p>
        </div>
      `}
    </div>
  `;

  container.querySelector('#att-batch-select').addEventListener('change', (e) => {
    state.attendanceDraft.batchId = e.target.value;
    state.attendanceDraft.loaded = false;
  });
  container.querySelector('#att-date-input').addEventListener('change', (e) => {
    state.attendanceDraft.classDate = e.target.value;
    state.attendanceDraft.loaded = false;
  });
  container.querySelector('#att-load-btn').addEventListener('click', () => {
    loadAttendanceSheetData(state.attendanceDraft.batchId, state.attendanceDraft.classDate);
  });

  if (draft.loaded) {
    container.querySelector('#att-all-present')?.addEventListener('click', () => {
      state.attendanceDraft.entries.forEach(e => { e.status = 'present'; });
      renderAdminAttendance(container, d);
    });
    container.querySelectorAll('[data-att-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.attIdx);
        state.attendanceDraft.entries[idx].status = btn.dataset.attVal;
        renderAdminAttendance(container, d);
      });
    });
    container.querySelector('#att-save-btn')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span><span>Saving...</span>`;
      try {
        await callApi('saveBatchAttendance', {
          batchId: draft.batchId,
          classDate: draft.classDate,
          entries: draft.entries.map(x => ({
            studentId: x.studentId,
            status: x.status || 'present',
            remarks: x.remarks || ''
          }))
        });
        await loadDashboardData(true);
        showToast('Attendance saved (duplicate-safe)', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Save Attendance';
      }
    });
  }
}

/* ---------- ADMIN: FEES & BRANDED PDF RECEIPTS ---------- */
function renderAdminFees(container, d) {
  const st = d.stats;
  const records = (d.feeRecords || []).filter(r => state.feesFilter === 'ALL' || r.status === state.feesFilter);
  const receipts = d.receipts || [];

  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:8px;">
        <h1 class="welcome-title" style="font-size:21px;">Fees & Receipts</h1>
        <button type="button" class="btn-pill-primary" id="fees-record-pay-btn">${SVG.plus()}<span>Collect</span></button>
      </header>
      <p class="welcome-subtitle">Collected ${formatINR(st.collectedFees)} • Pending ${formatINR(st.pendingFees)}</p>
    </div>

    <div class="page-content">
      <div class="form-row-2">
        <button type="button" id="fees-gen-btn" class="btn-pill-secondary">Generate Dues</button>
        <button type="button" id="fees-custom-btn" class="btn-pill-secondary">Add Custom Fee</button>
      </div>

      <div class="segmented">
        <button type="button" class="seg-btn ${state.feesTab === 'records' ? 'active' : ''}" data-ftab="records">Fee Records (${(d.feeRecords || []).length})</button>
        <button type="button" class="seg-btn ${state.feesTab === 'receipts' ? 'active' : ''}" data-ftab="receipts">Receipts (${receipts.length})</button>
      </div>

      ${state.feesTab === 'records' ? `
        <div class="filter-strip">
          ${['ALL', 'unpaid', 'partial', 'paid'].map(s => `
            <button type="button" class="filter-chip ${state.feesFilter === s ? 'active' : ''}" data-ffilter="${s}" style="text-transform:capitalize;">${s === 'ALL' ? 'All Status' : s}</button>
          `).join('')}
        </div>
        <div class="stack-list">
          ${records.length === 0 ? `
            <div class="empty-state"><p class="empty-title">No matching fee records</p></div>
          ` : records.map(r => `
            <div class="card card-compact">
              <div class="flex-between">
                <div>
                  <strong style="font-size:14.5px;">${escapeHtml(r.studentName || r.studentId)}</strong>
                  <div class="item-sub">${escapeHtml(r.billingPeriod)} • ${escapeHtml(r.batchNameSnapshot)}</div>
                </div>
                <span class="badge ${r.status === 'paid' ? 'badge-green' : r.status === 'partial' ? 'badge-amber' : 'badge-rose'}" style="text-transform:capitalize;">${escapeHtml(r.status)}</span>
              </div>
              <div class="divider"></div>
              <div class="flex-between" style="font-size:12.5px;">
                <span>Payable: <strong>${formatINR(r.totalPayable)}</strong></span>
                <span>Paid: <strong>${formatINR(r.amountReceived)}</strong></span>
                <span>Bal: <strong>${formatINR(r.remainingBalance)}</strong></span>
              </div>
              ${r.remainingBalance > 0 ? `
                <button type="button" class="btn-pill-primary btn-block mt-8" style="padding:8px 14px;font-size:12.5px;" data-pay-rec="${escapeHtml(r.feeRecordId)}">Record Payment</button>
              ` : ''}
            </div>
          `).join('')}
        </div>
      ` : `
        <div class="stack-list">
          ${receipts.length === 0 ? `
            <div class="empty-state"><p class="empty-title">No receipts issued yet</p></div>
          ` : receipts.map(rc => `
            <div class="card card-compact item-row">
              <div class="item-main">
                <p class="item-title">${escapeHtml(rc.studentNameSnapshot)}</p>
                <div class="item-sub">${escapeHtml(rc.receiptNumber)} • ${formatINR(rc.amountReceived)} • ${formatDateDisplay(rc.paymentDate)}</div>
              </div>
              <button type="button" class="btn-pill-secondary" data-reprint-id="${escapeHtml(rc.receiptId)}">
                ${SVG.download()}
                <span>Reprint</span>
              </button>
            </div>
          `).join('')}
        </div>
      `}
    </div>
  `;

  container.querySelector('#fees-record-pay-btn').addEventListener('click', () => openRecordPaymentSheet(d));
  container.querySelector('#fees-gen-btn').addEventListener('click', () => openGenerateFeesSheet(d));
  container.querySelector('#fees-custom-btn').addEventListener('click', () => openCustomFeeSheet(d));

  container.querySelectorAll('[data-ftab]').forEach(b => {
    b.addEventListener('click', () => { state.feesTab = b.dataset.ftab; renderAdminFees(container, d); });
  });
  container.querySelectorAll('[data-ffilter]').forEach(b => {
    b.addEventListener('click', () => { state.feesFilter = b.dataset.ffilter; renderAdminFees(container, d); });
  });
  container.querySelectorAll('[data-pay-rec]').forEach(b => {
    b.addEventListener('click', () => openRecordPaymentSheet(d, b.dataset.payRec));
  });
  container.querySelectorAll('[data-reprint-id]').forEach(b => {
    b.addEventListener('click', () => handleDownloadReceipt(b.dataset.reprintId));
  });
}

function openGenerateFeesSheet(d) {
  const defaultPeriod = new Intl.DateTimeFormat('en-IN', {
    timeZone: GEL_CONFIG.TIMEZONE,
    month: 'short',
    year: 'numeric'
  }).format(new Date());

  openSheet('Generate Batch Dues', `
    <form id="gen-fees-form" class="form-stack">
      <p class="item-sub" style="margin:0;">Creates fee records for all active students in a batch using the batch's current fee. Existing records for that period are preserved.</p>
      <div class="form-field">
        <label class="form-label">Batch</label>
        <select class="select-control" name="batchId" required>
          ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)} (${formatINR(b.monthlyFee)})</option>`).join('')}
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Billing Period</label>
          <input class="input-control" name="billingPeriod" value="${escapeHtml(defaultPeriod)}" required>
        </div>
        <div class="form-field">
          <label class="form-label">Due Date</label>
          <input class="input-control" name="dueDate" type="date" value="${getTodayIST()}" required>
        </div>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Generate Dues</button>
    </form>
  `, (body) => {
    body.querySelector('#gen-fees-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        const res = await callApi('generateFeeRecords', Object.fromEntries(fd.entries()));
        closeSheet();
        await loadDashboardData(true);
        showToast(`Created ${res.createdCount} fee record(s)`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openCustomFeeSheet(d) {
  openSheet('Add Student Billing Record', `
    <form id="custom-fee-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Student</label>
        <select class="select-control" name="studentId" required>
          ${(d.students || []).map(s => `<option value="${escapeHtml(s.studentId)}">${escapeHtml(s.fullName)} (${escapeHtml(s.studentId)})</option>`).join('')}
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Billing Period</label>
          <input class="input-control" name="billingPeriod" placeholder="e.g. Dec 2026" required>
        </div>
        <div class="form-field">
          <label class="form-label">Total Payable (₹)</label>
          <input class="input-control" name="totalPayable" type="number" min="1" step="1" required>
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Due Date</label>
        <input class="input-control" name="dueDate" type="date" value="${getTodayIST()}" required>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Create Fee Record</button>
    </form>
  `, (body) => {
    body.querySelector('#custom-fee-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('createCustomFeeRecord', Object.fromEntries(fd.entries()));
        closeSheet();
        await loadDashboardData(true);
        showToast('Fee record created', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function openRecordPaymentSheet(d, preselectedFeeRecordId = '') {
  const unpaidRecords = (d.feeRecords || []).filter(r => Number(r.remainingBalance) > 0);
  if (unpaidRecords.length === 0) {
    showToast('All fee records are already paid!', 'info');
    return;
  }

  const initialId = preselectedFeeRecordId || unpaidRecords[0].feeRecordId;
  const initialRec = unpaidRecords.find(r => r.feeRecordId === initialId) || unpaidRecords[0];
  const idempotencyKey = generateIdempotencyKey();

  openSheet('Record Fee Payment', `
    <form id="record-pay-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Select Pending Fee Record</label>
        <select id="pay-record-select" class="select-control" name="feeRecordId" required>
          ${unpaidRecords.map(r => `
            <option value="${escapeHtml(r.feeRecordId)}" data-bal="${r.remainingBalance}" ${r.feeRecordId === initialRec.feeRecordId ? 'selected' : ''}>
              ${escapeHtml(r.studentName || r.studentId)} — ${escapeHtml(r.billingPeriod)} (Bal ${formatINR(r.remainingBalance)})
            </option>
          `).join('')}
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Amount Received (₹)</label>
          <input id="pay-amount-input" class="input-control" name="amountPaid" type="number" min="0.01" step="0.01" max="${initialRec.remainingBalance}" value="${initialRec.remainingBalance}" required>
        </div>
        <div class="form-field">
          <label class="form-label">Payment Date</label>
          <input class="input-control" name="paymentDate" type="date" value="${getTodayIST()}" required>
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Payment Mode</label>
        <select class="select-control" name="paymentMode">
          <option value="Cash">Cash</option>
          <option value="UPI">UPI</option>
          <option value="Bank Transfer">Bank Transfer</option>
          <option value="Card">Card</option>
        </select>
      </div>
      <div class="form-field">
        <label class="form-label">Remarks (Optional)</label>
        <input class="input-control" name="remarks" placeholder="e.g. Partial installment">
      </div>
      <button type="submit" id="pay-submit-btn" class="btn-pill-primary btn-block">Save Payment & Issue Receipt</button>
    </form>
  `, (body) => {
    const sel = body.querySelector('#pay-record-select');
    const amtInput = body.querySelector('#pay-amount-input');
    sel.addEventListener('change', () => {
      const opt = sel.options[sel.selectedIndex];
      const bal = Number(opt.dataset.bal || 0);
      amtInput.max = bal;
      amtInput.value = bal;
    });

    let submitting = false;
    body.querySelector('#record-pay-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (submitting) return;
      submitting = true;
      const btn = body.querySelector('#pay-submit-btn');
      btn.disabled = true;
      btn.innerHTML = `<span class="spinner"></span><span>Processing...</span>`;

      const fd = new FormData(e.target);
      try {
        const res = await callApi('recordPayment', {
          feeRecordId: fd.get('feeRecordId'),
          amountPaid: Number(fd.get('amountPaid')),
          paymentDate: fd.get('paymentDate'),
          paymentMode: fd.get('paymentMode'),
          remarks: fd.get('remarks'),
          idempotencyKey
        });
        closeSheet();
        await loadDashboardData(true);
        showToast(`Payment saved! Receipt ${res.receipt.receiptNumber}`, 'success');
        handleDownloadReceipt(res.receipt.receiptId);
      } catch (err) {
        showToast(err.message, 'error');
        submitting = false;
        btn.disabled = false;
        btn.textContent = 'Save Payment & Issue Receipt';
      }
    });
  });
}

/* ---------- ADMIN: MANAGE HUB & SUB-SCREENS ---------- */
function renderAdminManageHub(container, d) {
  const tiles = [
    { id: 'admin-batches', title: 'Batches', sub: `${(d.batches || []).length} batches configured`, bg: 'service-blue', color: '#4089ED', icon: SVG.navManage() },
    { id: 'admin-schedule', title: 'Schedule & Holidays', sub: `${(d.holidays || []).length} holidays/closures`, bg: 'service-sky', color: '#0369A1', icon: SVG.calendar() },
    { id: 'admin-tasks', title: 'Tasks', sub: `${(d.tasks || []).length} assignments`, bg: 'service-lavender', color: '#5B3FC4', icon: SVG.tasks() },
    { id: 'admin-results', title: 'Tests & Results', sub: `${(d.tests || []).length} tests created`, bg: 'service-amber', color: '#B45309', icon: SVG.navResults() },
    { id: 'admin-notices', title: 'Notices', sub: `${(d.notices || []).length} announcements`, bg: 'service-green', color: '#1B7A3B', icon: SVG.bell() },
    { id: 'admin-profile', title: 'Admin Settings', sub: 'Security, logs & logout', bg: 'service-blue', color: '#4089ED', icon: SVG.navProfile() }
  ];

  container.innerHTML = `
    <div class="hero-surface" style="padding-bottom:14px;">
      <header class="top-header" style="margin-bottom:6px;">
        <h1 class="welcome-title" style="font-size:21px;">Coaching Management</h1>
      </header>
      <p class="welcome-subtitle">Batches, timetables, tasks, tests & notices</p>
    </div>
    <div class="page-content">
      <div class="hub-grid">
        ${tiles.map(t => `
          <button type="button" class="hub-tile" data-hub="${t.id}">
            <span class="kpi-icon ${t.bg}" style="color:${t.color};">${t.icon}</span>
            <div>
              <div class="hub-tile-title">${t.title}</div>
              <div class="hub-tile-sub">${t.sub}</div>
            </div>
          </button>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('[data-hub]').forEach(el => {
    el.addEventListener('click', () => navigate(el.dataset.hub));
  });
}

function renderAdminBatches(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Batches</h1>
      <button type="button" class="icon-circle-btn active-blue" id="add-batch-btn" aria-label="New batch">${SVG.plus()}</button>
    </div>
    <div class="page-content mt-8">
      <div class="stack-list">
        ${(d.batches || []).map(b => `
          <div class="card">
            <div class="flex-between">
              <div>
                <strong style="font-size:16px;">${escapeHtml(b.batchName)}</strong>
                <div class="item-sub">${escapeHtml(b.subject || 'Coaching Batch')} • ${escapeHtml(b.billingPeriodType || 'monthly')}</div>
              </div>
              <span class="badge badge-blue">${b.studentCount || 0} Students</span>
            </div>
            <div class="divider"></div>
            <div class="flex-between" style="font-size:13px;">
              <span>Fee: <strong>${formatINR(b.monthlyFee)}</strong></span>
              <span>${formatTime12h(b.defaultStartTime)} – ${formatTime12h(b.defaultEndTime)}</span>
            </div>
            <div class="item-sub mt-8">Days: ${escapeHtml((b.coachingDays || []).join(', ') || 'Not set')}</div>
            <div class="form-row-2 mt-12">
              <button type="button" class="btn-pill-secondary" data-view-batch="${escapeHtml(b.batchId)}">View Students</button>
              <button type="button" class="btn-pill-primary" data-edit-batch="${escapeHtml(b.batchId)}">Edit Batch</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#add-batch-btn').addEventListener('click', () => openBatchFormSheet(null));
  container.querySelectorAll('[data-edit-batch]').forEach(el => {
    el.addEventListener('click', () => {
      const b = d.batches.find(x => x.batchId === el.dataset.editBatch);
      if (b) openBatchFormSheet(b);
    });
  });
  container.querySelectorAll('[data-view-batch]').forEach(el => {
    el.addEventListener('click', () => {
      const b = d.batches.find(x => x.batchId === el.dataset.viewBatch);
      const members = (d.students || []).filter(s => s.batchId === el.dataset.viewBatch);
      openSheet(`${b ? b.batchName : 'Batch'} Students (${members.length})`, `
        <div class="stack-list">
          ${members.length === 0 ? '<p class="item-sub">No students assigned to this batch yet.</p>' : members.map(m => `
            <div class="card card-compact item-row" style="background:#F7F9FD;">
              <div>
                <strong>${escapeHtml(m.fullName)}</strong>
                <div class="item-sub">${escapeHtml(m.studentId)} • ${escapeHtml(m.status)}</div>
              </div>
              <button type="button" class="btn-pill-secondary" data-quick-move="${escapeHtml(m.studentId)}">Move</button>
            </div>
          `).join('')}
        </div>
      `, (body) => {
        body.querySelectorAll('[data-quick-move]').forEach(btn => {
          btn.addEventListener('click', () => {
            const stu = d.students.find(x => x.studentId === btn.dataset.quickMove);
            if (stu) openMoveBatchSheet(d, stu);
          });
        });
      });
    });
  });
}

function openBatchFormSheet(existing) {
  const daysList = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const selectedDays = new Set(existing && existing.coachingDays ? existing.coachingDays : ['Mon', 'Wed', 'Fri']);

  openSheet(existing ? 'Edit Batch' : 'Create Batch', `
    <form id="batch-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Batch Name *</label>
        <input class="input-control" name="batchName" required value="${escapeHtml(existing ? existing.batchName : '')}" placeholder="e.g. SSC / RRB Morning">
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Subject</label>
          <input class="input-control" name="subject" value="${escapeHtml(existing ? existing.subject : '')}" placeholder="e.g. Mathematics & Science">
        </div>
        <div class="form-field">
          <label class="form-label">Fee per billing period (₹) *</label>
          <input class="input-control" name="monthlyFee" type="number" min="0" step="0.01" required value="${existing ? existing.monthlyFee : ''}">
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Billing Period Type</label>
        <select class="select-control" name="billingPeriodType">
          <option value="monthly" ${existing && existing.billingPeriodType === 'monthly' ? 'selected' : ''}>Monthly</option>
          <option value="quarterly" ${existing && existing.billingPeriodType === 'quarterly' ? 'selected' : ''}>Quarterly</option>
          <option value="custom" ${existing && existing.billingPeriodType === 'custom' ? 'selected' : ''}>Custom</option>
        </select>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Start Time</label>
          <input class="input-control" name="defaultStartTime" type="time" required value="${escapeHtml(existing ? existing.defaultStartTime : '16:00')}">
        </div>
        <div class="form-field">
          <label class="form-label">End Time</label>
          <input class="input-control" name="defaultEndTime" type="time" required value="${escapeHtml(existing ? existing.defaultEndTime : '17:30')}">
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Coaching Days</label>
        <div class="days-grid" id="days-picker">
          ${daysList.map(day => `<button type="button" class="day-toggle ${selectedDays.has(day) ? 'selected' : ''}" data-day="${day}">${day}</button>`).join('')}
        </div>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">${existing ? 'Update Batch' : 'Create Batch'}</button>
    </form>
  `, (body) => {
    body.querySelectorAll('[data-day]').forEach(btn => {
      btn.addEventListener('click', () => {
        const dName = btn.dataset.day;
        if (selectedDays.has(dName)) selectedDays.delete(dName);
        else selectedDays.add(dName);
        btn.classList.toggle('selected');
      });
    });

    body.querySelector('#batch-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (selectedDays.size === 0) {
        showToast('Please select at least one coaching day.', 'error');
        return;
      }
      const fd = new FormData(e.target);
      try {
        await callApi('saveBatch', {
          batchId: existing ? existing.batchId : '',
          batchName: fd.get('batchName'),
          subject: fd.get('subject'),
          monthlyFee: Number(fd.get('monthlyFee')),
          billingPeriodType: fd.get('billingPeriodType'),
          defaultStartTime: fd.get('defaultStartTime'),
          defaultEndTime: fd.get('defaultEndTime'),
          coachingDays: Array.from(selectedDays),
          status: existing ? existing.status : 'active'
        });
        closeSheet();
        await loadDashboardData(true);
        showToast('Batch saved', 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    });
  });
}

function renderAdminSchedule(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Schedule & Holidays</h1>
      <div style="width:40px;"></div>
    </div>
    <div class="page-content mt-8">
      <div class="form-row-2">
        <button type="button" id="add-holiday-btn" class="btn-pill-primary">Add Holiday / Closure</button>
        <button type="button" id="add-override-btn" class="btn-pill-secondary">Timing Change</button>
      </div>

      <div class="section-head"><h2 class="section-title">Holidays & Closures</h2></div>
      <div class="stack-list">
        ${(!d.holidays || d.holidays.length === 0) ? '<div class="card card-compact"><p class="item-sub" style="margin:0;">No holidays or closures set.</p></div>' : d.holidays.map(h => `
          <div class="card card-compact item-row">
            <div class="item-main">
              <p class="item-title">${escapeHtml(h.title)}</p>
              <div class="item-sub">${formatDateDisplay(h.date)}${h.endDate && h.endDate !== h.date ? ` to ${formatDateDisplay(h.endDate)}` : ''} • ${escapeHtml(h.batchId === 'ALL' ? 'All Batches' : (h.batchName || h.batchId))}</div>
            </div>
            <button type="button" class="btn-pill-danger" style="padding:6px 12px;font-size:12px;" data-del-holiday="${escapeHtml(h.holidayId)}">Remove</button>
          </div>
        `).join('')}
      </div>

      <div class="section-head"><h2 class="section-title">Date Timing Overrides</h2></div>
      <div class="stack-list">
        ${(!d.schedules || d.schedules.length === 0) ? '<div class="card card-compact"><p class="item-sub" style="margin:0;">No date timing overrides configured.</p></div>' : d.schedules.map(sc => `
          <div class="card card-compact item-row">
            <div class="item-main">
              <p class="item-title">${escapeHtml(sc.batchName || sc.batchId)} — ${formatDateDisplay(sc.overrideDate)}</p>
              <div class="item-sub">${sc.isCancelled ? 'Class Cancelled' : `${formatTime12h(sc.startTime)} – ${formatTime12h(sc.endTime)}`}${sc.note ? ` • ${escapeHtml(sc.note)}` : ''}</div>
            </div>
            <button type="button" class="btn-pill-danger" style="padding:6px 12px;font-size:12px;" data-del-sched="${escapeHtml(sc.scheduleId)}">Remove</button>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#add-holiday-btn').addEventListener('click', () => openHolidaySheet(d));
  container.querySelector('#add-override-btn').addEventListener('click', () => openScheduleOverrideSheet(d));

  container.querySelectorAll('[data-del-holiday]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await callApi('deleteHoliday', { holidayId: btn.dataset.delHoliday });
        await loadDashboardData(true);
        showToast('Holiday removed', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });

  container.querySelectorAll('[data-del-sched]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await callApi('deleteScheduleOverride', { scheduleId: btn.dataset.delSched });
        await loadDashboardData(true);
        showToast('Override removed', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

function openHolidaySheet(d) {
  openSheet('Add Holiday or Closure', `
    <form id="holiday-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Title *</label>
        <input class="input-control" name="title" required placeholder="e.g. Festival Holiday / Rain Closure">
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Start Date</label>
          <input class="input-control" name="date" type="date" value="${getTodayIST()}" required>
        </div>
        <div class="form-field">
          <label class="form-label">End Date</label>
          <input class="input-control" name="endDate" type="date" value="${getTodayIST()}" required>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Type</label>
          <select class="select-control" name="type">
            <option value="holiday">Holiday</option>
            <option value="closure">Temporary Closure</option>
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Applies To</label>
          <select class="select-control" name="batchId">
            <option value="ALL">All Batches</option>
            ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="form-field">
        <label class="form-label">Notice Message for Students</label>
        <textarea class="textarea-control" name="noticeText" placeholder="Details shown to students..."></textarea>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Save Holiday / Closure</button>
    </form>
  `, (body) => {
    body.querySelector('#holiday-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('saveHoliday', Object.fromEntries(fd.entries()));
        closeSheet();
        await loadDashboardData(true);
        showToast('Holiday/closure saved & notice published', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

function openScheduleOverrideSheet(d) {
  openSheet('Date-Specific Timing Change', `
    <form id="override-form" class="form-stack">
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Batch</label>
          <select class="select-control" name="batchId" required>
            ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Date</label>
          <input class="input-control" name="overrideDate" type="date" value="${getTodayIST()}" required>
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">New Start Time</label>
          <input class="input-control" name="startTime" type="time" value="17:00" required>
        </div>
        <div class="form-field">
          <label class="form-label">New End Time</label>
          <input class="input-control" name="endTime" type="time" value="18:30" required>
        </div>
      </div>
      <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;">
        <input type="checkbox" name="isCancelled" value="true"> Cancel class completely on this date
      </label>
      <div class="form-field">
        <label class="form-label">Note</label>
        <input class="input-control" name="note" placeholder="e.g. Extra revision session">
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Save Schedule Change</button>
    </form>
  `, (body) => {
    body.querySelector('#override-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('saveScheduleOverride', {
          batchId: fd.get('batchId'),
          overrideDate: fd.get('overrideDate'),
          startTime: fd.get('startTime'),
          endTime: fd.get('endTime'),
          isCancelled: fd.get('isCancelled') === 'true',
          note: fd.get('note')
        });
        closeSheet();
        await loadDashboardData(true);
        showToast('Schedule change saved', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

/* ---------- ADMIN: TASKS ---------- */
function renderAdminTasks(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Task Management</h1>
      <button type="button" class="icon-circle-btn active-blue" id="add-task-btn">${SVG.plus()}</button>
    </div>
    <div class="page-content mt-8">
      <div class="stack-list">
        ${(!d.tasks || d.tasks.length === 0) ? `
          <div class="empty-state"><p class="empty-title">No tasks created yet</p></div>
        ` : d.tasks.map(t => `
          <div class="card card-compact">
            <div class="flex-between">
              <strong style="font-size:15px;">${escapeHtml(t.title)}</strong>
              <span class="badge badge-lavender">${t.targetType === 'batch' ? 'Batch' : 'Student'}</span>
            </div>
            <p style="margin:6px 0;font-size:13px;color:#4D5E78;">${escapeHtml(t.instructions)}</p>
            <div class="flex-between">
              <span class="item-sub">Due ${formatDateDisplay(t.dueDate)} • ${escapeHtml(t.targetLabel || '')}</span>
              <button type="button" class="btn-pill-secondary" style="padding:5px 12px;font-size:12px;" data-edit-task="${escapeHtml(t.taskId)}">Edit</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#add-task-btn').addEventListener('click', () => openTaskFormSheet(d, null));
  container.querySelectorAll('[data-edit-task]').forEach(btn => {
    btn.addEventListener('click', () => {
      const t = d.tasks.find(x => x.taskId === btn.dataset.editTask);
      if (t) openTaskFormSheet(d, t);
    });
  });
}

function openTaskFormSheet(d, existing) {
  const targetType = existing ? existing.targetType : 'batch';
  openSheet(existing ? 'Edit Task' : 'Assign New Task', `
    <form id="task-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Task Title *</label>
        <input class="input-control" name="title" required value="${escapeHtml(existing ? existing.title : '')}" placeholder="e.g. Quadratic Equations Worksheet">
      </div>
      <div class="form-field">
        <label class="form-label">Instructions *</label>
        <textarea class="textarea-control" name="instructions" required placeholder="Solve questions 1 to 20 in notebook...">${escapeHtml(existing ? existing.instructions : '')}</textarea>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Due Date *</label>
          <input class="input-control" name="dueDate" type="date" required value="${escapeHtml(existing ? String(existing.dueDate).slice(0, 10) : getTodayIST())}">
        </div>
        <div class="form-field">
          <label class="form-label">Assign To</label>
          <select id="task-target-type" class="select-control" name="targetType">
            <option value="batch" ${targetType === 'batch' ? 'selected' : ''}>Entire Batch</option>
            <option value="student" ${targetType === 'student' ? 'selected' : ''}>Specific Student</option>
          </select>
        </div>
      </div>
      <div id="task-batch-wrap" class="form-field ${targetType === 'student' ? 'hidden' : ''}">
        <label class="form-label">Batch</label>
        <select class="select-control" name="batchId">
          ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}" ${existing && (existing.requestedBatchId || existing.batchId) === b.batchId ? 'selected' : ''}>${escapeHtml(b.batchName)}</option>`).join('')}
        </select>
      </div>
      <div id="task-stu-wrap" class="form-field ${targetType === 'batch' ? 'hidden' : ''}">
        <label class="form-label">Student</label>
        <select class="select-control" name="studentId">
          ${(d.students || []).map(s => `<option value="${escapeHtml(s.studentId)}" ${existing && existing.assignedStudentIds && existing.assignedStudentIds.includes(s.studentId) ? 'selected' : ''}>${escapeHtml(s.fullName)} (${escapeHtml(s.studentId)})</option>`).join('')}
        </select>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">${existing ? 'Update Task' : 'Assign Task'}</button>
    </form>
  `, (body) => {
    const tt = body.querySelector('#task-target-type');
    const bWrap = body.querySelector('#task-batch-wrap');
    const sWrap = body.querySelector('#task-stu-wrap');
    tt.addEventListener('change', () => {
      bWrap.classList.toggle('hidden', tt.value !== 'batch');
      sWrap.classList.toggle('hidden', tt.value !== 'student');
    });

    body.querySelector('#task-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const tType = fd.get('targetType');
      try {
        await callApi('saveTask', {
          taskId: existing ? existing.taskId : '',
          title: fd.get('title'),
          instructions: fd.get('instructions'),
          dueDate: fd.get('dueDate'),
          targetType: tType,
          batchId: tType === 'batch' ? fd.get('batchId') : '',
          studentIds: tType === 'student' ? [fd.get('studentId')] : [],
          status: 'active'
        });
        closeSheet();
        await loadDashboardData(true);
        showToast('Task saved', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

/* ---------- ADMIN: TESTS & RESULTS ---------- */
function renderAdminResults(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Tests & Results</h1>
      <button type="button" class="icon-circle-btn active-blue" id="add-test-btn">${SVG.plus()}</button>
    </div>
    <div class="page-content mt-8">
      <div class="stack-list">
        ${(!d.tests || d.tests.length === 0) ? `
          <div class="empty-state"><p class="empty-title">No tests created yet</p></div>
        ` : d.tests.map(t => `
          <div class="card card-compact">
            <div class="flex-between">
              <div>
                <strong style="font-size:15px;">${escapeHtml(t.testName)}</strong>
                <div class="item-sub">${escapeHtml(t.batchName || t.batchId)} • Max ${t.maxMarks} • ${formatDateDisplay(t.testDate)}</div>
              </div>
              <span class="badge ${t.isPublished ? 'badge-green' : 'badge-amber'}">${t.isPublished ? 'Published' : 'Draft'}</span>
            </div>
            <div class="form-row-2 mt-12">
              <button type="button" class="btn-pill-secondary" data-enter-marks="${escapeHtml(t.testId)}">Enter / Edit Marks</button>
              <button type="button" class="btn-pill-primary" data-pub-test="${escapeHtml(t.testId)}" data-pub-next="${!t.isPublished}">
                ${t.isPublished ? 'Unpublish' : 'Publish Results'}
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#add-test-btn').addEventListener('click', () => openTestFormSheet(d));
  container.querySelectorAll('[data-enter-marks]').forEach(btn => {
    btn.addEventListener('click', () => openEnterMarksSheet(d, btn.dataset.enterMarks));
  });
  container.querySelectorAll('[data-pub-test]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await callApi('publishTestResults', {
          testId: btn.dataset.pubTest,
          isPublished: btn.dataset.pubNext === 'true'
        });
        await loadDashboardData(true);
        showToast('Test visibility updated', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

function openTestFormSheet(d) {
  openSheet('Create Test', `
    <form id="test-form" class="form-stack">
      <div class="form-field">
        <label class="form-label">Test Name *</label>
        <input class="input-control" name="testName" required placeholder="e.g. Unit Test 3 — Algebra">
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Batch *</label>
          <select class="select-control" name="batchId" required>
            ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)}</option>`).join('')}
          </select>
        </div>
        <div class="form-field">
          <label class="form-label">Subject</label>
          <input class="input-control" name="subject" placeholder="e.g. Maths">
        </div>
      </div>
      <div class="form-row-2">
        <div class="form-field">
          <label class="form-label">Test Date *</label>
          <input class="input-control" name="testDate" type="date" value="${getTodayIST()}" required>
        </div>
        <div class="form-field">
          <label class="form-label">Maximum Marks *</label>
          <input class="input-control" name="maxMarks" type="number" min="1" step="0.5" value="100" required>
        </div>
      </div>
      <button type="submit" class="btn-pill-primary btn-block">Create Test</button>
    </form>
  `, (body) => {
    body.querySelector('#test-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await callApi('saveTest', {
          testName: fd.get('testName'),
          batchId: fd.get('batchId'),
          subject: fd.get('subject'),
          testDate: fd.get('testDate'),
          maxMarks: Number(fd.get('maxMarks')),
          isPublished: false
        });
        closeSheet();
        await loadDashboardData(true);
        showToast('Test created (Draft). Enter marks and publish when ready.', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

async function openEnterMarksSheet(d, testId) {
  try {
    const data = await callApi('getTestMarks', { testId });
    const test = data.test;
    const entries = data.entries || [];

    openSheet(`Marks: ${test.testName} (/${test.maxMarks})`, `
      <form id="marks-form" class="form-stack">
        ${entries.length === 0 ? '<p class="item-sub">No active students in this test batch.</p>' : entries.map((en, idx) => `
          <div class="card card-compact" style="background:#F7F9FD;">
            <div class="flex-between">
              <div>
                <strong>${escapeHtml(en.fullName)}</strong>
                <div class="item-sub">${escapeHtml(en.studentId)}</div>
              </div>
              <input class="input-control" style="width:92px;text-align:center;padding:8px;" type="number" step="0.5" min="0" max="${test.maxMarks}" name="marks_${idx}" value="${en.marksObtained !== '' && en.marksObtained !== null && en.marksObtained !== undefined ? en.marksObtained : ''}" placeholder="0-${test.maxMarks}">
            </div>
          </div>
        `).join('')}
        ${entries.length > 0 ? `<button type="submit" class="btn-pill-primary btn-block">Save Marks</button>` : ''}
      </form>
    `, (body) => {
      body.querySelector('#marks-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const payloadEntries = [];
        entries.forEach((en, idx) => {
          const val = fd.get(`marks_${idx}`);
          if (val !== null && String(val).trim() !== '') {
            payloadEntries.push({ studentId: en.studentId, marksObtained: Number(val), remarks: '' });
          }
        });
        try {
          await callApi('saveTestMarks', { testId, entries: payloadEntries });
          closeSheet();
          await loadDashboardData(true);
          showToast('Marks saved', 'success');
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  } catch (err) {
    showToast(err.message, 'error');
  }
}

/* ---------- ADMIN: NOTICES & PROFILE ---------- */
function renderAdminNotices(container, d) {
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Notices</h1>
      <button type="button" class="icon-circle-btn active-blue" id="add-notice-btn">${SVG.plus()}</button>
    </div>
    <div class="page-content mt-8">
      <div class="stack-list">
        ${(!d.notices || d.notices.length === 0) ? '<div class="empty-state"><p class="empty-title">No notices posted</p></div>' : d.notices.map(n => `
          <div class="card card-compact">
            <div class="flex-between">
              <strong>${escapeHtml(n.title)}</strong>
              <span class="badge badge-blue">${escapeHtml(n.category)}</span>
            </div>
            <p style="margin:6px 0;font-size:13px;color:#4D5E78;">${escapeHtml(n.message)}</p>
            <div class="flex-between">
              <span class="item-sub">${n.targetBatchId === 'ALL' ? 'All Batches' : escapeHtml(n.targetBatchName || n.targetBatchId)}</span>
              <button type="button" class="btn-pill-danger" style="padding:5px 12px;font-size:12px;" data-del-notice="${escapeHtml(n.noticeId)}">Delete</button>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#add-notice-btn').addEventListener('click', () => {
    openSheet('Post Notice', `
      <form id="notice-form" class="form-stack">
        <div class="form-field">
          <label class="form-label">Title *</label>
          <input class="input-control" name="title" required placeholder="e.g. Sunday Revision Class">
        </div>
        <div class="form-row-2">
          <div class="form-field">
            <label class="form-label">Category</label>
            <select class="select-control" name="category">
              <option value="notice">Notice</option>
              <option value="schedule">Schedule Update</option>
              <option value="holiday">Holiday</option>
              <option value="closure">Closure</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label">Target</label>
            <select class="select-control" name="targetBatchId">
              <option value="ALL">All Batches</option>
              ${(d.batches || []).map(b => `<option value="${escapeHtml(b.batchId)}">${escapeHtml(b.batchName)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-field">
          <label class="form-label">Message *</label>
          <textarea class="textarea-control" name="message" required></textarea>
        </div>
        <button type="submit" class="btn-pill-primary btn-block">Publish Notice</button>
      </form>
    `, (body) => {
      body.querySelector('#notice-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try {
          await callApi('saveNotice', { ...Object.fromEntries(fd.entries()), effectiveDate: getTodayIST(), isActive: true });
          closeSheet();
          await loadDashboardData(true);
          showToast('Notice published', 'success');
        } catch (err) { showToast(err.message, 'error'); }
      });
    });
  });

  container.querySelectorAll('[data-del-notice]').forEach(btn => {
    btn.addEventListener('click', async () => {
      try {
        await callApi('deleteNotice', { noticeId: btn.dataset.delNotice });
        await loadDashboardData(true);
        showToast('Notice deleted', 'success');
      } catch (err) { showToast(err.message, 'error'); }
    });
  });
}

function renderAdminProfile(container) {
  const user = state.session.user;
  container.innerHTML = `
    <div class="sub-header">
      <button type="button" class="icon-circle-btn" id="back-btn">${SVG.back()}</button>
      <h1 class="sub-header-title">Admin Settings</h1>
      <div style="width:40px;"></div>
    </div>
    <div class="page-content mt-8">
      <div class="card" style="text-align:center;">
        <div class="avatar-circle avatar-lg" style="margin:0 auto 10px;">SIR</div>
        <strong style="font-size:17px;">${escapeHtml(user.fullName || 'Sir')}</strong>
        <div class="item-sub">@${escapeHtml(user.username)} • Administrator</div>
        <div class="mt-8">
          <span class="badge badge-green">
            Connected to Google Sheets
          </span>
        </div>
      </div>

      <div class="card">
        <h2 class="section-title" style="margin-bottom:12px;">Change Admin Password</h2>
        <form id="admin-pwd-form" class="form-stack">
          <div class="form-field">
            <label class="form-label">Current Password</label>
            <input type="password" name="currentPassword" class="input-control" required>
          </div>
          <div class="form-field">
            <label class="form-label">New Password (min 8 chars)</label>
            <input type="password" name="newPassword" class="input-control" minlength="8" required>
          </div>
          <div class="form-field"><label class="form-label">Confirm New Password</label><input type="password" name="confirmPassword" class="input-control" required minlength="8"></div><button type="submit" class="btn-pill-primary btn-block">Update Admin Password</button>
        </form>
      </div>

      <div class="card">
        <h2 class="section-title" style="margin-bottom:8px;">Backend Connection Diagnostic</h2>
        <p class="item-sub" style="margin:0 0 12px;">Verify live Google Apps Script Web App communication &amp; latency.</p>
        <button type="button" id="admin-diag-btn" class="btn-pill-secondary btn-block">Run Connection Diagnostic</button>
        <div id="admin-diag-result" class="item-sub mt-8"></div>
      </div>

      <button type="button" id="admin-logout-btn" class="btn-pill-danger btn-block">Sign Out</button>
    </div>
  `;

  container.querySelector('#back-btn').addEventListener('click', goBack);
  container.querySelector('#admin-diag-btn').addEventListener('click', async () => {
    const btn = container.querySelector('#admin-diag-btn');
    const out = container.querySelector('#admin-diag-result');
    btn.disabled = true;
    btn.textContent = 'Running diagnostic...';
    const report = await runGelDiagnostics();
    btn.disabled = false;
    btn.textContent = 'Run Connection Diagnostic';
    out.textContent = report.ok ? report.summary : `[${report.code}] ${report.summary}`;
    showToast(report.ok ? 'Backend connection verified' : report.summary, report.ok ? 'success' : 'error');
  });
  container.querySelector('#admin-pwd-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if(fd.get('newPassword')!==fd.get('confirmPassword')){showToast('Passwords do not match.','error');return;}
    try {
      await callApi('changePassword', {
        currentPassword: fd.get('currentPassword'),
        newPassword: fd.get('newPassword'), confirmPassword:fd.get('confirmPassword')
      });
      e.target.reset();
      showToast('Admin password updated', 'success');
    } catch (err) { showToast(err.message, 'error'); }
  });
  container.querySelector('#admin-logout-btn').addEventListener('click', handleLogout);
}

async function handleLogout() {
  try {
    if (state.session) {
      await callApi('logout', {});
    }
  } catch { /* ignore logout network errors */ }
  clearSession();
  render();
  showToast('Signed out', 'info');
}

/* ---------- Bootstrap ---------- */
document.addEventListener('DOMContentLoaded', async () => {
  document.getElementById('sheet-close-btn').addEventListener('click', closeSheet);
  document.getElementById('sheet-backdrop').addEventListener('click', (e) => {
    if (e.target.id === 'sheet-backdrop') closeSheet();
  });
  try { localStorage.removeItem('gel_auth_session_v1'); sessionStorage.removeItem('gel_auth_session_v7'); } catch {}
  const saved = restoreSession();
  if (saved) {
    state.session = saved;
    try {
      const verified = await callApi('getSession');
      state.session.user = verified.user;
      saveSession(state.session);
      state.activeView = verified.user.role === 'admin' ? 'admin-home' : 'student-home';
      await loadDashboardData();
    } catch (err) { clearSession(); render(); showToast(err.message, 'error'); }
  } else {
    render();
  }
});
