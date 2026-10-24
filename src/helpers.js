// Opens the EXISTING login modal (or the portal if already logged in).
// openPortalOrLogin() lives in script1.js, so we call it through window.
export function openPortal(e) {
  if (e) e.preventDefault(); // stop the link from jumping to #loginModal
  window.openPortalOrLogin();
}
