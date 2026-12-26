// Joins the email address from its parts, so it never stands whole in the HTML. Without the script it stays written out.
for (const a of document.querySelectorAll('a.mail')) {
  const address = a.dataset.u + String.fromCharCode(64) + a.dataset.d.split(' ').reverse().join('.');
  a.href = 'mailto:' + address;
  a.textContent = address;
}
