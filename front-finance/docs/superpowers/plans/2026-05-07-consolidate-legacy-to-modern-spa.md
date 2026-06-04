# Consolidar Arquitetura Legada para SPA Moderna Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove todas as versões legadas (app.jsx, base-fin.jsx, main-*.jsx) e consolidar o projeto em uma Single Page Application moderna com React Router, mantendo funcionalidade idêntica.

**Architecture:** Criar um componente `App.jsx` raiz com React Router v6 que gerencia navegação entre duas páginas (ComiteCredito e BaseFinanciamentos). Ambas as páginas já existem em `src/pages/` com componentes bem estruturados. O roteamento será handler no nível da aplicação, com um único `index.html` e um único entry point (`main.jsx`).

**Tech Stack:** React 18, React Router v6, Vite, IndexedDB (via DBStore)

---

## File Structure

```
📁 src/
  ├── App.jsx (NEW) - Root component with React Router setup
  ├── main.jsx (MODIFY) - Single entry point, no duplicates
  ├── pages/
  │   ├── ComiteCredito.jsx (KEEP)
  │   ├── BaseFinanciamentos.jsx (KEEP)
  │   └── NotFound.jsx (KEEP)
  ├── components/
  │   ├── Shared/ (KEEP - already complete)
  │   ├── ComiteCredito/ (KEEP - already complete)
  │   └── BaseFinanciamentos/ (KEEP - already complete)
  ├── services/ (KEEP - already complete)
  ├── hooks/ (KEEP - already complete)
  ├── utils/ (KEEP - already complete)
  └── styles/ (KEEP)

📁 root/
  ├── index.html (MODIFY - single entry point)
  ├── Comite de Credito.html (DELETE)
  ├── Base de Financiamentos.html (DELETE)
  ├── _dbcheck.html (DELETE)
  ├── app.jsx (DELETE - legacy)
  ├── base-fin.jsx (DELETE - legacy)
  ├── main.jsx (DELETE - keep only src/main.jsx)
  ├── main-base-fin.jsx (DELETE)
  ├── vite.config.js (MODIFY - single build target)
  └── package.json (NO CHANGES - dependencies already correct)
```

---

## Task 1: Install React Router

**Files:**
- Modify: `package.json`

- [ ] **Step 1: Install react-router-dom**

```bash
npm install react-router-dom@latest
```

Expected: Installation completes successfully, `package-lock.json` updated.

- [ ] **Step 2: Verify installation**

```bash
npm list react-router-dom
```

Expected: Shows `react-router-dom@<version>` installed.

---

## Task 2: Create App.jsx with React Router

**Files:**
- Create: `src/App.jsx`

- [ ] **Step 1: Create the App component**

```jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import ComiteCredito from './pages/ComiteCredito';
import BaseFinanciamentos from './pages/BaseFinanciamentos';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ComiteCredito />} />
        <Route path="/comite" element={<ComiteCredito />} />
        <Route path="/base" element={<BaseFinanciamentos />} />
        <Route path="/base-financiamentos" element={<BaseFinanciamentos />} />
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </Router>
  );
}
```

Save as `/home/condoconta/front-finance/src/App.jsx`

---

## Task 3: Update main.jsx to use new App

**Files:**
- Modify: `src/main.jsx` (currently `main.jsx` in root, será movido/consolidado)

- [ ] **Step 1: Update main.jsx**

Replace the entire file with:

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import ErrorBoundary from './components/Shared/ErrorBoundary.jsx';
import './styles/index.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
);
```

- [ ] **Step 2: Verify it's at correct path**

Ensure the file is at: `/home/condoconta/front-finance/src/main.jsx`

---

## Task 4: Update index.html to single entry point

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Update index.html**

Replace entire file with:

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Front Finance — Comitê de Crédito</title>
  <meta name="description" content="Calculadora de elegibilidade para financiamento de condomínios">
</head>
<body>
  <div id="root"></div>
  <script type="module" src="/src/main.jsx"></script>
</body>
</html>
```

---

## Task 5: Update vite.config.js

**Files:**
- Modify: `vite.config.js`

- [ ] **Step 1: Update vite.config.js**

Replace the entire file with:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    include: ['src/**/*.test.{js,jsx}'],
    setupFiles: ['src/test-setup.js'],
  },
  server: {
    port: 5173,
    open: true
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  }
})
```

---

## Task 6: Update Sidebar navigation links

**Files:**
- Modify: `src/components/Shared/Sidebar.jsx`

- [ ] **Step 1: Check current Sidebar implementation**

Run:
```bash
grep -n "nav-item\|href\|to=" src/components/Shared/Sidebar.jsx | head -20
```

- [ ] **Step 2: If using anchor tags, update to use React Router Link**

The Sidebar should use React Router's `<Link>` instead of `<a>` tags. Update:

```jsx
import { Link } from 'react-router-dom';

// Change:
// <a href="/path">Name</a>
// To:
// <Link to="/path">Name</Link>
```

Make sure links point to:
- `/` or `/comite` for Comitê de Crédito
- `/base` or `/base-financiamentos` for Base de Financiamentos

Run test to verify no broken links:
```bash
npm test -- src/components/Shared/Sidebar.jsx
```

---

## Task 7: Remove old main.jsx and main-base-fin.jsx from root

**Files:**
- Delete: `main.jsx` (in root)
- Delete: `main-base-fin.jsx`

- [ ] **Step 1: Verify new src/main.jsx exists**

```bash
ls -la src/main.jsx
```

Expected: File exists at `/home/condoconta/front-finance/src/main.jsx`

- [ ] **Step 2: Delete legacy files**

```bash
rm -f main.jsx main-base-fin.jsx
```

- [ ] **Step 3: Verify deletion**

```bash
ls main.jsx main-base-fin.jsx 2>&1 | grep "cannot access"
```

Expected: "cannot access" error for both files

---

## Task 8: Remove legacy HTML files

**Files:**
- Delete: `Comite de Credito.html`
- Delete: `Base de Financiamentos.html`
- Delete: `_dbcheck.html`

- [ ] **Step 1: List files to delete**

```bash
ls -la "Comite de Credito.html" "Base de Financiamentos.html" "_dbcheck.html"
```

- [ ] **Step 2: Delete files**

```bash
rm -f "Comite de Credito.html" "Base de Financiamentos.html" "_dbcheck.html"
```

- [ ] **Step 3: Verify deletion**

```bash
ls -la *.html
```

Expected: Only `index.html` exists

---

## Task 9: Remove legacy app.jsx and base-fin.jsx

**Files:**
- Delete: `app.jsx`
- Delete: `base-fin.jsx`

- [ ] **Step 1: Backup verification**

Ensure that all functionality from these files is present in `src/pages/`:

```bash
wc -l app.jsx base-fin.jsx src/pages/ComiteCredito.jsx src/pages/BaseFinanciamentos.jsx
```

Expected: Migrations complete, logic preserved in modern components

- [ ] **Step 2: Delete files**

```bash
rm -f app.jsx base-fin.jsx
```

- [ ] **Step 3: Verify deletion**

```bash
ls app.jsx base-fin.jsx 2>&1 | grep "cannot access"
```

Expected: Both show "cannot access" error

---

## Task 10: Update backup folder

**Files:**
- Modify: `.bkp/` folder

- [ ] **Step 1: Clear backup folder or rename it**

```bash
mv .bkp .bkp-legacy-archive
```

Or delete if backups not needed:

```bash
rm -rf .bkp
```

---

## Task 11: Verify build works

**Files:**
- No files modified, verification only

- [ ] **Step 1: Clean and install dependencies**

```bash
rm -rf node_modules package-lock.json
npm install
```

Expected: All dependencies install successfully

- [ ] **Step 2: Run dev server**

```bash
npm run dev
```

Expected: Server starts at `http://localhost:5173`, no errors in console

- [ ] **Step 3: Test navigation**

In browser:
- Visit `http://localhost:5173/` → Should show Comitê de Crédito page
- Visit `http://localhost:5173/comite` → Should show Comitê de Crédito page
- Visit `http://localhost:5173/base` → Should show Base de Financiamentos page
- Visit `http://localhost:5173/invalid-route` → Should show 404 page

Expected: All routes load correctly

- [ ] **Step 4: Test functionality**

In Comitê de Crédito page:
- Fill form fields
- Verify calculations update in real-time
- Test Save button

In Base de Financiamentos page:
- Verify table loads with data
- Test filters and search
- Test pagination

Expected: All features work identically to legacy version

- [ ] **Step 5: Stop dev server**

```bash
# Press Ctrl+C in terminal
```

---

## Task 12: Run tests

**Files:**
- No files modified, verification only

- [ ] **Step 1: Run all tests**

```bash
npm test
```

Expected: All tests pass or show only expected failures

- [ ] **Step 2: Check test coverage (optional)**

```bash
npm test -- --coverage
```

Expected: Coverage reports show no regression from before

---

## Task 13: Build for production

**Files:**
- No files modified, verification only

- [ ] **Step 1: Create production build**

```bash
npm run build
```

Expected: Build completes successfully, output in `dist/` folder

- [ ] **Step 2: Verify build contents**

```bash
ls -la dist/
```

Expected: Contains `index.html`, `assets/` folder with `.js` and `.css` files

- [ ] **Step 3: Test production build locally**

```bash
npm run preview
```

Expected: Preview server starts, navigate to shown URL and verify all pages load

- [ ] **Step 4: Stop preview server**

```bash
# Press Ctrl+C
```

---

## Task 14: Clean up and commit

**Files:**
- Various deletions and modifications already done

- [ ] **Step 1: Check git status**

```bash
git status
```

Expected: Shows:
- Deleted: `app.jsx`, `base-fin.jsx`, `main.jsx`, `main-base-fin.jsx`, `.bkp/`
- Deleted: HTML files (`Comite de Credito.html`, etc.)
- Modified: `index.html`, `vite.config.js`, `package-lock.json`
- Created: `src/App.jsx`, `src/main.jsx` (moved from root)

- [ ] **Step 2: Stage all changes**

```bash
git add -A
```

- [ ] **Step 3: Commit changes**

```bash
git commit -m "refactor: consolidate legacy architecture to modern SPA with React Router

- Remove monolithic app.jsx and base-fin.jsx
- Consolidate multiple HTML entry points to single index.html
- Create unified App.jsx with React Router v6 for navigation
- Move main.jsx to src/ directory
- Simplify vite.config.js to single build target
- Update Sidebar navigation to use React Router Link
- All functionality preserved and tested
- Build and dev servers verified working"
```

---

## Verification Checklist

- [ ] No `app.jsx` or `base-fin.jsx` files remain
- [ ] No legacy `main.jsx` or `main-base-fin.jsx` in root directory
- [ ] Only `index.html` exists (no HTML files for specific pages)
- [ ] `src/main.jsx` exists and is entry point
- [ ] `src/App.jsx` exists with Router setup
- [ ] `vite.config.js` has single build target
- [ ] `npm run dev` starts server successfully
- [ ] All routes work: `/`, `/comite`, `/base`, `/base-financiamentos`
- [ ] Both pages load with full functionality
- [ ] Forms and calculations work
- [ ] Tables and filters work
- [ ] All tests pass
- [ ] Production build (`npm run build`) completes successfully
- [ ] No console errors in dev or production

---

## Notes for Implementation

**Important:** The modern pages (`src/pages/ComiteCredito.jsx` and `src/pages/BaseFinanciamentos.jsx`) are already well-implemented with all required components. This refactor is purely architectural consolidation.

**Sidebar Navigation:** Verify that `src/components/Shared/Sidebar.jsx` properly updates the active state based on current route. It may need a small update to use React Router's `useLocation` hook:

```jsx
import { useLocation } from 'react-router-dom';

// In component:
const location = useLocation();
const activePage = location.pathname.includes('base') ? 'base' : 'comite';
```

**Database:** DBStore in `src/services/database/store.js` handles IndexedDB operations. No changes needed—it will work identically across both pages.

**Tests:** All existing tests in `src/**/*.test.js` should continue to pass. No test updates needed unless component imports change.
