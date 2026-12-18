'use strict';

const grid = document.querySelector('#product-grid');
const search = document.querySelector('#search');
const sort = document.querySelector('#sort');
const conditionFilter = document.querySelector('#condition-filter');
const priceFilter = document.querySelector('#price-filter');
const categories = document.querySelector('#categories');
const detail = document.querySelector('#detail');

let category = 'Semua';
const cats = ['Semua', 'Buku', 'Alat tulis', 'Elektronik', 'Tas', 'Praktikum', 'Lainnya'];

// Simpan filter terakhir agar tidak hilang saat halaman dimuat ulang.
function saveFilter() {
  try {
    sessionStorage.setItem('km-filter', JSON.stringify({ q: search.value, sort: sort.value, category, condition: conditionFilter.value, maxPrice: priceFilter.value }));
  } catch { /* penyimpanan sesi tidak tersedia */ }
}

function loadFilter() {
  try {
    const f = JSON.parse(sessionStorage.getItem('km-filter'));
    if (!f) return;
    search.value = typeof f.q === 'string' ? f.q : '';
    if ([...sort.options].some(o => o.value === f.sort)) sort.value = f.sort;
    if (cats.includes(f.category)) category = f.category;
    if ([...conditionFilter.options].some(o => o.value === f.condition)) conditionFilter.value = f.condition;
    if ([...priceFilter.options].some(o => o.value === f.maxPrice)) priceFilter.value = f.maxPrice;
  } catch { /* abaikan data filter yang rusak */ }
}

// Data di localStorage bisa rusak atau diubah manual; abaikan produk yang tidak lengkap.
function isValidProduct(p) {
  return Boolean(p) && typeof p === 'object' &&
    typeof p.id === 'string' && typeof p.name === 'string' && p.name.trim() !== '' &&
    Number.isFinite(Number(p.price));
}

function availableProducts() {
  return KM.products().filter(isValidProduct);
}

// Saring produk berdasarkan kategori aktif, kondisi, batas harga, dan kata kunci pencarian.
function filterProducts(products, q) {
  const condition = conditionFilter.value;
  const maxPrice = Number(priceFilter.value) || Infinity;
  return products.filter(p =>
    (category === 'Semua' || p.category === category) &&
    (!condition || p.condition === condition) &&
    Number(p.price) <= maxPrice &&
    [p.name, p.description, p.category, p.seller].some(s => String(s ?? '').toLowerCase().includes(q))
  );
}

// Urutkan salinan daftar produk sesuai pilihan dropdown urutkan.
function sortProducts(items, mode) {
  const sorted = [...items];
  if (mode === 'low') sorted.sort((a, b) => a.price - b.price);
  if (mode === 'high') sorted.sort((a, b) => b.price - a.price);
  if (mode === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, 'id'));
  if (mode === 'name-desc') sorted.sort((a, b) => b.name.localeCompare(a.name, 'id'));
  return sorted;
}

// Tandai bagian teks yang cocok dengan kata kunci. Setiap potongan tetap di-escape.
function highlight(text, q) {
  const value = String(text ?? '');
  if (!q) return KM.esc(value);
  const pattern = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
  return value.split(pattern)
    .map((part, i) => i % 2 ? `<mark>${KM.esc(part)}</mark>` : KM.esc(part))
    .join('');
}

// Barang dari form jual barang memakai id berawalan "u", berbeda dari data contoh.
function isUserProduct(p) {
  return p.id.startsWith('u');
}

function productCard(p, q = '') {
  return `
    <article class="product">
      ${KM.art(p)}
      <div class="product-body">
        <span class="category">${KM.esc(p.category)}</span>${isUserProduct(p) ? '<span class="badge-new">Baru diunggah</span>' : ''}
        <h3>${highlight(p.name, q)}</h3>
        <div class="price">${KM.money(p.price)}</div>
        <div class="seller">Penjual: ${highlight(p.seller, q)}</div>
        <div class="product-actions">
          <button class="btn secondary" data-detail="${KM.esc(p.id)}" aria-label="Lihat detail ${KM.esc(p.name)}">Detail</button>
          <button class="btn primary" data-add="${KM.esc(p.id)}" aria-label="Tambah ${KM.esc(p.name)} ke keranjang">+ Keranjang</button>
        </div>
      </div>
    </article>`;
}

// Produk ditampilkan bertahap agar halaman tetap ringan saat barang semakin banyak.
const PAGE_SIZE = 8;
let shown = PAGE_SIZE;
const loadMore = document.querySelector('#load-more');

// keepPage = true hanya dipakai tombol "Muat lebih banyak"; perubahan filter kembali ke halaman awal.
function render(keepPage) {
  if (keepPage !== true) shown = PAGE_SIZE;
  saveFilter();
  // Spasi ganda di kata kunci dirapikan agar "buku  algoritma" tetap ditemukan.
  const q = search.value.toLowerCase().trim().replace(/\s+/g, ' ');
  const items = sortProducts(filterProducts(availableProducts(), q), sort.value);

  const keyword = search.value.trim();
  document.querySelector('#result-count').textContent =
    keyword ? `${items.length} produk untuk "${keyword}"` : `${items.length} produk`;
  document.querySelector('#empty').hidden = items.length > 0;
  document.querySelector('#clear-search').hidden = !keyword;

  grid.innerHTML = items.slice(0, shown).map(p => productCard(p, q)).join('');
  const remaining = items.length - shown;
  loadMore.parentElement.hidden = remaining <= 0;
  loadMore.textContent = `Muat lebih banyak (${Math.min(remaining, PAGE_SIZE)} lagi)`;

  const all = availableProducts();
  document.querySelector('#hero-stock').textContent = ` ${all.length} barang siap dibeli.`;
  const total = c => c === 'Semua' ? all.length : all.filter(p => p.category === c).length;
  categories.innerHTML = cats.map(c =>
    `<button class="chip ${c === category ? 'active' : ''}" data-category="${c}" aria-pressed="${c === category}">${c} <span class="chip-count">${total(c)}</span></button>`
  ).join('');
  updateResetButton();
}

function showDetail(p) {
  document.querySelector('#detail-content').innerHTML = `
    ${KM.art(p)}
    <span class="category">${KM.esc(p.category)} · ${KM.esc(p.condition)}</span>
    <h2>${KM.esc(p.name)}</h2>
    <div class="price">${KM.money(p.price)}</div>
    <p>${KM.esc(p.description)}</p>
    <p class="muted">Penjual: ${KM.esc(p.seller)}</p>
    ${KM.contact(p)}<br>
    ${addButton(p.id)}`;
  detail.showModal();
}

function addButton(id) {
  return KM.cart().includes(id)
    ? '<button class="btn secondary" disabled>✓ Sudah di keranjang</button>'
    : `<button class="btn primary" data-add="${KM.esc(id)}">+ Keranjang</button>`;
}

// Tunggu pengguna berhenti mengetik sebelum menyaring ulang katalog.
let searchTimer;
search.addEventListener('input', () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 250);
});
sort.addEventListener('change', render);
conditionFilter.addEventListener('change', render);
priceFilter.addEventListener('change', render);
document.querySelector('#clear-search').addEventListener('click', () => {
  search.value = '';
  render();
  search.focus();
});

loadMore.addEventListener('click', () => {
  shown += PAGE_SIZE;
  render(true);
});

categories.addEventListener('click', e => {
  const b = e.target.closest('[data-category]');
  if (b) {
    category = b.dataset.category;
    render();
  }
});

// Tombol Reset filter hanya aktif jika ada filter yang sedang dipakai.
const resetButton = document.querySelector('#reset-filter');

function updateResetButton() {
  resetButton.disabled = !(search.value.trim() || sort.value !== 'default' || category !== 'Semua' ||
    conditionFilter.value || priceFilter.value);
}

document.querySelector('#reset-filter').addEventListener('click', () => {
  search.value = '';
  sort.value = 'default';
  conditionFilter.value = '';
  priceFilter.value = '';
  category = 'Semua';
  render();
  KM.toast('Filter dikembalikan ke awal.');
  // Tombol menjadi nonaktif setelah reset, jadi fokus dipindah ke kolom pencarian.
  search.focus();
});

function openDetail(id) {
  const p = availableProducts().find(p => p.id === id);
  if (p) showDetail(p);
}

grid.addEventListener('click', e => {
  // Klik pada foto atau nama produk juga membuka detail, sama seperti tombol Detail.
  const card = e.target.closest('.product');
  if (card && e.target.closest('.product-art, h3')) {
    openDetail(card.querySelector('[data-detail]').dataset.detail);
    return;
  }
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.add) KM.add(b.dataset.add);
  if (b.dataset.detail) openDetail(b.dataset.detail);
});

detail.addEventListener('click', e => {
  // Klik pada latar di luar kotak dialog menutup detail produk.
  if (e.target === detail) {
    const box = detail.getBoundingClientRect();
    const outside = e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom;
    if (outside) {
      detail.close();
      return;
    }
  }
  const b = e.target.closest('[data-add]');
  if (b) {
    KM.add(b.dataset.add);
    b.outerHTML = addButton(b.dataset.add);
  }
});

document.querySelector('#close-detail').addEventListener('click', () => detail.close());

const toTop = document.querySelector('#to-top');
const pageFooter = document.querySelector('footer');

// Saat footer terlihat, tombol naik agar tidak menutupi teks footer.
function placeToTop() {
  toTop.hidden = window.scrollY < 600;
  const overlap = window.innerHeight - pageFooter.getBoundingClientRect().top;
  toTop.style.bottom = overlap > 0 ? `${overlap + 22}px` : '';
}

window.addEventListener('scroll', placeToTop, { passive: true });
window.addEventListener('resize', placeToTop);
toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

loadFilter();
render();

// Pintasan keyboard: tekan "/" untuk langsung mengetik di kolom pencarian.
document.addEventListener('keydown', e => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const typing = e.target.closest('input, textarea, select, [contenteditable]');
  if (typing || detail.open) return;
  e.preventDefault();
  search.focus();
  search.select();
});

// Tandai menu Katalog di navigasi selama bagian katalog terlihat di layar.
const navHome = document.querySelector('.nav nav a[href="index.html"]');
const navCatalog = document.querySelector('.nav nav a[href="#produk"]');
if ('IntersectionObserver' in window && navHome && navCatalog) {
  new IntersectionObserver(([entry]) => {
    navCatalog.classList.toggle('active', entry.isIntersecting);
    navHome.classList.toggle('active', !entry.isIntersecting);
  }, { rootMargin: '-40% 0px -40% 0px' }).observe(document.querySelector('#produk'));
}

// Tahun di footer mengikuti tanggal perangkat agar tidak perlu diubah manual.
document.querySelector('#footer-year').textContent = new Date().getFullYear();

// Notifikasi setelah barang berhasil dipublikasikan dari form jual barang.
function readPublished() {
  try {
    const info = JSON.parse(sessionStorage.getItem('km-published'));
    sessionStorage.removeItem('km-published');
    return info && typeof info.name === 'string' ? info : null;
  } catch {
    return null;
  }
}

const published = readPublished();
if (published) KM.toast(`"${published.name}" berhasil dipublikasikan.`);

// Sorot kartu barang yang baru dipublikasikan agar mudah ditemukan di katalog.
if (published && typeof published.id === 'string') {
  const button = grid.querySelector(`[data-detail="${CSS.escape(published.id)}"]`);
  const card = button && button.closest('.product');
  if (card) {
    card.classList.add('just-published');
    card.scrollIntoView({ block: 'center' });
  }
}
