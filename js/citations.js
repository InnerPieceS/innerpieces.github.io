// In-text citations and the BibTeX copy button.
// Each citation is <span class="cite">[<a href="#ref-KEY">?</a>, ...]</span>; each work is <li id="ref-KEY"> in
// ol.references. The list is ordered by first citation on the page (uncited works keep their order, last) and
// both the list and the marks are numbered from it, so adding or moving a citation needs no manual renumbering.
(function () {
  const list = document.querySelector('ol.references');
  if (list) {
    const marks = [...document.querySelectorAll('.cite a[href^="#ref-"]')];
    const order = [];
    for (const a of marks) {
      const id = a.getAttribute('href').slice(1);
      if (!order.includes(id)) order.push(id);
    }
    const items = [...list.children];
    const rank = li => { const i = order.indexOf(li.id); return i < 0 ? order.length + items.indexOf(li) : i; };
    items.sort((x, y) => rank(x) - rank(y)).forEach(li => list.appendChild(li));
    const number = new Map(items.map((li, i) => [li.id, i + 1]));
    for (const a of marks) {
      const id = a.getAttribute('href').slice(1), li = document.getElementById(id);
      if (!number.has(id)) { console.warn('citation without a reference entry:', id); continue; }
      a.textContent = number.get(id);
      a.title = li.textContent.trim().replace(/\s+/g, ' ');
    }
  }

  const copy = document.getElementById('bibtex-copy'), text = document.getElementById('bibtex-text');
  if (copy && text) {
    copy.addEventListener('click', () => {
      const done = ok => { copy.textContent = ok ? 'Copied' : 'Select and copy'; setTimeout(() => { copy.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text.textContent).then(() => done(true), () => done(false));
      } else {                       // file:// pages: select the entry so Ctrl/Cmd-C works
        const r = document.createRange(); r.selectNodeContents(text);
        const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
        done(false);
      }
    });
  }
})();
