// Clinique Lumen : site de démonstration (portfolio Agence WOOP)
// Une seule question de la FAQ ouverte à la fois
document.querySelectorAll('details').forEach(function (d) {
  d.addEventListener('toggle', function () {
    if (!d.open) return;
    d.parentElement.querySelectorAll('details').forEach(function (o) { if (o !== d) o.open = false; });
  });
});
