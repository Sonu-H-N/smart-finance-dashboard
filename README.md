# 💰 Smart Finance Dashboard

> A clean, single-user finance tracker with income/expense logging, a live pie chart, PDF reports, and a rule-based spending insight engine — built with vanilla HTML, CSS, and JavaScript.

![PWA Ready](https://img.shields.io/badge/PWA-Installable-3b82f6?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)
![JavaScript](https://img.shields.io/badge/JavaScript-77.5%25-f7df1e?style=flat-square)
![HTML](https://img.shields.io/badge/HTML-16.8%25-e34c26?style=flat-square)
![CSS](https://img.shields.io/badge/CSS-5.7%25-563d7c?style=flat-square)

---

## 📸 Overview

Smart Finance Dashboard is a portfolio / final-year project that covers the core workflow of a personal finance tracker: log income and expenses, see your balance update live, visualize the split with an interactive pie chart, generate PDF reports, and receive intelligent spending insights—all without leaving your browser and without sending data anywhere.

Perfect for learning about vanilla JavaScript, PWA development, and frontend state management.

---

## ✨ Features

### 🔐 Login
- Simple username/password gate (demo credentials shown on the login screen)
- Session persisted in `localStorage`; the dashboard redirects back to login if you're signed out
- **Note:** this is a single hardcoded demo credential, not real authentication — see [Limitations](#-known-limitations) below

### 💸 Transactions
- Add a transaction with a description, **Income or Expense type**, category, and amount
- Categories: Food, Travel, Bills, Shopping, Salary, Other
- Transaction list shows newest first, color-coded green (income) / red (expense)
- Delete any transaction
- All amounts formatted in Indian Rupee (₹) with proper thousands separators
- Full transaction history preserved until explicitly deleted

### 📊 Balance & Summary
- Live-updating Balance, Income, and Expense cards
- Interactive pie chart (Chart.js) comparing income vs. expense, restyled automatically for light/dark mode
- Real-time calculations as transactions are added or removed

### 🤖 Smart Insight
A small rule-based engine that reads your transaction history and surfaces plain-language observations:
- Your single biggest expense category, with its share of total spending
- Your savings rate, with a status (strong / on track / overspending)
- A flag if spending is scattered across many categories
- A nudge to log income if only expenses are recorded

This is deterministic, explainable logic over your own data — not a hosted AI model — which means it works fully offline and never sends your financial data anywhere.

### 📄 PDF Report
- One-click **Download Report** — generates a PDF (via jsPDF) with your balance, income, expense totals, and the full transaction list
- Timestamped reports for record-keeping
- Clean, professional formatting

### 🎨 Interface
- Dark/light theme toggle, persisted across sessions
- Responsive layout for mobile screens (tested on phones, tablets, and desktops)
- Installable as a Progressive Web App with offline support
- Clean, modern design using CSS variables for easy customization

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| HTML5 | Page structure (login + dashboard) |
| CSS3 | CSS-variable-driven theming, responsive layout |
| Vanilla JavaScript (ES6+) | All app logic, no frameworks |
| [Chart.js](https://www.chartjs.org/) | Income vs. expense pie chart |
| [jsPDF](https://parall.ax/products/jspdf) | Client-side PDF report generation |
| localStorage | Transactions, session, and theme persistence |
| Service Worker | PWA offline caching |

### Why Vanilla?
This project intentionally uses vanilla HTML, CSS, and JavaScript to demonstrate:
- Core DOM manipulation without frameworks
- State management with localStorage
- Event handling and form validation
- CSS Grid and Flexbox for responsive layouts
- ES6+ features (arrow functions, destructuring, template literals)

---

## 📂 Project Structure

```
smart-finance-dashboard/
├── login.html           # Entry point — login screen
├── login.js             # Login logic, session check, SW registration
├── index.html           # Main dashboard (protected — requires login)
├── script.js            # All dashboard logic: transactions, chart, insights, PDF
├── style.css            # Shared design system for both pages
├── manifest.json        # PWA manifest (installable, standalone display)
├── service-worker.js    # Offline caching
└── README.md            # This file
```

> **No build tools. No npm. No backend.** Open `login.html` in a browser and it works immediately.

---

## ⚙️ How to Run

### Option 1 — Open directly
```
Double-click login.html   →   Sign in with admin / 1234
```

**Note:** Direct file opening works for the app but won't enable Service Worker functionality for offline mode.

### Option 2 — Live Server (recommended, required for the Service Worker)
```bash
# VS Code extension
Install "Live Server" → Right-click login.html → "Open with Live Server"

# Or with Python 3
python -m http.server 8080
# Then visit http://localhost:8080/login.html

# Or with Node.js http-server
npx http-server
# Visit the URL shown in the terminal
```

### Option 3 — Install as PWA
1. Open the app using Option 2 (Live Server)
2. Look for the "Install" button in your browser's address bar
3. Click to install as a standalone app on your device
4. Works offline once installed and cached

---

## 🔑 Demo Credentials

```
Username: admin
Password: 1234
```

---

## 📋 User Guide

### Adding a Transaction
1. Fill in the **Description** (e.g., "Grocery shopping")
2. Select **Type** (Income or Expense)
3. Pick a **Category** from the dropdown
4. Enter the **Amount** (in rupees)
5. Click **Add Transaction**

### Viewing Balance
The dashboard updates in real-time showing:
- **Balance:** Total income minus expenses
- **Income:** Sum of all income transactions
- **Expenses:** Sum of all expense transactions

### Viewing the Pie Chart
The pie chart automatically updates to show your income vs. expense ratio. Hover over segments to see exact amounts. The chart respects your theme preference (dark/light mode).

### Generating a Report
Click **Download Report** to generate a PDF containing:
- Current balance and summary
- Complete transaction history
- Timestamp of report generation
- Professional formatting

### Deleting Transactions
Click the **Delete** button on any transaction to remove it. The balance and chart update immediately.

### Switching Themes
Toggle the **Dark/Light** button in the top corner. Your preference is saved automatically.

---

## ⚠️ Known Limitations

This is a frontend-only demo, so a few things are intentionally simplified rather than production-grade:

- **Login is a single hardcoded credential pair**, not real authentication. There's no password hashing, no user accounts, and no server-side verification. It exists to demonstrate a protected-page flow.
- **All data lives in localStorage** on one browser/device. Clearing browser data or switching devices loses your transaction history. For mobile, some browsers may clear localStorage if storage is low.
- **"Smart Insight" is rule-based, not a hosted AI model.** It runs entirely client-side over your own data using a handful of financial heuristics (top spending category, savings rate, category spread). No training data, no API calls.
- **Single-user only.** There's no multi-user support or family accounts—it's designed for personal use.
- **Limited categories.** The app has 6 fixed categories; custom categories aren't supported in this version.
- **No budget tracking.** You can see spending but can't set per-category budgets or receive warnings when you overspend.
- **PDF export is basic.** Reports are text-only; no charts or visualizations are embedded in the PDF.

For a production version, swap localStorage for a real backend (Firebase, Supabase, or Node.js/Express + a database) and replace the login check with proper authentication.

---

## 🗂️ Data Storage

| Key | Contents |
|---|---|
| `transactions` | Array of `{ id, text, amount, category, type, date }` — positive amount = income, negative = expense |
| `loggedIn` | `"true"` while signed in; cleared on logout |
| `theme` | `dark` or `light` |

### Data Format Example
```json
{
  "transactions": [
    { "id": 1, "text": "Salary", "amount": 50000, "category": "Salary", "type": "income", "date": "2026-09-11" },
    { "id": 2, "text": "Groceries", "amount": -2000, "category": "Food", "type": "expense", "date": "2026-09-11" }
  ],
  "loggedIn": "true",
  "theme": "dark"
}
```

---

## 🔮 Possible Extensions

- 📅 **Monthly/yearly filtering and trend charts** — view spending patterns over time
- 🏦 **Multiple accounts or wallets** — track different money pools separately
- ☁️ **Backend sync with real authentication** — sync across devices with a proper database
- 🔁 **Recurring transactions** — set up bills or income that repeat monthly
- 📊 **Budget limits per category** — set spending caps and receive alerts
- 💾 **Data export/import** — backup and restore data as CSV or JSON
- 📱 **Mobile app** — build native iOS/Android versions using React Native or Flutter
- 🔔 **Notifications** — alert users when they approach budget limits
- 📈 **Advanced analytics** — spending forecasts, financial goal tracking
- 🌍 **Multi-currency support** — handle different currencies with live exchange rates

---

## 🐛 Troubleshooting

### Service Worker not caching offline
- Ensure you're running the app via a local server (Option 2), not by opening the file directly
- Check your browser's DevTools → Application → Service Workers to see if it's registered
- Try clearing the browser cache and reloading

### Theme toggle not persisting
- Ensure localStorage is enabled in your browser
- Check DevTools → Application → Local Storage to verify the `theme` key is saved

### PDF download fails
- Verify you have enough disk space
- Try a different browser if the issue persists
- Check the browser console for error messages

### Login loop (keeps redirecting to login)
- Clear localStorage and try again with credentials `admin` / `1234`
- Check DevTools → Application → Local Storage to see if `loggedIn` key exists

### Chart not displaying
- Ensure Chart.js library is loading (check Network tab in DevTools)
- Try refreshing the page or restarting the server

---

## 🚀 Performance & Accessibility

### Performance
- **No external API calls** — everything runs locally, so it's blazingly fast
- **Small bundle size** — only ~50KB with all dependencies
- **Lazy-loaded charts** — Chart.js only initializes when needed

### Accessibility
- Semantic HTML for screen readers
- ARIA labels on interactive elements
- Keyboard navigation support
- High contrast in both light and dark modes
- Readable font sizes and spacing

---

## 📚 Learning Resources

This project demonstrates:
- **DOM Manipulation:** Creating, updating, and deleting elements dynamically
- **Event Handling:** Form submissions, clicks, theme toggles
- **State Management:** Managing app state with localStorage
- **Responsive Design:** Mobile-first CSS Grid and Flexbox
- **PWA Basics:** Service Workers, manifest files, offline caching
- **Third-party Libraries:** Integrating Chart.js and jsPDF
- **PDF Generation:** Client-side PDF creation with jsPDF
- **ES6+ JavaScript:** Arrow functions, destructuring, template literals, async/await

Perfect for beginners wanting to build a real-world project or for portfolio demonstration.

---

## 🔒 Privacy & Security

- **No data leaves your device.** All processing happens in your browser.
- **No analytics or tracking.** This app doesn't use Google Analytics, Mixpanel, or any tracking tools.
- **No third-party services.** Except for libraries (Chart.js, jsPDF) loaded from CDNs, nothing is sent anywhere.
- **Clearing browser storage deletes everything.** There's no cloud backup or recovery.

---

## 💡 Tips & Tricks

- **Keyboard shortcuts:** Press Tab to navigate form fields; Enter to submit
- **Bulk delete:** Delete transactions one by one (batch delete coming soon)
- **Export data:** Copy the JSON from DevTools → Local Storage to back up your data manually
- **Dark mode at night:** Use the theme toggle to reduce eye strain in low light
- **Mobile home screen:** Add to your home screen for quick access, like a native app

---

## 🤝 Contributing

This is a personal portfolio project, but feedback and suggestions are welcome! Feel free to:
- Fork the repository
- Create a feature branch
- Make improvements
- Submit a pull request

---

## 🎓 Project Context

Built as a **portfolio / final-year project** to demonstrate:
- Frontend development skills with vanilla JavaScript
- UI/UX design principles
- Progressive Web App development
- State management without frameworks
- PDF generation and charting libraries
- Responsive web design

---

## 👨‍💻 Author

**Sonu H N**
Passionate about web development and building tools that make managing money simpler. Interested in frontend technologies, PWA development, and financial software.

- GitHub: [@Sonu-H-N](https://github.com/Sonu-H-N)
- Portfolio: [Check out more projects](https://github.com/Sonu-H-N?tab=repositories)

---

## 📜 License

This project is open-source under the **MIT License**. You're free to use, modify, and distribute it as long as you include the original license. See LICENSE file for details.

---

## 🙋 FAQ

**Q: Can I use this as a real finance tracker?**
A: For personal learning and small-scale use, yes. For serious financial tracking, use dedicated apps like YNAB, Mint, or GnuCash that sync across devices and have better security.

**Q: Will my data be lost if I close the browser?**
A: No, data is stored in localStorage and persists across browser sessions until you clear your cache.

**Q: Can I share my data with family?**
A: Not in this version—it's single-user only. For multi-user support, you'd need a backend database.

**Q: Is this mobile-friendly?**
A: Yes! It's fully responsive and works on phones, tablets, and desktops. You can even install it as a PWA on mobile.

**Q: Can I add more categories?**
A: Not through the UI in this version. You'd need to modify the `script.js` file to add more categories to the array.

---

## 📝 Version History

- **v1.0.0** (Current) — Initial release with core features: transactions, balance tracking, pie chart, PDF reports, smart insights, PWA support, dark/light theme

---

**Happy tracking! 💸**
