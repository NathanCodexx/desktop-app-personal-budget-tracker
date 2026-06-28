/**
 * Personal Budget Tracker
 * Tracks income, expenses, savings, and monthly balance.
 * Data persists in localStorage.
 */

const STORAGE_KEY = 'budgetTrackerData';
const CURRENCY_STORAGE_KEY = 'budgetTrackerCurrency';
const RESTORE_POINT_KEY = 'budgetTrackerRestorePoint';
const DEFAULT_CURRENCY = 'PHP';
const COPYRIGHT_HOLDER = 'NathanCodexx Technologies';

const CURRENCIES = [
  { code: 'PHP', name: 'Philippine Peso', symbol: '₱', locale: 'en-PH' },
  { code: 'USD', name: 'US Dollar', symbol: '$', locale: 'en-US' },
  { code: 'EUR', name: 'Euro', symbol: '€', locale: 'de-DE' },
  { code: 'GBP', name: 'British Pound', symbol: '£', locale: 'en-GB' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', locale: 'ja-JP' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', locale: 'en-CA' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', locale: 'en-AU' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', locale: 'en-IN' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', locale: 'en-SG' },
  { code: 'MYR', name: 'Malaysian Ringgit', symbol: 'RM', locale: 'en-MY' },
  { code: 'THB', name: 'Thai Baht', symbol: '฿', locale: 'th-TH' },
  { code: 'KRW', name: 'Korean Won', symbol: '₩', locale: 'ko-KR' },
  { code: 'CNY', name: 'Chinese Yuan', symbol: '¥', locale: 'zh-CN' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'CHF', locale: 'de-CH' },
  { code: 'MXN', name: 'Mexican Peso', symbol: 'MX$', locale: 'es-MX' },
  { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', locale: 'pt-BR' },
  { code: 'IDR', name: 'Indonesian Rupiah', symbol: 'Rp', locale: 'id-ID' },
  { code: 'VND', name: 'Vietnamese Dong', symbol: '₫', locale: 'vi-VN' },
];

const CATEGORIES = {
  income: ['Salary', 'Freelance', 'Investment', 'Gift', 'Other Income'],
  expense: ['Food', 'Transport', 'Housing', 'Utilities', 'Entertainment', 'Healthcare', 'Shopping', 'Other Expense'],
  savings: ['Emergency Fund', 'Retirement', 'Vacation', 'Investment', 'Other Savings'],
};

const TYPE_ICONS = { income: '↑', expense: '↓', savings: '◎' };

/** @type {Array<{id:string,type:string,amount:number,category:string,description:string,date:string}>} */
let transactions = [];
let activeFilter = 'all';
let selectedMonth = getCurrentMonthKey();
let selectedCurrency = DEFAULT_CURRENCY;

// ── DOM References ───────────────────────────────────────────────

const currencySelect = document.getElementById('currencySelect');
const currencySymbolEl = document.getElementById('currencySymbol');
const headerLogoSymbol = document.getElementById('headerLogoSymbol');
const monthPicker = document.getElementById('monthPicker');
const transactionForm = document.getElementById('transactionForm');
const editIdInput = document.getElementById('editId');
const typeInputs = document.querySelectorAll('input[name="type"]');
const amountInput = document.getElementById('amount');
const dateInput = document.getElementById('date');
const categorySelect = document.getElementById('category');
const descriptionInput = document.getElementById('description');
const submitBtn = document.getElementById('submitBtn');
const cancelEditBtn = document.getElementById('cancelEditBtn');
const formTitle = document.getElementById('formTitle');
const transactionList = document.getElementById('transactionList');
const filterBtns = document.querySelectorAll('.filter-btn');
const exportBtn = document.getElementById('exportBtn');
const clearDataBtn = document.getElementById('clearDataBtn');
const undoClearBtn = document.getElementById('undoClearBtn');
const toast = document.getElementById('toast');

const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');
const totalSavingsEl = document.getElementById('totalSavings');
const monthlyBalanceEl = document.getElementById('monthlyBalance');
const balanceCard = document.querySelector('.card--balance');
const budgetBarFill = document.getElementById('budgetBarFill');
const budgetHealthLabel = document.getElementById('budgetHealthLabel');
const budgetBarHint = document.getElementById('budgetBarHint');

// ── Utilities ────────────────────────────────────────────────────

function getCurrentMonthKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function getCurrencyConfig(code = selectedCurrency) {
  return CURRENCIES.find((c) => c.code === code) || CURRENCIES[0];
}

function formatCurrency(amount) {
  const { code, locale } = getCurrencyConfig();
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: code,
    minimumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2,
    maximumFractionDigits: code === 'JPY' || code === 'KRW' || code === 'VND' ? 0 : 2,
  }).format(Math.abs(amount));

  return amount < 0 ? `-${formatted}` : formatted;
}

function formatDate(dateStr) {
  return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => toast.classList.remove('show'), 2800);
}

function getTransactionMonth(dateStr) {
  return dateStr.slice(0, 7);
}

// ── Storage ──────────────────────────────────────────────────────

function loadTransactions() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    transactions = raw ? JSON.parse(raw) : [];
  } catch {
    transactions = [];
  }
}

function saveTransactions() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function createRestorePoint() {
  return {
    transactions: JSON.parse(JSON.stringify(transactions)),
    currency: selectedCurrency,
    selectedMonth,
    savedAt: new Date().toISOString(),
  };
}

function saveRestorePoint() {
  if (transactions.length === 0) return false;

  const point = createRestorePoint();
  const json = JSON.stringify(point);

  try {
    localStorage.setItem(RESTORE_POINT_KEY, json);
    sessionStorage.setItem(RESTORE_POINT_KEY, json);
    updateUndoButtonState();
    return true;
  } catch {
    try {
      sessionStorage.setItem(RESTORE_POINT_KEY, json);
      updateUndoButtonState();
      return true;
    } catch {
      showToast('Could not save restore point');
      return false;
    }
  }
}

function loadRestorePoint() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(RESTORE_POINT_KEY);
      if (!raw) continue;

      const point = JSON.parse(raw);
      if (!Array.isArray(point.transactions)) continue;
      if (point.transactions.length === 0) continue;

      return point;
    } catch {
      continue;
    }
  }
  return null;
}

function removeRestorePoint() {
  localStorage.removeItem(RESTORE_POINT_KEY);
  sessionStorage.removeItem(RESTORE_POINT_KEY);
}

function updateUndoButtonState() {
  if (!undoClearBtn) return;
  const canUndo = !!loadRestorePoint();
  undoClearBtn.title = canUndo
    ? 'Restore deleted data'
    : 'No deleted data to restore yet';
}

function restoreFromPoint() {
  const point = loadRestorePoint();
  if (!point) return false;

  transactions = JSON.parse(JSON.stringify(point.transactions));
  saveTransactions();

  if (point.currency && CURRENCIES.some((c) => c.code === point.currency)) {
    selectedCurrency = point.currency;
    currencySelect.value = selectedCurrency;
    saveCurrency();
  }

  if (point.selectedMonth) {
    selectedMonth = point.selectedMonth;
    monthPicker.value = selectedMonth;
  }

  removeRestorePoint();
  resetForm();
  applyCurrency();
  updateUndoButtonState();

  const count = transactions.length;
  showToast(`Restored ${count} transaction${count === 1 ? '' : 's'}`);
  return true;
}

function migrateLegacyBackup() {
  const legacyKey = 'budgetTrackerClearBackup';
  const legacyRaw = localStorage.getItem(legacyKey);
  if (!legacyRaw || loadRestorePoint()) return;

  try {
    const legacy = JSON.parse(legacyRaw);
    if (!Array.isArray(legacy.transactions) || legacy.transactions.length === 0) return;

    const json = JSON.stringify({
      transactions: legacy.transactions,
      currency: legacy.currency || selectedCurrency,
      selectedMonth,
      savedAt: legacy.clearedAt || new Date().toISOString(),
    });

    localStorage.setItem(RESTORE_POINT_KEY, json);
    sessionStorage.setItem(RESTORE_POINT_KEY, json);
  } catch {
    /* ignore invalid legacy backup */
  } finally {
    localStorage.removeItem(legacyKey);
  }
}

function loadCurrency() {
  const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
  selectedCurrency = CURRENCIES.some((c) => c.code === saved) ? saved : DEFAULT_CURRENCY;
}

function saveCurrency() {
  localStorage.setItem(CURRENCY_STORAGE_KEY, selectedCurrency);
}

function populateCurrencyOptions() {
  currencySelect.innerHTML = CURRENCIES.map(
    (c) => `<option value="${c.code}">${c.symbol} ${c.code} — ${c.name}</option>`
  ).join('');
  currencySelect.value = selectedCurrency;
}

function applyCurrency() {
  const { symbol } = getCurrencyConfig();
  currencySymbolEl.textContent = symbol;
  headerLogoSymbol.textContent = symbol;
  render();
}

function setCurrency(code) {
  if (!CURRENCIES.some((c) => c.code === code)) return;
  selectedCurrency = code;
  currencySelect.value = code;
  saveCurrency();
  applyCurrency();
  showToast(`Currency set to ${getCurrencyConfig().name}`);
}

// ── Categories ───────────────────────────────────────────────────

function updateCategoryOptions(type) {
  const options = CATEGORIES[type] || [];
  categorySelect.innerHTML = options
    .map((cat) => `<option value="${cat}">${cat}</option>`)
    .join('');
}

function getSelectedType() {
  return document.querySelector('input[name="type"]:checked')?.value || 'income';
}

// ── Calculations ─────────────────────────────────────────────────

function getMonthlyTransactions() {
  return transactions.filter((t) => getTransactionMonth(t.date) === selectedMonth);
}

function calculateSummary() {
  const monthly = getMonthlyTransactions();

  const income = monthly
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const expenses = monthly
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const savings = monthly
    .filter((t) => t.type === 'savings')
    .reduce((sum, t) => sum + t.amount, 0);

  const balance = income - expenses - savings;

  return { income, expenses, savings, balance };
}

// ── Render ───────────────────────────────────────────────────────

function renderSummary() {
  const { income, expenses, savings, balance } = calculateSummary();

  totalIncomeEl.textContent = formatCurrency(income);
  totalExpensesEl.textContent = formatCurrency(expenses);
  totalSavingsEl.textContent = formatCurrency(savings);
  monthlyBalanceEl.textContent = formatCurrency(balance);

  balanceCard.classList.remove('positive', 'negative');
  if (balance > 0) balanceCard.classList.add('positive');
  else if (balance < 0) balanceCard.classList.add('negative');

  renderBudgetBar(income, expenses, savings);
}

function renderBudgetBar(income, expenses, savings) {
  budgetBarFill.classList.remove('warning', 'danger');

  if (income === 0) {
    budgetBarFill.style.width = '0%';
    budgetHealthLabel.textContent = '—';
    budgetBarHint.textContent = 'Add income to track your spending ratio.';
    return;
  }

  const spentRatio = Math.min(((expenses + savings) / income) * 100, 100);
  budgetBarFill.style.width = `${spentRatio}%`;

  if (spentRatio <= 70) {
    budgetHealthLabel.textContent = 'Healthy';
    budgetBarHint.textContent = `${(100 - spentRatio).toFixed(0)}% of income remains unallocated.`;
  } else if (spentRatio <= 90) {
    budgetBarFill.classList.add('warning');
    budgetHealthLabel.textContent = 'Caution';
    budgetBarHint.textContent = 'You are approaching your full income allocation.';
  } else {
    budgetBarFill.classList.add('danger');
    budgetHealthLabel.textContent = 'Over budget';
    budgetBarHint.textContent = 'Expenses and savings exceed your income this month.';
  }
}

function renderTransactionList() {
  let filtered = getMonthlyTransactions();

  if (activeFilter !== 'all') {
    filtered = filtered.filter((t) => t.type === activeFilter);
  }

  filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

  if (filtered.length === 0) {
    const msg =
      activeFilter === 'all'
        ? 'No transactions this month. Add your first entry.'
        : `No ${activeFilter} transactions this month.`;
    transactionList.innerHTML = `<p class="empty-state">${msg}</p>`;
    return;
  }

  transactionList.innerHTML = filtered
    .map((t) => {
      const sign = t.type === 'income' ? '+' : '-';
      const title = t.description || t.category;
      return `
        <article class="transaction-item" data-id="${t.id}">
          <div class="transaction-item__icon transaction-item__icon--${t.type}" aria-hidden="true">
            ${TYPE_ICONS[t.type]}
          </div>
          <div class="transaction-item__body">
            <p class="transaction-item__title">${escapeHtml(title)}</p>
            <p class="transaction-item__meta">${escapeHtml(t.category)} · ${formatDate(t.date)}</p>
          </div>
          <span class="transaction-item__amount transaction-item__amount--${t.type}">
            ${sign}${formatCurrency(t.amount).replace('-', '')}
          </span>
          <div class="transaction-item__actions">
            <button type="button" class="icon-btn edit-btn" data-id="${t.id}" title="Edit" aria-label="Edit transaction">✎</button>
            <button type="button" class="icon-btn icon-btn--delete delete-btn" data-id="${t.id}" title="Delete" aria-label="Delete transaction">✕</button>
          </div>
        </article>
      `;
    })
    .join('');
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function render() {
  renderSummary();
  renderTransactionList();
}

// ── Form State ───────────────────────────────────────────────────

function resetForm() {
  transactionForm.reset();
  editIdInput.value = '';
  formTitle.textContent = 'Add Transaction';
  submitBtn.textContent = 'Add Transaction';
  cancelEditBtn.classList.add('hidden');

  const type = getSelectedType();
  updateCategoryOptions(type);
  dateInput.value = new Date().toISOString().slice(0, 10);
}

function populateFormForEdit(id) {
  const t = transactions.find((tx) => tx.id === id);
  if (!t) return;

  editIdInput.value = t.id;
  document.querySelector(`input[name="type"][value="${t.type}"]`).checked = true;
  updateCategoryOptions(t.type);
  amountInput.value = t.amount;
  dateInput.value = t.date;
  categorySelect.value = t.category;
  descriptionInput.value = t.description || '';

  formTitle.textContent = 'Edit Transaction';
  submitBtn.textContent = 'Save Changes';
  cancelEditBtn.classList.remove('hidden');
  amountInput.focus();
}

// ── CRUD ─────────────────────────────────────────────────────────

function addTransaction(data) {
  transactions.push({ id: generateId(), ...data });
  saveTransactions();
  render();
  showToast('Transaction added');
}

function updateTransaction(id, data) {
  const index = transactions.findIndex((t) => t.id === id);
  if (index === -1) return;
  transactions[index] = { id, ...data };
  saveTransactions();
  render();
  showToast('Transaction updated');
}

function deleteTransaction(id) {
  saveRestorePoint();
  transactions = transactions.filter((t) => t.id !== id);
  saveTransactions();
  render();
  updateUndoButtonState();
  showToast('Transaction deleted');
}

// ── Event Handlers ───────────────────────────────────────────────

function handleFormSubmit(e) {
  e.preventDefault();

  const amount = parseFloat(amountInput.value);
  if (!amount || amount <= 0) {
    showToast('Please enter a valid amount');
    amountInput.focus();
    return;
  }

  const data = {
    type: getSelectedType(),
    amount,
    category: categorySelect.value,
    description: descriptionInput.value.trim(),
    date: dateInput.value,
  };

  const editId = editIdInput.value;
  if (editId) {
    updateTransaction(editId, data);
  } else {
    addTransaction(data);
  }

  resetForm();
}

function handleExport() {
  const payload = { currency: selectedCurrency, transactions };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `budget-tracker-${selectedMonth}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Data exported');
}

function handleClearData() {
  if (transactions.length === 0) {
    showToast('No data to clear');
    return;
  }

  if (!confirm('Delete all transactions? You can undo this from the footer.')) return;

  if (!saveRestorePoint()) return;

  transactions = [];
  saveTransactions();
  resetForm();
  render();
  updateUndoButtonState();
  showToast('All data cleared — use Undo Clear data to restore');
}

function handleUndoClear() {
  if (!restoreFromPoint()) {
    showToast('Nothing to restore');
    updateUndoButtonState();
  }
}

// ── Init ─────────────────────────────────────────────────────────

function init() {
  loadTransactions();
  loadCurrency();
  migrateLegacyBackup();
  populateCurrencyOptions();

  monthPicker.value = selectedMonth;
  dateInput.value = new Date().toISOString().slice(0, 10);
  updateCategoryOptions('income');
  applyCurrency();

  currencySelect.addEventListener('change', () => setCurrency(currencySelect.value));

  monthPicker.addEventListener('change', () => {
    selectedMonth = monthPicker.value;
    render();
  });

  typeInputs.forEach((input) => {
    input.addEventListener('change', () => updateCategoryOptions(input.value));
  });

  transactionForm.addEventListener('submit', handleFormSubmit);

  cancelEditBtn.addEventListener('click', resetForm);

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeFilter = btn.dataset.filter;
      renderTransactionList();
    });
  });

  transactionList.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-btn');
    const deleteBtn = e.target.closest('.delete-btn');

    if (editBtn) populateFormForEdit(editBtn.dataset.id);
    if (deleteBtn && confirm('Delete this transaction?')) {
      deleteTransaction(deleteBtn.dataset.id);
    }
  });

  exportBtn.addEventListener('click', handleExport);
  clearDataBtn.addEventListener('click', handleClearData);
  undoClearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    handleUndoClear();
  });
  updateUndoButtonState();

  const footerYear = document.getElementById('footerYear');
  const footerCreator = document.getElementById('footerCreator');
  if (footerYear) footerYear.textContent = new Date().getFullYear();
  if (footerCreator) footerCreator.textContent = COPYRIGHT_HOLDER;
}

document.addEventListener('DOMContentLoaded', init);
