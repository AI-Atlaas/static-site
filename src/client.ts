// Theme, search, the current category and the copy button. The pages are complete without this file.
const $ = <T extends Element>(selector: string) => document.querySelector<T>(selector)!;
const $$ = <T extends Element>(selector: string, root: ParentNode = document) => [...root.querySelectorAll<T>(selector)];

const toggle = $<HTMLButtonElement>('[data-theme-toggle]');
const root = document.documentElement;
const showTheme = () => toggle.setAttribute('aria-pressed', String(root.classList.contains('dark')));
showTheme();
toggle.addEventListener('click', () => {
  const dark = root.classList.toggle('dark');
  showTheme();
  try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch { /* Storage can be blocked. */ }
});

if (document.querySelector('#search')) directory();

for (const button of $$<HTMLButtonElement>('[data-copy]')) {
  const label = button.querySelector('span')!;
  const source = (button.closest('[data-copy-group]') ?? document).querySelector('[data-copy-text]')!;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(source.textContent ?? '');
      label.textContent = 'Copied';
    } catch {
      // The browser blocked the clipboard, so the text is selected for copying by hand.
      getSelection()?.selectAllChildren(source);
      label.textContent = 'Selected';
    }
    setTimeout(() => { label.textContent = 'Copy'; }, 2000);
  });
}

function directory() {
  const input = $<HTMLInputElement>('#search');
  const result = $('.search-status');
  const empty = $<HTMLElement>('[data-empty]');
  const tools = $$<HTMLElement>('[data-tool]').map((element) => ({ element, text: normalize(element.textContent) }));
  const sections = $$<HTMLElement>('[data-section]');
  const links = new Map($$<HTMLAnchorElement>('.categories a').map((link) => [decodeURIComponent(link.hash.slice(1)), link]));

  function normalize(text: string) {
    return text.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase();
  }

  function search() {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    let found = 0;
    for (const { element, text } of tools) {
      const match = words.every((word) => text.includes(word));
      element.hidden = !match;
      if (match) found++;
    }
    for (const section of sections) {
      const count = section.querySelectorAll('[data-tool]:not([hidden])').length;
      const link = links.get(section.id)!;
      section.hidden = link.parentElement!.hidden = !count;
      link.querySelector('small')!.textContent = String(count);
    }
    empty.hidden = found > 0;
    result.textContent = words.length ? `${found} ${found === 1 ? 'tool' : 'tools'} found` : '';

    const url = new URL(location.href);
    if (words.length) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    if (url.href !== location.href) history.replaceState(null, '', url);
  }

  input.addEventListener('input', search);
  $('form[role=search]').addEventListener('submit', (event) => event.preventDefault());
  $('[data-clear]').addEventListener('click', () => { input.value = ''; search(); input.focus(); });
  input.value = new URLSearchParams(location.search).get('q') ?? '';
  if (input.value) search();

  // Marks the category being read: the last section whose top has passed under the header.
  let current: HTMLAnchorElement | undefined;
  let queued = false;
  function markCurrent() {
    queued = false;
    const line = parseFloat(getComputedStyle(root).scrollPaddingTop) + 8;
    const section = sections.findLast((item) => !item.hidden && item.getBoundingClientRect().top <= line);
    let link = section && links.get(section.id);
    // Small screens don't list subcategories, so the category they belong to is marked.
    if (link && !link.offsetParent) link = link.closest('ul')?.parentElement?.querySelector('a') ?? link;
    if (link === current) return;
    current?.removeAttribute('aria-current');
    link?.setAttribute('aria-current', 'location');
    current = link;
    if (!link) return;
    // Scrolls only the category list. scrollIntoView would also move the page.
    const nav = $<HTMLElement>('.categories');
    const box = nav.getBoundingClientRect();
    const row = link.getBoundingClientRect();
    if (row.top < box.top || row.bottom > box.bottom) nav.scrollTop += row.top - box.top - box.height / 2;
    if (row.left < box.left || row.right > box.right) nav.scrollLeft += row.left - box.left - 16;
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(markCurrent); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  input.addEventListener('input', queue);
  queue();
}

export {};
