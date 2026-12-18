'use strict';

const form = document.querySelector('#sell-form');
const msg = document.querySelector('#form-message');
const photoInput = document.querySelector('#photo');
const preview = document.querySelector('#photo-preview');
const photoErrorText = document.querySelector('#photo-error');

const MAX_PHOTO_SIZE = 500 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

// Foto hanya boleh JPG, PNG, atau WebP dengan ukuran maksimal 500 KB.
function photoError(file) {
  if (file.size > MAX_PHOTO_SIZE || !PHOTO_TYPES.includes(file.type)) {
    return 'Foto harus JPG, PNG, atau WebP maksimal 500 KB.';
  }
  return '';
}

// Baca file foto menjadi data URL agar bisa disimpan di localStorage.
function readPhoto(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function buildProduct(data, photo) {
  return {
    id: 'u' + Date.now() + '-' + Math.random().toString(36).slice(2),
    name: data.name.trim(),
    category: data.category,
    condition: data.condition,
    price: Number(data.price),
    description: data.description.trim(),
    seller: data.seller.trim(),
    phone: data.phone.trim(),
    photo
  };
}

function clearPhoto() {
  photoInput.value = '';
  preview.hidden = true;
  preview.querySelector('img').removeAttribute('src');
  updateCardPreview();
}

function showPhotoError(text) {
  photoErrorText.textContent = text;
  photoErrorText.hidden = !text;
}

// Foto diperiksa saat dipilih: foto yang tidak sesuai langsung ditolak dengan pesan,
// foto yang valid ditampilkan sebagai pratinjau.
photoInput.addEventListener('change', async () => {
  const file = photoInput.files[0];
  preview.hidden = true;
  showPhotoError('');
  if (!file) return;
  const error = photoError(file);
  if (error) {
    clearPhoto();
    showPhotoError(error);
    return;
  }
  try {
    preview.querySelector('img').src = await readPhoto(file);
    preview.hidden = false;
    updateCardPreview();
  } catch {
    clearPhoto();
    showPhotoError('Foto gagal dibaca. Coba pilih foto lain.');
  }
});

document.querySelector('#remove-photo').addEventListener('click', () => {
  clearPhoto();
  photoInput.focus();
});

// Penghitung karakter deskripsi: merah selama belum mencapai 10 karakter.
const description = form.elements.description;
const descriptionCount = document.querySelector('#description-count');

function updateDescriptionCount() {
  const length = description.value.trim().length;
  descriptionCount.textContent = `${description.value.length}/${description.maxLength} karakter`;
  descriptionCount.classList.toggle('too-short', length > 0 && length < 10);
}

description.addEventListener('input', updateDescriptionCount);

// Tampilkan harga dalam format rupiah agar jumlah nol tidak salah ketik.
const price = form.elements.price;
const pricePreview = document.querySelector('#price-preview');

function updatePricePreview() {
  const value = Number(price.value);
  pricePreview.textContent = price.value && value > 0 ? `Tampil di katalog: ${KM.money(value)}` : '';
}

price.addEventListener('input', updatePricePreview);

// Tunjukkan nomor WhatsApp yang akan dipakai pembeli, dengan aturan yang sama seperti KM.contact.
const phone = form.elements.phone;
const phoneHint = document.querySelector('#phone-hint');

function updatePhoneHint() {
  let digits = phone.value.replace(/\D/g, '');
  if (!digits) {
    phoneHint.textContent = 'Kosongkan jika tidak ingin dihubungi lewat WhatsApp.';
    return;
  }
  if (digits.startsWith('0')) digits = '62' + digits.slice(1);
  if (!digits.startsWith('62')) {
    phoneHint.textContent = 'Nomor Indonesia biasanya diawali 08 atau 62.';
  } else if (digits.length < 8 || digits.length > 15) {
    phoneHint.textContent = 'Nomor WhatsApp terlalu pendek atau terlalu panjang.';
  } else {
    phoneHint.textContent = `Pembeli akan menghubungi wa.me/${digits}`;
  }
}

phone.addEventListener('input', updatePhoneHint);

// Pratinjau kartu produk seperti yang akan tampil di katalog, diperbarui saat form diisi.
const cardPreview = document.querySelector('#card-preview');

function updateCardPreview() {
  const value = Number(price.value);
  const photoSrc = preview.hidden ? '' : preview.querySelector('img').src;
  const p = {
    id: 'preview',
    name: form.elements.name.value.trim() || 'Nama barang',
    category: form.elements.category.value || 'Kategori',
    condition: form.elements.condition.value || 'Kondisi',
    seller: form.elements.seller.value.trim() || 'Nama penjual',
    photo: photoSrc
  };
  cardPreview.innerHTML = `
    <article class="product">
      ${KM.art(p)}
      <div class="product-body">
        <span class="category">${KM.esc(p.category)}</span>
        <h3>${KM.esc(p.name)}</h3>
        <div class="price">${value > 0 ? KM.money(value) : 'Rp —'}</div>
        <div class="seller">Penjual: ${KM.esc(p.seller)}</div>
      </div>
    </article>`;
}

form.addEventListener('input', updateCardPreview);
form.addEventListener('change', updateCardPreview);

// Simpan draf isian (tanpa foto) agar tidak hilang saat halaman tertutup atau dimuat ulang.
const DRAFT_KEY = 'km-sell-draft';
const DRAFT_FIELDS = ['name', 'category', 'condition', 'price', 'description', 'seller', 'phone'];

function saveDraft() {
  const draft = {};
  DRAFT_FIELDS.forEach(name => { draft[name] = form.elements[name].value; });
  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch { /* penyimpanan tidak tersedia, draf dilewati */ }
}

function loadDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(DRAFT_KEY));
    if (!draft || typeof draft !== 'object') return false;
    let restored = false;
    DRAFT_FIELDS.forEach(name => {
      if (typeof draft[name] === 'string' && draft[name] !== '') {
        form.elements[name].value = draft[name];
        restored = true;
      }
    });
    return restored;
  } catch {
    return false;
  }
}

function clearDraft() {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch { /* tidak ada draf yang perlu dihapus */ }
}

form.addEventListener('input', e => {
  if (DRAFT_FIELDS.includes(e.target.name)) saveDraft();
});

// Kosongkan semua isian, foto, dan draf untuk mulai dari awal.
document.querySelector('#clear-form').addEventListener('click', () => {
  form.reset();
  clearPhoto();
  showPhotoError('');
  clearDraft();
  updateDescriptionCount();
  updatePricePreview();
  updatePhoneHint();
  updateCardPreview();
  Object.keys(FIELD_MESSAGES).forEach(name => setFieldError(form.elements[name], ''));
  msg.textContent = 'Form dikosongkan.';
  form.elements.name.focus();
});

// Simpan barang baru. Mengembalikan objek produk jika berhasil, null jika ada kesalahan.
async function publish() {
  const data = Object.fromEntries(new FormData(form));
  if (String(data.description).trim().length < 10) {
    msg.textContent = 'Deskripsi minimal 10 karakter.';
    return null;
  }

  const file = photoInput.files[0];
  let photo = '';
  if (file) {
    const error = photoError(file);
    if (error) {
      msg.textContent = error;
      return null;
    }
    try {
      photo = await readPhoto(file);
    } catch {
      msg.textContent = 'Foto gagal dibaca.';
      return null;
    }
  }

  const product = buildProduct(data, photo);
  if (!product.name || !product.seller) {
    msg.textContent = 'Nama barang dan penjual wajib diisi.';
    return null;
  }
  if (!KM.write('km-products', [product, ...KM.read('km-products', [])])) {
    msg.textContent = 'Penyimpanan penuh atau tidak tersedia. Coba foto lebih kecil.';
    return null;
  }
  return product;
}

// Pesan kesalahan per kolom, ditampilkan langsung di bawah kolom yang bermasalah.
const FIELD_MESSAGES = {
  name: 'Nama barang wajib diisi.',
  category: 'Pilih kategori barang.',
  condition: 'Pilih kondisi barang.',
  price: 'Harga harus angka bulat antara 1 dan 100.000.000.',
  description: 'Deskripsi minimal 10 karakter.',
  seller: 'Nama penjual wajib diisi.',
  phone: 'Nomor WhatsApp hanya boleh berisi angka, spasi, +, -, atau tanda kurung (8–20 karakter).'
};

form.noValidate = true;

function setDescribedBy(field, id, on) {
  const ids = new Set((field.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
  if (on) ids.add(id);
  else ids.delete(id);
  if (ids.size) field.setAttribute('aria-describedby', [...ids].join(' '));
  else field.removeAttribute('aria-describedby');
}

function setFieldError(field, text) {
  const id = `error-${field.name}`;
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('span');
    el.id = id;
    el.className = 'field-error';
    field.closest('label').append(el);
  }
  el.textContent = text;
  el.hidden = !text;
  if (text) field.setAttribute('aria-invalid', 'true');
  else field.removeAttribute('aria-invalid');
  setDescribedBy(field, id, Boolean(text));
}

function fieldInvalid(field) {
  if (field.name === 'description') return field.value.trim().length < 10;
  if (field.name === 'name' || field.name === 'seller') return field.value.trim() === '' || !field.checkValidity();
  return !field.checkValidity();
}

// Periksa semua kolom, tandai yang salah, dan fokus ke kolom salah pertama.
function validateFields() {
  let first = null;
  Object.keys(FIELD_MESSAGES).forEach(name => {
    const field = form.elements[name];
    const invalid = fieldInvalid(field);
    setFieldError(field, invalid ? FIELD_MESSAGES[name] : '');
    if (invalid && !first) first = field;
  });
  if (first) first.focus();
  return !first;
}

// Pesan kesalahan hilang begitu kolom diperbaiki.
form.addEventListener('input', e => {
  if (e.target.getAttribute('aria-invalid') === 'true' && !fieldInvalid(e.target)) setFieldError(e.target, '');
});

// Tombol dinonaktifkan selama proses agar barang tidak tersimpan dua kali.
const submitButton = form.querySelector('button[type="submit"]');
const submitLabel = submitButton.textContent;
let submitting = false;

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (submitting) return;
  if (!validateFields()) {
    msg.textContent = 'Periksa kembali kolom yang ditandai merah.';
    return;
  }
  submitting = true;
  submitButton.disabled = true;
  submitButton.textContent = 'Menyimpan...';

  const product = await publish();
  if (product) {
    // Tanda untuk halaman katalog agar menampilkan notifikasi berhasil.
    try {
      sessionStorage.setItem('km-published', JSON.stringify({ id: product.id, name: product.name }));
    } catch { /* notifikasi dilewati jika penyimpanan sesi tidak tersedia */ }
    clearDraft();
    form.reset();
    msg.textContent = 'Barang berhasil disimpan. Mengarahkan ke katalog...';
    location.href = 'index.html#produk';
    return;
  }
  submitting = false;
  submitButton.disabled = false;
  submitButton.textContent = submitLabel;
});

// Daftar barang yang sudah dipublikasikan dari browser ini (tersimpan di km-products).
const myListings = document.querySelector('#my-listings');

function renderMyListings() {
  const items = KM.read('km-products', [])
    .filter(p => p && typeof p.id === 'string' && typeof p.name === 'string');
  document.querySelector('#my-listings-empty').hidden = items.length > 0;
  myListings.innerHTML = items.map(p => `
    <li>
      <div>
        <b>${KM.esc(p.name)}</b>
        <span class="muted small">${KM.esc(p.category)} · ${KM.esc(p.condition)}</span>
      </div>
      <span class="listing-actions">
        <span class="price">${KM.money(Number(p.price) || 0)}</span>
        <button class="btn secondary" type="button" data-remove="${KM.esc(p.id)}"
          aria-label="Hapus ${KM.esc(p.name)}">Hapus</button>
      </span>
    </li>`).join('');
}

// Hapus barang milik sendiri. Klik pertama meminta konfirmasi, klik kedua menghapus.
myListings.addEventListener('click', e => {
  const button = e.target.closest('[data-remove]');
  if (!button) return;
  const name = button.closest('li').querySelector('b').textContent;
  if (button.dataset.confirm !== 'yes') {
    button.dataset.confirm = 'yes';
    button.textContent = 'Yakin hapus?';
    button.setAttribute('aria-label', `Yakin hapus ${name}?`);
    return;
  }
  const id = button.dataset.remove;
  const items = KM.read('km-products', []).filter(p => !(p && p.id === id));
  if (!KM.write('km-products', items)) {
    KM.toast('Penyimpanan browser tidak tersedia.');
    return;
  }
  renderMyListings();
  KM.count();
  KM.toast(`"${name}" dihapus dari katalog.`);
});

// Konfirmasi dibatalkan jika fokus berpindah dari tombol hapus.
myListings.addEventListener('focusout', e => {
  const button = e.target.closest('[data-remove]');
  if (!button || button.dataset.confirm !== 'yes') return;
  const name = button.closest('li').querySelector('b').textContent;
  delete button.dataset.confirm;
  button.textContent = 'Hapus';
  button.setAttribute('aria-label', `Hapus ${name}`);
});

if (loadDraft()) msg.textContent = 'Draf sebelumnya dipulihkan. Foto perlu dipilih ulang.';
updateDescriptionCount();
updatePricePreview();
updatePhoneHint();
updateCardPreview();
renderMyListings();
