# Customer Feedback Dashboard Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a two-page customer feedback dashboard for a Vietnamese coffee chain using plain HTML/CSS/JS with localStorage persistence.

**Architecture:** Single `shared/app.js` holds all global functions (storage, form logic, table render, filters, CSV export). Pages call named init functions (`initSubmit()` / `initAdmin()`). Navigation is a JS-injected HTML string — no server, no fetch, no build tools required.

**Tech Stack:** Plain HTML5, CSS3, JavaScript (ES5-compatible), Tailwind CSS via CDN, browser localStorage.

---

## File Map

| File | Responsibility |
|---|---|
| `index.html` | Redirect to `pages/submit.html` |
| `pages/submit.html` | Feedback form page |
| `pages/admin.html` | Admin table + filters page |
| `shared/styles.css` | Coffee theme variables + shared layout |
| `shared/app.js` | All JS logic: storage, form, table, filters, CSV |
| `SPEC.md` | Feature spec |
| `CLAUDE.md` | Project instructions for Claude |

---

## Task 1: Project Scaffold — SPEC.md

**Files:**
- Create: `SPEC.md`

- [ ] **Step 1: Create SPEC.md**

```markdown
# Customer Feedback Dashboard — Spec

## Users
- **Customers:** submit feedback via /submit page (anonymous OK)
- **Managers:** view all feedback via /admin page

## Screens
1. **/submit** — feedback form
2. **/admin** — table of all feedback with filters

## Data fields
- name (text, optional)
- location (dropdown: District 1, District 3, Thao Dien)
- rating (1-5)
- comment (textarea, required)
- timestamp (auto-generated)

## Storage
- Browser localStorage (no server)

## Filters on /admin
- Location
- Minimum rating
- Date range (from / to)

## Sentiment indicator
- Rating 1-2: red background
- Rating 3: yellow background
- Rating 4-5: green background

## Export
- "Export CSV" button on /admin downloads filtered rows

## Out of scope (today)
- Authentication
- Real database
- Email notifications
- Multi-language UI
```

- [ ] **Step 2: Create folder structure**

```bash
mkdir pages
mkdir shared
mkdir -p .claude/skills
```

- [ ] **Step 3: Commit SPEC.md only**

```bash
git add SPEC.md
git commit -m "spec: customer feedback dashboard"
```

---

## Task 2: Shared Styles

**Files:**
- Create: `shared/styles.css`

- [ ] **Step 1: Create shared/styles.css**

```css
:root {
  --coffee-dark: #7c3f1e;
  --coffee-mid: #c8793a;
  --coffee-light: #f5d79e;
  --cream: #fdf6ec;
  --border: #e8c99a;
}

* {
  box-sizing: border-box;
}

body {
  background-color: var(--cream);
  font-family: 'Segoe UI', system-ui, sans-serif;
  margin: 0;
  min-height: 100vh;
}

/* Navigation */
.nav {
  background-color: var(--coffee-dark);
  padding: 12px 24px;
  display: flex;
  align-items: center;
  gap: 24px;
}

.nav-brand {
  color: var(--coffee-light);
  font-weight: 700;
  font-size: 1.1rem;
  text-decoration: none;
}

.nav-link {
  color: #fff;
  text-decoration: none;
  font-size: 0.95rem;
  opacity: 0.85;
  transition: opacity 0.15s;
}

.nav-link:hover {
  opacity: 1;
}

/* Star widget */
.stars {
  display: flex;
  gap: 4px;
  font-size: 1.8rem;
  cursor: pointer;
  user-select: none;
}

.star {
  color: #d1b48c;
  transition: color 0.1s;
}

.star.active {
  color: var(--coffee-mid);
}

/* Admin two-column layout */
.admin-layout {
  display: flex;
  gap: 0;
  min-height: calc(100vh - 52px);
}

.admin-sidebar {
  width: 220px;
  min-width: 220px;
  background: #fff;
  border-right: 1px solid var(--border);
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.admin-main {
  flex: 1;
  padding: 24px;
  overflow-x: auto;
}

/* Filter label */
.filter-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--coffee-dark);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 4px;
}

/* Sentiment row colors */
.row-red    { background-color: #fee2e2; }
.row-yellow { background-color: #fef9c3; }
.row-green  { background-color: #dcfce7; }
```

- [ ] **Step 2: Verify file saved correctly**

Open `shared/styles.css` in VS Code and confirm the `:root` block and `.nav` block are present.

- [ ] **Step 3: Commit**

```bash
git add shared/styles.css
git commit -m "styles: shared coffee theme"
```

---

## Task 3: Shared JS — Storage and Utilities

**Files:**
- Create: `shared/app.js`

- [ ] **Step 1: Create shared/app.js with storage and utility functions**

```javascript
var STORAGE_KEY = 'feedbackEntries';

function getEntries() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch (e) {
    return [];
  }
}

function saveEntry(entry) {
  var entries = getEntries();
  entries.push(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

function formatDate(timestamp) {
  var d = new Date(timestamp);
  var day   = String(d.getDate()).padStart(2, '0');
  var month = String(d.getMonth() + 1).padStart(2, '0');
  var year  = d.getFullYear();
  var hours = String(d.getHours()).padStart(2, '0');
  var mins  = String(d.getMinutes()).padStart(2, '0');
  return day + '/' + month + '/' + year + ' ' + hours + ':' + mins;
}

function starsHtml(rating) {
  var s = '';
  for (var i = 1; i <= 5; i++) {
    s += i <= rating ? '★' : '☆';
  }
  return s;
}

function buildCSV(rows) {
  var BOM = '﻿';
  var header = 'Date,Location,Rating,Name,Comment\n';
  var lines = rows.map(function(e) {
    var comment = '"' + (e.comment || '').replace(/"/g, '""') + '"';
    var name    = '"' + (e.name    || '').replace(/"/g, '""') + '"';
    return [formatDate(e.timestamp), e.location, e.rating, name, comment].join(',');
  });
  return BOM + header + lines.join('\n');
}

function NAV_HTML(active) {
  return '<nav class="nav">' +
    '<a href="../pages/submit.html" class="nav-brand">☕ Phản Hồi Khách Hàng</a>' +
    '<a href="../pages/submit.html" class="nav-link' + (active === 'submit' ? ' font-bold underline' : '') + '">Gửi Phản Hồi</a>' +
    '<a href="../pages/admin.html"  class="nav-link' + (active === 'admin'  ? ' font-bold underline' : '') + '">Quản Trị</a>' +
    '</nav>';
}
```

- [ ] **Step 2: Verify utility functions in browser console**

Open any HTML file in browser (or create a temp test). Open DevTools console and paste:

```javascript
// paste shared/app.js contents first, then:
console.assert(formatDate(0).length === 16, 'formatDate length');
console.assert(starsHtml(3) === '★★★☆☆', 'starsHtml 3');
console.assert(starsHtml(5) === '★★★★★', 'starsHtml 5');
console.assert(buildCSV([]).includes('﻿'), 'CSV has BOM');
console.assert(buildCSV([]).includes('Date,Location'), 'CSV has header');
var row = {timestamp: 1717200000000, location: 'District 1', rating: 4, name: 'Test', comment: 'Hello, world'};
var csv = buildCSV([row]);
console.assert(csv.includes('"Hello, world"'), 'CSV wraps comment in quotes');
console.log('All assertions passed');
```

Expected: `All assertions passed` with no errors.

- [ ] **Step 3: Commit**

```bash
git add shared/app.js
git commit -m "app.js: storage, formatDate, starsHtml, buildCSV, NAV_HTML"
```

---

## Task 4: Index Redirect + Navigation Scaffold

**Files:**
- Create: `index.html`
- Create: `pages/submit.html` (shell only)
- Create: `pages/admin.html` (shell only)

- [ ] **Step 1: Create index.html**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta http-equiv="refresh" content="0; url=pages/submit.html">
  <title>Phản Hồi Khách Hàng</title>
</head>
<body>
  <p>Đang chuyển hướng... <a href="pages/submit.html">Nhấn đây nếu không tự chuyển</a></p>
</body>
</html>
```

- [ ] **Step 2: Create pages/submit.html shell**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Gửi Phản Hồi</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="../shared/styles.css">
</head>
<body>
  <div id="nav"></div>
  <main class="max-w-lg mx-auto mt-10 px-4">
    <h1 class="text-2xl font-bold mb-6" style="color: var(--coffee-dark);">Gửi Phản Hồi</h1>
  </main>
  <script src="../shared/app.js"></script>
  <script>
    document.getElementById('nav').innerHTML = NAV_HTML('submit');
  </script>
</body>
</html>
```

- [ ] **Step 3: Create pages/admin.html shell**

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Quản Trị Phản Hồi</title>
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="../shared/styles.css">
</head>
<body>
  <div id="nav"></div>
  <div class="admin-layout">
    <aside class="admin-sidebar" id="sidebar"></aside>
    <main class="admin-main" id="main-content"></main>
  </div>
  <script src="../shared/app.js"></script>
  <script>
    document.getElementById('nav').innerHTML = NAV_HTML('admin');
  </script>
</body>
</html>
```

- [ ] **Step 4: Verify in browser**

Open `index.html` in browser (double-click or Live Server). Expected:
- Redirects to `pages/submit.html`
- Nav bar shows with coffee-brown background
- "Gửi Phản Hồi" and "Quản Trị" links visible
- Clicking "Quản Trị" opens `pages/admin.html` with same nav
- No console errors

- [ ] **Step 5: Commit**

```bash
git add index.html pages/submit.html pages/admin.html
git commit -m "scaffold: nav and placeholder pages"
```

---

## Task 5: Submit Form HTML

**Files:**
- Modify: `pages/submit.html`

- [ ] **Step 1: Replace the `<main>` block in pages/submit.html with the full form**

Replace everything between `<main ...>` and `</main>` with:

```html
<main class="max-w-lg mx-auto mt-10 px-4 pb-16">
  <div class="bg-white rounded-2xl shadow-md p-8 border" style="border-color: var(--border);">
    <h1 class="text-2xl font-bold mb-6 text-center" style="color: var(--coffee-dark);">
      ☕ Gửi Phản Hồi
    </h1>

    <!-- Success banner (hidden by default) -->
    <div id="success-banner" class="hidden mb-4 p-3 rounded-lg bg-green-100 text-green-800 text-center font-medium">
      Cảm ơn bạn đã gửi phản hồi! ☕
    </div>

    <form id="feedback-form" novalidate>
      <!-- Name -->
      <div class="mb-4">
        <label class="block text-sm font-semibold mb-1" style="color: var(--coffee-dark);">Họ và tên</label>
        <input id="input-name" type="text" placeholder="Họ và tên (không bắt buộc)"
          class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
          style="border-color: var(--border); focus:ring-color: var(--coffee-mid);">
      </div>

      <!-- Location -->
      <div class="mb-4">
        <label class="block text-sm font-semibold mb-1" style="color: var(--coffee-dark);">Địa điểm <span class="text-red-500">*</span></label>
        <select id="input-location"
          class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2"
          style="border-color: var(--border);">
          <option value="District 1">District 1</option>
          <option value="District 3">District 3</option>
          <option value="Thao Dien">Thao Dien</option>
        </select>
      </div>

      <!-- Rating -->
      <div class="mb-4">
        <label class="block text-sm font-semibold mb-1" style="color: var(--coffee-dark);">Đánh giá <span class="text-red-500">*</span></label>
        <div class="stars" id="star-widget">
          <span class="star" data-value="1">★</span>
          <span class="star" data-value="2">★</span>
          <span class="star" data-value="3">★</span>
          <span class="star" data-value="4">★</span>
          <span class="star" data-value="5">★</span>
        </div>
        <p id="error-rating" class="hidden mt-1 text-xs text-red-600">Vui lòng chọn số sao.</p>
      </div>

      <!-- Comment -->
      <div class="mb-6">
        <label class="block text-sm font-semibold mb-1" style="color: var(--coffee-dark);">Ý kiến <span class="text-red-500">*</span></label>
        <textarea id="input-comment" rows="4" placeholder="Ý kiến của bạn..."
          class="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 resize-none"
          style="border-color: var(--border);"></textarea>
        <p id="error-comment" class="hidden mt-1 text-xs text-red-600">Vui lòng nhập ý kiến của bạn.</p>
      </div>

      <!-- Submit -->
      <button type="submit"
        class="w-full py-3 rounded-lg text-white font-semibold text-sm transition-opacity hover:opacity-90"
        style="background-color: var(--coffee-mid);">
        Gửi phản hồi
      </button>
    </form>
  </div>
</main>
```

- [ ] **Step 2: Verify form renders correctly**

Open `pages/submit.html` in browser. Expected:
- White card centered on cream background
- All four fields visible
- Five stars in a row (inactive gray-brown color)
- Submit button warm brown

- [ ] **Step 3: Commit**

```bash
git add pages/submit.html
git commit -m "submit form: HTML structure"
```

---

## Task 6: Submit Form JavaScript (initSubmit)

**Files:**
- Modify: `shared/app.js` — add `initSubmit()`
- Modify: `pages/submit.html` — call `initSubmit()`

- [ ] **Step 1: Add initSubmit() to the bottom of shared/app.js**

```javascript
function initSubmit() {
  var selectedRating = 0;
  var stars = document.querySelectorAll('#star-widget .star');

  // Star hover and click
  stars.forEach(function(star) {
    star.addEventListener('mouseover', function() {
      var val = parseInt(star.getAttribute('data-value'));
      stars.forEach(function(s) {
        s.classList.toggle('active', parseInt(s.getAttribute('data-value')) <= val);
      });
    });

    star.addEventListener('mouseout', function() {
      stars.forEach(function(s) {
        s.classList.toggle('active', parseInt(s.getAttribute('data-value')) <= selectedRating);
      });
    });

    star.addEventListener('click', function() {
      selectedRating = parseInt(star.getAttribute('data-value'));
      stars.forEach(function(s) {
        s.classList.toggle('active', parseInt(s.getAttribute('data-value')) <= selectedRating);
      });
      document.getElementById('error-rating').classList.add('hidden');
    });
  });

  // Clear comment error on input
  document.getElementById('input-comment').addEventListener('input', function() {
    if (this.value.trim()) {
      document.getElementById('error-comment').classList.add('hidden');
    }
  });

  // Form submit
  document.getElementById('feedback-form').addEventListener('submit', function(e) {
    e.preventDefault();
    var valid = true;

    if (!selectedRating) {
      document.getElementById('error-rating').classList.remove('hidden');
      valid = false;
    }

    var comment = document.getElementById('input-comment').value.trim();
    if (!comment) {
      document.getElementById('error-comment').classList.remove('hidden');
      valid = false;
    }

    if (!valid) return;

    var entry = {
      id:        Date.now().toString(),
      timestamp: Date.now(),
      name:      document.getElementById('input-name').value.trim(),
      location:  document.getElementById('input-location').value,
      rating:    selectedRating,
      comment:   comment
    };

    saveEntry(entry);

    // Reset form
    document.getElementById('feedback-form').reset();
    selectedRating = 0;
    stars.forEach(function(s) { s.classList.remove('active'); });

    // Success banner
    var banner = document.getElementById('success-banner');
    banner.classList.remove('hidden');
    setTimeout(function() { banner.classList.add('hidden'); }, 3000);
  });
}
```

- [ ] **Step 2: Call initSubmit() in pages/submit.html**

In `pages/submit.html`, replace the inline `<script>` block at the bottom with:

```html
<script src="../shared/app.js"></script>
<script>
  document.getElementById('nav').innerHTML = NAV_HTML('submit');
  initSubmit();
</script>
```

- [ ] **Step 3: Test — happy path**

Open `pages/submit.html` in browser:
1. Click the 4th star — first 4 stars turn amber, last stays gray
2. Type a comment
3. Click "Gửi phản hồi"
4. Expected: green success banner appears, form resets, stars go gray

Open DevTools → Application → Local Storage → your file origin.
Expected: `feedbackEntries` key exists with a JSON array containing one entry with `rating: 4`.

- [ ] **Step 4: Test — validation**

1. Click submit with no rating, no comment → both error messages appear in red
2. Click a star → rating error disappears
3. Type in comment → comment error disappears
4. Submit → success

- [ ] **Step 5: Test — append, not overwrite**

Submit a second entry. Check localStorage — array should now have 2 entries.

- [ ] **Step 6: Commit**

```bash
git add shared/app.js pages/submit.html
git commit -m "submit form: validation + localStorage save"
```

---

## Task 7: Admin Table (initAdmin — render only)

**Files:**
- Modify: `pages/admin.html` — add sidebar and table HTML
- Modify: `shared/app.js` — add `initAdmin()` with render logic

- [ ] **Step 1: Replace aside and main content in pages/admin.html**

Replace the `<aside id="sidebar">` and `<main id="main-content">` elements with:

```html
<aside class="admin-sidebar">
  <div>
    <p class="filter-label">Địa điểm</p>
    <select id="filter-location" class="w-full border rounded px-2 py-1 text-sm" style="border-color: var(--border);">
      <option value="">Tất cả địa điểm</option>
      <option value="District 1">District 1</option>
      <option value="District 3">District 3</option>
      <option value="Thao Dien">Thao Dien</option>
    </select>
  </div>

  <div>
    <p class="filter-label">Đánh giá tối thiểu</p>
    <select id="filter-rating" class="w-full border rounded px-2 py-1 text-sm" style="border-color: var(--border);">
      <option value="1">1 ★</option>
      <option value="2">2 ★</option>
      <option value="3">3 ★</option>
      <option value="4">4 ★</option>
      <option value="5">5 ★</option>
    </select>
  </div>

  <div>
    <p class="filter-label">Từ ngày</p>
    <input id="filter-from" type="date" class="w-full border rounded px-2 py-1 text-sm" style="border-color: var(--border);">
  </div>

  <div>
    <p class="filter-label">Đến ngày</p>
    <input id="filter-to" type="date" class="w-full border rounded px-2 py-1 text-sm" style="border-color: var(--border);">
  </div>

  <button id="btn-export"
    class="w-full mt-auto py-2 rounded text-white text-sm font-semibold transition-opacity hover:opacity-90"
    style="background-color: var(--coffee-mid);">
    Xuất CSV
  </button>
</aside>

<main class="admin-main">
  <p id="count-label" class="text-sm mb-3" style="color: var(--coffee-dark);"></p>
  <div id="table-container"></div>
</main>
```

- [ ] **Step 2: Add initAdmin() to shared/app.js**

Append to the bottom of `shared/app.js`:

```javascript
function getFilteredEntries() {
  var entries = getEntries();
  var loc     = document.getElementById('filter-location').value;
  var minRat  = parseInt(document.getElementById('filter-rating').value) || 1;
  var fromVal = document.getElementById('filter-from').value;
  var toVal   = document.getElementById('filter-to').value;

  var fromDate = fromVal ? new Date(fromVal) : null;
  var toDate   = toVal   ? new Date(toVal)   : null;
  if (toDate) toDate.setHours(23, 59, 59, 999); // include the full to-day

  return entries.filter(function(e) {
    if (loc && e.location !== loc) return false;
    if (e.rating < minRat) return false;
    if (fromDate && new Date(e.timestamp) < fromDate) return false;
    if (toDate   && new Date(e.timestamp) > toDate)   return false;
    return true;
  });
}

function sentimentClass(rating) {
  if (rating <= 2) return 'row-red';
  if (rating === 3) return 'row-yellow';
  return 'row-green';
}

function renderTable() {
  var all      = getEntries();
  var filtered = getFilteredEntries();
  filtered.sort(function(a, b) { return b.timestamp - a.timestamp; });

  var countEl = document.getElementById('count-label');
  var container = document.getElementById('table-container');

  countEl.textContent = 'Đang hiển thị ' + filtered.length + ' / ' + all.length + ' phản hồi';

  if (all.length === 0) {
    container.innerHTML = '<p class="text-gray-500 mt-8 text-center">Chưa có phản hồi nào.</p>';
    return;
  }

  if (filtered.length === 0) {
    container.innerHTML = '<p class="text-gray-500 mt-8 text-center">Không có phản hồi phù hợp với bộ lọc.</p>';
    return;
  }

  var rows = filtered.map(function(e) {
    return '<tr class="' + sentimentClass(e.rating) + '">' +
      '<td class="px-3 py-2 text-sm whitespace-nowrap">' + formatDate(e.timestamp) + '</td>' +
      '<td class="px-3 py-2 text-sm">' + e.location + '</td>' +
      '<td class="px-3 py-2 text-sm whitespace-nowrap">' + starsHtml(e.rating) + '</td>' +
      '<td class="px-3 py-2 text-sm">' + (e.name || '<span class="text-gray-400">—</span>') + '</td>' +
      '<td class="px-3 py-2 text-sm">' + e.comment + '</td>' +
    '</tr>';
  }).join('');

  container.innerHTML =
    '<table class="w-full border-collapse text-left">' +
      '<thead>' +
        '<tr style="background-color: var(--coffee-dark); color: #fff;">' +
          '<th class="px-3 py-2 text-sm font-semibold">Ngày</th>' +
          '<th class="px-3 py-2 text-sm font-semibold">Địa điểm</th>' +
          '<th class="px-3 py-2 text-sm font-semibold">Đánh giá</th>' +
          '<th class="px-3 py-2 text-sm font-semibold">Tên</th>' +
          '<th class="px-3 py-2 text-sm font-semibold">Ý kiến</th>' +
        '</tr>' +
      '</thead>' +
      '<tbody>' + rows + '</tbody>' +
    '</table>';
}

function initAdmin() {
  renderTable();

  // Wire all filters
  ['filter-location', 'filter-rating', 'filter-from', 'filter-to'].forEach(function(id) {
    document.getElementById(id).addEventListener('change', renderTable);
  });

  // CSV export
  document.getElementById('btn-export').addEventListener('click', function() {
    var rows = getFilteredEntries();
    rows.sort(function(a, b) { return b.timestamp - a.timestamp; });
    if (!rows.length) {
      alert('Không có dữ liệu để xuất.');
      return;
    }
    var csv  = buildCSV(rows);
    var blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    var url  = URL.createObjectURL(blob);
    var a    = document.createElement('a');
    var today = new Date();
    var dateStr = today.getFullYear() + '-' +
      String(today.getMonth() + 1).padStart(2, '0') + '-' +
      String(today.getDate()).padStart(2, '0');
    a.href     = url;
    a.download = 'feedback-export-' + dateStr + '.csv';
    a.click();
    URL.revokeObjectURL(url);
  });
}
```

- [ ] **Step 3: Call initAdmin() in pages/admin.html**

Replace the `<script>` block at the bottom of `pages/admin.html` with:

```html
<script src="../shared/app.js"></script>
<script>
  document.getElementById('nav').innerHTML = NAV_HTML('admin');
  initAdmin();
</script>
```

- [ ] **Step 4: Test — table renders entries**

With 2–3 entries already in localStorage from Task 6 testing:
1. Open `pages/admin.html`
2. Expected: table shows all entries, newest first
3. Expected: correct date format `DD/MM/YYYY HH:mm`
4. Expected: star symbols shown correctly (e.g. `★★★★☆` for rating 4)
5. Expected: count label shows "Đang hiển thị 3 / 3 phản hồi"

- [ ] **Step 5: Test — empty state**

In DevTools console: `localStorage.clear()` → refresh page.
Expected: "Chưa có phản hồi nào." message, count shows "0 / 0".

- [ ] **Step 6: Commit**

```bash
git add pages/admin.html shared/app.js
git commit -m "admin table: render entries from localStorage"
```

---

## Task 8: Admin Filters

**Files:**
- No new files — `initAdmin()` already wires filters in Task 7. This task is verify + commit.

- [ ] **Step 1: Add 3–4 varied test entries via the submit form**

Open `pages/submit.html`. Submit these entries:
- District 1, rating 5, comment "Tuyệt vời"
- District 3, rating 2, comment "Chờ lâu quá"
- Thao Dien, rating 3, comment "Bình thường"
- District 1, rating 4, comment "Cà phê ngon"

- [ ] **Step 2: Test — location filter**

Open `pages/admin.html`. Set Location = District 1.
Expected: only District 1 rows visible. Count shows "2 / 4".

- [ ] **Step 3: Test — minimum rating filter**

Reset location to "Tất cả". Set Min rating = 4.
Expected: only 4★ and 5★ rows. Count shows "2 / 4".

- [ ] **Step 4: Test — date range filter**

Set "Từ ngày" to tomorrow's date.
Expected: "Không có phản hồi phù hợp với bộ lọc." message.
Clear the date → all rows return.

- [ ] **Step 5: Test — combined filters**

Set Location = District 1 AND Min rating = 4.
Expected: only the District 1 / 4★ row shows.

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "admin filters: location, rating, date range"
```

---

## Task 9: Sentiment Color Coding

**Files:**
- Already implemented in `sentimentClass()` in Task 7's `shared/app.js`. This task is verify only.

- [ ] **Step 1: Verify sentiment colors**

Open `pages/admin.html` with the 4 test entries:
- Rating 2 row → light red background (`#fee2e2`)
- Rating 3 row → light yellow background (`#fef9c3`)
- Rating 4 and 5 rows → light green background (`#dcfce7`)

Confirm text is readable on all three backgrounds.

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "sentiment color coding by rating"
```

---

## Task 10: CSV Export

**Files:**
- Already implemented in `initAdmin()` and `buildCSV()` in Tasks 3 and 7. This task is verify only.

- [ ] **Step 1: Test — export all rows**

With 4 test entries, no filters active. Click "Xuất CSV".
Expected: file `feedback-export-YYYY-MM-DD.csv` downloads.
Open in Excel or a text editor — verify:
- First line: `Date,Location,Rating,Name,Comment`
- Vietnamese characters (e.g. "Tuyệt vời") display correctly
- Comment column is wrapped in double-quotes

- [ ] **Step 2: Test — export filtered rows**

Set Location = District 1. Click "Xuất CSV".
Expected: CSV contains only District 1 rows.

- [ ] **Step 3: Test — nothing to export guard**

In DevTools console: `localStorage.clear()` → refresh.
Click "Xuất CSV".
Expected: alert `"Không có dữ liệu để xuất."` — no file downloaded.

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "csv export with vietnamese UTF-8 BOM"
```

---

## Task 11: CLAUDE.md and Instructor Skill

**Files:**
- Create: `CLAUDE.md`
- Create: `.claude/skills/<skill-name>/SKILL.md` (copy from instructor link)

- [ ] **Step 1: Create CLAUDE.md**

```markdown
# Customer Feedback Dashboard — Project Instructions

## Stack
- Plain HTML, CSS, JavaScript. No build tools.
- Tailwind CSS via CDN for styling only.
- Data stored in browser localStorage under the key `feedbackEntries`.

## Conventions
- All files UTF-8; support Vietnamese text everywhere.
- Keep shared CSS/JS in /shared.
- Dates formatted DD/MM/YYYY for a Vietnamese audience.
- Make the smallest change that satisfies the request; do not refactor unrelated files.

## Reference
- The full feature list is in SPEC.md — read it before building.

## Out of scope (this session)
- Authentication, real database, email, multi-language UI.
```

- [ ] **Step 2: Copy instructor skill**

Download the skill file from the instructor link and save it as `.claude/skills/<skill-folder-name>/SKILL.md`.

- [ ] **Step 3: Verify Claude recognises context**

In terminal at project root, run `claude` and ask:
> What project instructions and skills do you have available here?

Expected: Claude mentions `CLAUDE.md` context (stack, conventions) and lists the instructor skill by name.

- [ ] **Step 4: Commit**

```bash
git add CLAUDE.md .claude/
git commit -m "project context: CLAUDE.md + instructor skill"
```

---

## Task 12: Push to GitHub

- [ ] **Step 1: Create .gitignore**

```
.superpowers/
node_modules/
```

```bash
git add .gitignore
git commit -m "chore: add gitignore"
```

- [ ] **Step 2: Create public GitHub repo**

Go to https://github.com/new. Create a public repo named `feedback-dashboard` (no README, no .gitignore — keep it empty).

- [ ] **Step 3: Push**

```bash
git remote add origin https://github.com/<your-username>/feedback-dashboard.git
git branch -M main
git push -u origin main
```

- [ ] **Step 4: Verify**

Open the GitHub repo URL in browser. Confirm all files including `SPEC.md`, `CLAUDE.md`, `pages/`, `shared/` are present.

---

## Self-Check Rubric

| Criterion | Task |
|---|---|
| SPEC.md committed first | Task 1 |
| CLAUDE.md with stack + conventions | Task 1 |
| Instructor skill recognised by Claude | Task 11 |
| Two-page navigation works | Task 4 |
| Form validates + persists to localStorage | Task 6 |
| Admin table renders entries, newest first | Task 7 |
| All three filters work + combinations | Task 8 |
| Sentiment color coding correct | Task 9 |
| CSV export with Vietnamese chars in Excel | Task 10 |
| Empty states shown | Tasks 7, 10 |
| Code pushed to public GitHub | Task 12 |
