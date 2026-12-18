'use strict';

const form = document.querySelector('#sell-form');
const msg = document.querySelector('#form-message');
const photoInput = document.querySelector('#photo');
const preview = document.querySelector('#photo-preview');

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

// Tampilkan pratinjau foto yang dipilih sebelum barang dipublikasikan.
photoInput.addEventListener('change', async () => {
  const file = photoInput.files[0];
  preview.hidden = true;
  if (!file || photoError(file)) return;
  try {
    preview.querySelector('img').src = await readPhoto(file);
    preview.hidden = false;
  } catch { /* pratinjau dilewati jika foto gagal dibaca */ }
});

function clearPhoto() {
  photoInput.value = '';
  preview.hidden = true;
  preview.querySelector('img').removeAttribute('src');
}

document.querySelector('#remove-photo').addEventListener('click', () => {
  clearPhoto();
  photoInput.focus();
});

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const data = Object.fromEntries(new FormData(form));
  if (String(data.description).trim().length < 10) {
    msg.textContent = 'Deskripsi minimal 10 karakter.';
    return;
  }

  const file = photoInput.files[0];
  let photo = '';
  if (file) {
    const error = photoError(file);
    if (error) {
      msg.textContent = error;
      return;
    }
    try {
      photo = await readPhoto(file);
    } catch {
      msg.textContent = 'Foto gagal dibaca.';
      return;
    }
  }

  const product = buildProduct(data, photo);
  if (!product.name || !product.seller) {
    msg.textContent = 'Nama barang dan penjual wajib diisi.';
    return;
  }
  if (!KM.write('km-products', [product, ...KM.read('km-products', [])])) {
    msg.textContent = 'Penyimpanan penuh atau tidak tersedia. Coba foto lebih kecil.';
    return;
  }
  form.reset();
  msg.textContent = 'Barang berhasil disimpan. Mengarahkan ke katalog...';
  location.href = 'index.html#produk';
});
