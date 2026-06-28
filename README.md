# Personal Budget Tracker

A lightweight, browser-based personal finance app for tracking **income**, **expenses**, **savings**, and your **monthly balance**. Built with plain HTML, CSS, and JavaScript — no backend or install required.

© NathanCodexx Technologies

---

## What This App Does

Personal Budget Tracker helps you manage day-to-day finances in one place:

- **Record transactions** as income, expenses, or savings
- **View a monthly dashboard** with totals for income, expenses, savings, and remaining balance
- **Monitor budget health** with a visual spending ratio indicator
- **Filter transactions** by type (All, Income, Expenses, Savings)
- **Switch currencies** to display amounts in your preferred format
- **Browse by month** to review past or current spending
- **Save data locally** in your browser — nothing is sent to a server
- **Export your data** as a JSON file for backup

**Monthly balance** is calculated as:

```
Monthly Balance = Total Income − Total Expenses − Total Savings
```

---

## Tools & Technologies Used

| Tool | Purpose |
|------|---------|
| **HTML5** | App structure, forms, and semantic layout |
| **CSS3** | Dark-theme UI, responsive grid layout, and component styling |
| **JavaScript (ES6+)** | Transaction logic, calculations, and UI updates |
| **localStorage** | Persistent storage for transactions and currency preference |
| **Intl.NumberFormat** | Locale-aware currency formatting |
| **Google Fonts (DM Sans)** | Typography |

No frameworks, build tools, or package managers are required.

---

## Project Structure

```
desktop-app-personal-budget-tracker/
├── index.html          # Main application page
├── css/
│   └── styles.css      # Styles and responsive layout
├── js/
│   └── app.js          # Application logic and data handling
└── README.md           # Project documentation
```

---

## How to Run

### Option 1: Open directly in a browser

1. Clone or download this project
2. Open `index.html` in any modern browser (Chrome, Firefox, Edge, Safari)

### Option 2: Use a local server (recommended)

Some browsers handle local storage more reliably when served over HTTP:

```bash
# Python 3
python -m http.server 8080

# Then open http://localhost:8080 in your browser
```

---

## How to Use

### 1. Set currency and month

- Use the **Currency** dropdown in the header to choose your preferred currency (PHP, USD, EUR, GBP, and others)
- Use the **Month** picker to view and manage transactions for a specific month

### 2. Add a transaction

1. Select a type: **Income**, **Expense**, or **Savings**
2. Enter the **amount** and **date**
3. Choose a **category** (options change based on transaction type)
4. Optionally add a **description**
5. Click **Add Transaction**

### 3. Review your dashboard

The summary cards at the top show:

- **Total Income** — money received this month
- **Total Expenses** — money spent this month
- **Savings** — amounts set aside this month
- **Monthly Balance** — what remains after expenses and savings

The **Budget Health** bar shows how much of your income is allocated to expenses and savings.

### 4. Manage transactions

- Use filter tabs (**All**, **Income**, **Expenses**, **Savings**) to narrow the list
- Click **✎** to edit a transaction
- Click **✕** to delete a transaction

### 5. Export or clear data

- Click **Export** in the header to download your data as JSON (includes currency and all transactions)
- Click **Clear all data** in the footer to remove all saved transactions (requires confirmation)

---

## Supported Currencies

PHP, USD, EUR, GBP, JPY, CAD, AUD, INR, SGD, MYR, THB, KRW, CNY, CHF, MXN, BRL, IDR, VND

Your currency choice is saved automatically and restored on your next visit.

---

## Data & Privacy

- All data is stored in your browser's **localStorage**
- No accounts, servers, or internet connection are required after the page loads
- Clearing browser data may remove your saved transactions

---

## License

© NathanCodexx Technologies. All rights reserved.
