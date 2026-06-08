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
