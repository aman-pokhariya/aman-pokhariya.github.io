// A short message at the bottom of the screen ("Email address copied").
// The element is a polite live region, so screen readers read it out too.

let hideTimer: number | undefined;
let clearTimer: number | undefined;

export function toast(message: string) {
  const element = document.querySelector<HTMLElement>('[data-toast]');
  if (!element) return;
  window.clearTimeout(hideTimer);
  window.clearTimeout(clearTimer);
  element.textContent = message;
  element.dataset.visible = 'true';
  hideTimer = window.setTimeout(() => {
    element.dataset.visible = 'false';
    // Empty it once it has faded, so it's gone for screen readers as well.
    clearTimer = window.setTimeout(() => {
      element.textContent = '';
    }, 300);
  }, 2400);
}
