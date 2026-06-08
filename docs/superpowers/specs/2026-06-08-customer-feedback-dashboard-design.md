# Customer Feedback Dashboard — Design Spec

**Date:** 2026-06-08
**Project:** Vietnamese Coffee Chain — Customer Feedback Dashboard
**Stack:** Plain HTML, CSS, JavaScript. Tailwind CSS via CDN. Data in browser localStorage.

---

## Visual Style

- **Theme:** Warm & Cozy — earthy browns, ambers, creams
- **CSS variables (in `shared/styles.css`):**
  - `--coffee-dark: #7c3f1e`
  - `--coffee-mid: #c8793a`
  - `--cream: #fdf6ec`
  - `--border: #e8c99a`
- Tailwind CDN for utility classes; custom variables for brand colors

---

## File Structure

```
feedback-dashboard/
├── index.html                  # Redirects to pages/submit.html
├── pages/
│   ├── submit.html             # /submit — customer feedback form
│   └── admin.html              # /admin — manager view
├── shared/
│   ├── styles.css              # Warm theme + shared layout
│   └── app.js                  # ALL logic: storage, form, table, filters, CSV
├── SPEC.md
├── CLAUDE.md
└── .claude/skills/
```

**`shared/app.js` global functions** (plain JS, no modules — loaded via `<script src="../shared/app.js">` before page scripts):
- `initSubmit()` — wires form, star widget, validation, localStorage save
- `initAdmin()` — reads entries, renders table, wires filters, wires CSV export
- `getEntries()` — reads and parses localStorage
- `saveEntry(entry)` — appends entry and writes back
- `formatDate(timestamp)` — returns `DD/MM/YYYY HH:mm`
- `buildCSV(rows)` — returns UTF-8 BOM CSV string

**Navigation** is injected via inline JS in each page into `<div id="nav">` — no fetch, no iframe, purely file-based.

---

## Data Model

**localStorage key:** `feedbackEntries`

**Entry schema:**
```json
{
  "id": "1717123456789",
  "timestamp": 1717123456789,
  "name": "Nguyễn Văn A",
  "location": "District 1",
  "rating": 4,
  "comment": "Cà phê rất ngon, phục vụ tốt!"
}
```

| Field | Type | Constraints |
|---|---|---|
| `id` | string | `Date.now().toString()`, unique |
| `timestamp` | number | Unix ms, auto-generated |
| `name` | string | Optional, empty string if blank |
| `location` | string | `"District 1"` \| `"District 3"` \| `"Thao Dien"` |
| `rating` | number | Integer 1–5, required |
| `comment` | string | Required, min 1 character |

**Sentiment row colors:**
- Rating 1–2 → `bg-red-100`
- Rating 3 → `bg-yellow-100`
- Rating 4–5 → `bg-green-100`

---

## Page: /submit

**Layout:** Centered card on cream background. Nav at top.

**Form fields (top to bottom):**
1. **Name** — `<input type="text">`, optional, placeholder: `"Họ và tên (không bắt buộc)"`
2. **Location** — `<select>`: District 1, District 3, Thao Dien
3. **Rating** — 5-star click widget (5 `★` spans); hover highlights, click locks; required
4. **Comment** — `<textarea>`, required, placeholder: `"Ý kiến của bạn..."`
5. **Submit button** — label: `"Gửi phản hồi"`, warm brown background

**Validation:**
- Comment empty → inline error: `"Vui lòng nhập ý kiến của bạn."`
- Rating not selected → inline error: `"Vui lòng chọn số sao."`
- Errors clear as soon as the field is filled

**On successful submit:**
1. Build entry with `id = Date.now().toString()`, `timestamp = Date.now()`
2. `saveEntry(entry)` to localStorage
3. Show success banner: `"Cảm ơn bạn đã gửi phản hồi! ☕"` (green, above form)
4. Reset all fields and star widget to 0
5. Banner auto-hides after 3 seconds

---

## Page: /admin

**Layout:** Nav at top. Two-column: narrow sidebar (left) + table (right).

### Sidebar Filters

| Filter | Control | Default |
|---|---|---|
| Location | `<select>` | "Tất cả địa điểm" |
| Minimum rating | `<select>` 1★–5★ | 1 (show all) |
| From date | `<input type="date">` | empty |
| To date | `<input type="date">` | empty |

- All filters fire on `oninput`/`onchange` — no Apply button needed
- Export CSV button at the bottom of the sidebar

### Table

**Columns:** Date | Location | Rating | Name | Comment

- Sorted newest first (by `timestamp` descending)
- Date formatted as `DD/MM/YYYY HH:mm`
- Rating displayed as filled/empty stars (e.g. `★★★★☆`)
- Row background colored by sentiment
- Count label above table: `"Đang hiển thị X / Y phản hồi"`

**Date filter logic:** Convert entry `timestamp` and From/To inputs to `Date` objects before comparing (not string comparison).

### Empty States

- No entries in localStorage → `"Chưa có phản hồi nào."`
- Entries exist but no filter match → `"Không có phản hồi phù hợp với bộ lọc."`

---

## CSV Export

**Trigger:** "Xuất CSV" button in admin sidebar. Exports currently-filtered rows only.

**Format:**
```
Date,Location,Rating,Name,Comment
"01/06/2025 14:32","District 1",5,"Nguyễn Văn A","Cà phê rất ngon!"
```

**Implementation (`buildCSV(rows)`):**
- Prepend UTF-8 BOM (`﻿`) for correct Vietnamese rendering in Excel
- Header: `Date,Location,Rating,Name,Comment`
- Comment field wrapped in double-quotes
- `Blob` with `type: 'text/csv;charset=utf-8'`, downloaded via temporary `<a>` element
- Filename: `feedback-export-YYYY-MM-DD.csv`
- Guard: if filtered rows empty → `alert("Không có dữ liệu để xuất.")` and abort

---

## Out of Scope

- Authentication
- Real database / server
- Email notifications
- Multi-language UI
- Edit / delete entries
