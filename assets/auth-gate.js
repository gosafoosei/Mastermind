/* auth-gate.js — client-side sign-in gate for static pages.
 * Include as the first element inside <body> on protected pages. It shows a
 * blocking overlay, checks the Neon session, and redirects to login (with a
 * `next` return path) when signed out. Include ONLY on pages that require
 * sign-in — not on login.html itself (avoid a redirect loop).
 *
 * NOTE: this is a client-side gate on a static site. It stops casual access
 * but is not bulletproof (someone can disable JS or fetch files directly).
 * Hard server-side enforcement needs a server/edge runtime; this is the
 * practical option for a purely static deploy.
 */
(function () {
  if (window.__mmGateLoaded) return;
  window.__mmGateLoaded = true;

  var LOGIN = '/login.html'; // root-relative (site is deployed at domain root)

  function returnPath() {
    return encodeURIComponent(location.pathname + location.search);
  }

  function showOverlay() {
    if (document.getElementById('mm-gate-overlay')) return;
    var el = document.createElement('div');
    el.id = 'mm-gate-overlay';
    el.style.cssText = 'position:fixed;inset:0;z-index:2147483647;background:#030a26;color:#dbe7ff;' +
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;' +
      'font:500 15px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px';
    el.innerHTML = '<div style="font-size:30px;opacity:.9">&#128274;</div>' +
      '<div>Please sign in to continue.<div style="margin-top:6px;font-size:13px;opacity:.7">Checking your session\u2026</div></div>';
    (document.body || document.documentElement).appendChild(el);
  }

  function goLogin() {
    window.location.replace(LOGIN + '?next=' + returnPath());
  }

  function ready(fn) {
    if (document.readyState !== 'loading') fn();
    else document.addEventListener('DOMContentLoaded', fn);
  }

  ready(function () {
    showOverlay();
    var tries = 0;
    (function waitForAuthClient() {
      if (window.MMNeon && typeof window.MMNeon.getSession === 'function') {
        window.MMNeon.getSession().then(function (res) {
          var ok = !!(res && res.data && (res.data.session || res.data.user));
          if (ok) {
            var o = document.getElementById('mm-gate-overlay');
            if (o) o.remove();
            window.dispatchEvent(new CustomEvent('mm-authenticated'));
          } else {
            goLogin();
          }
        }).catch(function () { goLogin(); });
      } else if (tries++ < 100) {
        setTimeout(waitForAuthClient, 100);
      } else {
        // Auth bundle never became available — send to login to re-auth/retry.
        goLogin();
      }
    })();
  });
})();