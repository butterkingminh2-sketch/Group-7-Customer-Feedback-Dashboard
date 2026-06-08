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
    var location = '"' + (e.location || '').replace(/"/g, '""') + '"';
    return [formatDate(e.timestamp), location, e.rating, name, comment].join(',');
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

function getFilteredEntries() {
  var entries = getEntries();
  var loc     = document.getElementById('filter-location').value;
  var minRat  = parseInt(document.getElementById('filter-rating').value) || 1;
  var fromVal = document.getElementById('filter-from').value;
  var toVal   = document.getElementById('filter-to').value;

  var fromDate = fromVal ? new Date(fromVal) : null;
  var toDate   = toVal   ? new Date(toVal)   : null;
  if (toDate) toDate.setHours(23, 59, 59, 999);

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

  function esc(s) {
    return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  var rows = filtered.map(function(e) {
    return '<tr class="' + sentimentClass(e.rating) + '">' +
      '<td class="px-3 py-2 text-sm whitespace-nowrap">' + formatDate(e.timestamp) + '</td>' +
      '<td class="px-3 py-2 text-sm">' + esc(e.location) + '</td>' +
      '<td class="px-3 py-2 text-sm whitespace-nowrap">' + starsHtml(e.rating) + '</td>' +
      '<td class="px-3 py-2 text-sm">' + (e.name ? esc(e.name) : '<span class="text-gray-400">—</span>') + '</td>' +
      '<td class="px-3 py-2 text-sm">' + esc(e.comment) + '</td>' +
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

  ['filter-location', 'filter-rating', 'filter-from', 'filter-to'].forEach(function(id) {
    document.getElementById(id).addEventListener('change', renderTable);
  });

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
