// The command menu. Open it with Ctrl+K (⌘K on a Mac), the "/" key, or the
// Menu button in the header. Type to filter, use the arrow keys to move, press
// Enter to choose and Escape to close.
//
// The markup (in CommandMenu.astro) follows the ARIA "combobox with listbox"
// pattern: focus stays in the text field, and aria-activedescendant tells
// screen readers which option is highlighted.
import { copyText } from './clipboard';
import { getTheme, toggleTheme } from './theme';
import { toast } from './toast';

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

function setup(dialog: HTMLDialogElement) {
  const input = dialog.querySelector<HTMLInputElement>('[data-cmdk-input]');
  const list = dialog.querySelector<HTMLElement>('[data-cmdk-list]');
  const empty = dialog.querySelector<HTMLElement>('[data-cmdk-empty]');
  const query = dialog.querySelector<HTMLElement>('[data-cmdk-query]');
  const themeLabel = dialog.querySelector<HTMLElement>('[data-cmdk-theme-label]');
  if (!input || !list || !empty || !query) return;

  const options = Array.from(dialog.querySelectorAll<HTMLElement>('[role="option"]'));
  const groups = Array.from(dialog.querySelectorAll<HTMLElement>('[role="group"]'));
  // Each option's searchable text is prepared once, not on every key press.
  const searchText = new Map(options.map((option) => [option, normalise(option.dataset.search ?? '')]));

  let visible = options;
  let active = -1;
  let returnFocus: HTMLElement | null = null;

  function highlight(index: number, scroll = true) {
    for (const option of options) option.setAttribute('aria-selected', 'false');
    if (!visible.length) {
      active = -1;
      input!.removeAttribute('aria-activedescendant');
      return;
    }
    active = (index + visible.length) % visible.length;
    const option = visible[active];
    option.setAttribute('aria-selected', 'true');
    input!.setAttribute('aria-activedescendant', option.id);
    if (scroll) option.scrollIntoView({ block: 'nearest' });
  }

  function filter() {
    const words = normalise(input!.value).split(/\s+/).filter(Boolean);
    visible = options.filter((option) => {
      const text = searchText.get(option) ?? '';
      const match = words.every((word) => text.includes(word));
      option.hidden = !match;
      return match;
    });
    for (const group of groups) group.hidden = !group.querySelector('[role="option"]:not([hidden])');
    empty!.hidden = visible.length > 0;
    query!.textContent = input!.value.trim();
    highlight(0);
  }

  function open() {
    if (dialog.open) return;
    returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (themeLabel) {
      themeLabel.textContent = getTheme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
    }
    input!.value = '';
    filter();
    dialog.showModal();
    input!.focus();
  }

  function close() {
    if (dialog.open) dialog.close();
  }

  dialog.addEventListener('close', () => {
    returnFocus?.focus({ preventScroll: true });
    returnFocus = null;
  });

  function go(href: string, newTab: boolean) {
    const url = new URL(href, window.location.href);
    if (newTab) {
      close();
      window.open(url, '_blank', 'noopener');
      return;
    }
    const samePage = url.origin === window.location.origin && url.pathname === window.location.pathname;
    if (samePage && url.hash) {
      // Don't send focus back to the Menu button: let it follow the jump.
      returnFocus = null;
      close();
      window.location.hash = url.hash;
      return;
    }
    close();
    window.location.href = url.href;
  }

  async function choose(option: HTMLElement) {
    const { action, href, newTab, value } = option.dataset;
    if (href) {
      go(href, newTab === 'true');
      return;
    }
    close();
    if (action === 'toggle-theme') toggleTheme();
    if (action === 'copy') toast((await copyText(value ?? '')) ? 'Email address copied' : 'Copy failed');
  }

  input.addEventListener('input', filter);

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      highlight(active + 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      highlight(active - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (visible[active]) choose(visible[active]);
    }
  });

  // A click on an option chooses it. A click on the dimmed backdrop (which
  // counts as a click on the <dialog> itself) closes the menu.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      close();
      return;
    }
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    if (option) choose(option);
  });

  // The mouse highlights options too, without scrolling the list under it.
  list.addEventListener('pointermove', (event) => {
    const option = (event.target as HTMLElement).closest<HTMLElement>('[role="option"]');
    const index = option ? visible.indexOf(option) : -1;
    if (index !== -1 && index !== active) highlight(index, false);
  });

  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (dialog.open) close();
      else open();
    } else if (event.key === '/' && !dialog.open && !isTyping(event.target)) {
      event.preventDefault();
      open();
    }
  });

  for (const button of document.querySelectorAll('[data-cmdk-open]')) {
    button.addEventListener('click', open);
  }
}

const dialog = document.querySelector<HTMLDialogElement>('[data-cmdk]');
if (dialog) setup(dialog);
