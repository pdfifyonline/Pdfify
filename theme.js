(() => {
  const themes = [
    { color: '#c62828', hover: '#a31515', rgb: '198, 40, 40', background: '#fff6f5' },
    { color: '#ad1457', hover: '#880e4f', rgb: '173, 20, 87', background: '#fff5f8' },
    { color: '#6a1b9a', hover: '#4a148c', rgb: '106, 27, 154', background: '#faf5ff' },
    { color: '#4527a0', hover: '#311b92', rgb: '69, 39, 160', background: '#f6f5ff' },
    { color: '#1565c0', hover: '#0d47a1', rgb: '21, 101, 192', background: '#f3f8ff' },
    { color: '#0277bd', hover: '#01579b', rgb: '2, 119, 189', background: '#f2faff' },
    { color: '#00695c', hover: '#004d40', rgb: '0, 105, 92', background: '#f1faf8' },
    { color: '#2e7d32', hover: '#1b5e20', rgb: '46, 125, 50', background: '#f3faf3' },
    { color: '#8d4e00', hover: '#6d3b00', rgb: '141, 78, 0', background: '#fff8ef' },
    { color: '#455a64', hover: '#263238', rgb: '69, 90, 100', background: '#f4f8fa' },
  ];
  const storageKey = 'pdfify-theme-index';
  let previous = -1;

  try {
    previous = Number.parseInt(localStorage.getItem(storageKey), 10);
  } catch {
    previous = -1;
  }

  const choices = themes.map((_, index) => index).filter((index) => index !== previous);
  const selected = themes[choices[Math.floor(Math.random() * choices.length)]];
  const root = document.documentElement;
  root.style.setProperty('--primary-red', selected.color);
  root.style.setProperty('--primary-hover', selected.hover);
  root.style.setProperty('--primary-red-rgb', selected.rgb);
  root.style.setProperty('--theme-page-bg', selected.background);

  const themeColor = document.querySelector('meta[name="theme-color"]');
  if (themeColor) themeColor.content = selected.color;

  const overrides = document.createElement('style');
  overrides.textContent = `
    body { background-color: var(--theme-page-bg) !important; }
    .tool-search:focus { border-color: var(--primary-red); box-shadow: 0 0 0 3px rgba(var(--primary-red-rgb), .15); }
    .tool-card .tool-icon { color: var(--primary-red); background: rgba(var(--primary-red-rgb), .1); }
    .all-tools-page .tool-card .tool-icon { color: var(--primary-red); background: rgba(var(--primary-red-rgb), .1); }
    .hdr-signup, .all-tools-page .all-btn { background: var(--primary-red); }
    .all-tools-page .back-home:hover { background: var(--primary-red); }
    .all-tools-page .all-h { border-bottom-color: rgba(var(--primary-red-rgb), .12); }
    .grid-cards a:hover { box-shadow: 0 2px 8px rgba(var(--primary-red-rgb), .12); }
    .form-box input:focus { outline-color: rgba(var(--primary-red-rgb), .35); }
    .pf-btn { border-color: var(--primary-red); background: var(--primary-red); }
    .pf-btn.alt, .pf-stat b { color: var(--primary-red); }
    .tx:hover { background: rgba(var(--primary-red-rgb), .14); outline-color: var(--primary-red); }
    .logo i { filter: drop-shadow(0 2px 4px rgba(var(--primary-red-rgb), .3)); }
  `;
  document.head.append(overrides);

  try {
    localStorage.setItem(storageKey, String(themes.indexOf(selected)));
  } catch {
    // Theme changes still work when browser storage is unavailable.
  }
})();
