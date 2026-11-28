// The Real Deal Finder: 40 Black Friday / Cyber Monday deals, checked by
// hand on 28 Nov 2026, on hash routes with the filters in the hash so any
// filtered view is a shareable, screenshot-able address.
//
//   #/                                  the board, filters in the query
//   #/?cat=Audio&min=40&sort=discount   a filtered board
//   #/deal/<id>                         one deal, with its verdict
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals } from './data.js';
import { deal, list, missing, applyFilters } from './views.js';

const app = document.getElementById('app');
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

function readFilters() {
  const hash = location.hash.replace(/^#\/\??/, '');
  const p = new URLSearchParams(hash.startsWith('deal/') ? '' : hash);
  return {
    q: p.get('q') || '',
    cat: p.get('cat') || '',
    store: p.get('store') || '',
    min: p.get('min') || '',
    verdict: p.get('verdict') || '',
    sort: p.get('sort') || 'discount',
  };
}

function writeFilters(f) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(f)) if (v && !(k === 'sort' && v === 'discount')) p.set(k, v);
  const qs = p.toString();
  history.replaceState(null, '', '#/' + (qs ? '?' + qs : ''));
}

function wireFilters(f) {
  const bind = (id, key, event = 'change') => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener(event, () => {
      f[key] = el.value;
      writeFilters(f);
      renderList(f, false);
    });
  };
  bind('cat', 'cat');
  bind('store', 'store');
  bind('min', 'min');
  bind('verdict', 'verdict');
  bind('sort', 'sort');
  const q = document.getElementById('q');
  if (q) {
    q.addEventListener('input', () => {
      f.q = q.value;
      writeFilters(f);
      const shown = applyFilters(deals, f);
      const grid = document.getElementById('deals');
      const count = document.getElementById('count');
      if (grid && count) {
        // Re-render only the grid + count so the search box keeps focus.
        renderList(f, true);
      }
    });
    q.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') e.preventDefault();
    });
  }
}

function renderList(f, keepFocus) {
  const active = document.activeElement && document.activeElement.id === 'q';
  const selStart = active ? document.getElementById('q').selectionStart : 0;
  const selEnd = active ? document.getElementById('q').selectionEnd : 0;
  app.innerHTML = list(deals, f, categories, stores);
  wireFilters(f);
  if (keepFocus && active) {
    const q = document.getElementById('q');
    q.focus();
    q.setSelectionRange(selStart, selEnd);
  }
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | The Real Deal Finder`;
    app.innerHTML = found ? deal(found, deals) : missing();
  } else {
    document.title = 'The Real Deal Finder — Black Friday 2026';
    renderList(readFilters(), false);
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
