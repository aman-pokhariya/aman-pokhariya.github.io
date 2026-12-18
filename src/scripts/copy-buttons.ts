// Any <button data-copy="text"> copies its text when clicked, and briefly
// swaps its label to "Copied". Used for the email buttons.
import { copyText } from './clipboard';
import { toast } from './toast';

for (const button of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const label = button.querySelector<HTMLElement>('[data-copy-label]');
  const original = label?.textContent ?? '';
  let timer: number | undefined;

  button.addEventListener('click', async () => {
    const copied = await copyText(button.dataset.copy ?? '');
    toast(copied ? button.dataset.copyMessage ?? 'Copied' : 'Copy failed. Select the text instead.');
    if (!copied || !label) return;
    button.dataset.copied = 'true';
    label.textContent = 'Copied';
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      button.dataset.copied = 'false';
      label.textContent = original;
    }, 2000);
  });
}
