// Odéa : site de démonstration (portfolio Agence WOOP)
document.addEventListener('submit', function (e) {
  e.preventDefault();
  var btn = e.target.querySelector('button[type="submit"]');
  if (btn) { btn.textContent = 'Merci, on vous rappelle'; }
});
