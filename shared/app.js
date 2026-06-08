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
