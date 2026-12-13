// The light/dark button on the public pages. Load it in <head> so a saved choice applies before
// the first paint. Until someone taps the button, the page follows the device.
(function () {
  var KEY = 'ours-theme';
  var root = document.documentElement;
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  var button = null;
  var chosen = null; // kept here too, for browsers that block storage

  function saved() {
    var v = null;
    try { v = localStorage.getItem(KEY); } catch (e) {}
    return v === 'light' || v === 'dark' ? v : chosen;
  }
  function isDark() {
    var v = saved();
    return v ? v === 'dark' : device.matches;
  }

  var MOON = '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>';
  var SUN = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>';

  function apply() {
    var v = saved();
    if (v) root.setAttribute('data-theme', v);
    else root.removeAttribute('data-theme');
    if (!button) return;
    var label = isDark() ? 'Switch to light mode' : 'Switch to dark mode';
    button.setAttribute('aria-label', label);
    button.title = label;
    button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (isDark() ? SUN : MOON) + '</svg>';
  }

  function addButton() {
    var style = document.createElement('style');
    style.textContent =
      '#theme-toggle { position: absolute; top: calc(env(safe-area-inset-top, 0px) + 8px); right: calc(env(safe-area-inset-right, 0px) + 8px);' +
      ' width: 44px; height: 44px; margin: 0; padding: 0; display: grid; place-items: center; border-radius: 50%;' +
      ' border: 1.5px solid rgba(128, 132, 170, 0.45); background: transparent; color: inherit; cursor: pointer }' +
      '#theme-toggle svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round }' +
      '@media print { #theme-toggle { display: none } }';
    document.head.appendChild(style);
    button = document.createElement('button');
    button.type = 'button';
    button.id = 'theme-toggle';
    button.addEventListener('click', function () {
      chosen = isDark() ? 'light' : 'dark';
      try { localStorage.setItem(KEY, chosen); } catch (e) {}
      apply();
    });
    document.body.insertBefore(button, document.body.firstChild);
    apply();
  }

  apply();
  document.addEventListener('DOMContentLoaded', addButton);
  // Keep up with the device, with another tab, and with a page brought back by the Back button.
  if (device.addEventListener) device.addEventListener('change', apply);
  window.addEventListener('storage', apply);
  window.addEventListener('pageshow', apply);
})();
