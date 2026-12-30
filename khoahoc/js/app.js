{
  const mo = v => document.querySelectorAll('.bai').forEach(d => { d.open = v; });
  document.getElementById('mo').onclick = () => mo(true);
  document.getElementById('dong').onclick = () => mo(false);
  document.querySelectorAll('nav a[href^="#"]').forEach(a => a.addEventListener('click', () => { document.querySelector(a.getAttribute('href')).open = true; }));
  if (window.renderMathInElement) renderMathInElement(document.querySelector('main'), {delimiters: [{left: '$', right: '$', display: false}], throwOnError: false, strict: false, macros: {'\\frac': '\\dfrac'}});
}
