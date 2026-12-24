// Embedded examples may be separate file:// origins. Only accept appearance from the parent.
if (window.parent !== window) {
  window.addEventListener('message', event => {
    if (event.source !== window.parent) return;
    if (location.protocol !== 'file:' && event.origin !== location.origin) return;
    const theme = event.data?.designLabTheme;
    if (['system', 'light', 'dark'].includes(theme)) document.documentElement.dataset.dlTheme = theme;
  });
}
