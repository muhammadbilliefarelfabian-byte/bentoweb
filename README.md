# Kampus Mart

Marketplace mahasiswa untuk jual beli barang bekas layak pakai dan perlengkapan kuliah dengan harga terjangkau.

## Menjalankan aplikasi

1. Buka folder `Kampus-Mart` di VS Code.
2. Jalankan `index.html` menggunakan ekstensi Live Server, atau jalankan server lokal:
   ```powershell
   python -m http.server 8000
   ```
3. Buka `http://localhost:8000`.

Prototipe ini menggunakan HTML, CSS, dan JavaScript tanpa npm, backend, atau database.

## Fitur yang tersedia

- Katalog produk, pencarian, filter kategori, pengurutan harga, dan detail produk.
  - Pencarian berjalan setelah pengguna berhenti mengetik, dan jumlah hasil menampilkan kata kuncinya.
  - Pencarian mencocokkan nama barang, deskripsi, kategori, dan nama penjual. Kata kunci yang cocok disorot, dan tombol `/` langsung memindahkan fokus ke kolom pencarian.
  - Urutan tersedia untuk terbaru, harga terendah, harga tertinggi, nama A–Z, dan nama Z–A.
  - Filter kondisi barang (Baru, Seperti baru, Bekas baik) dan batas harga (sampai Rp25.000, Rp50.000, atau Rp100.000).
  - Produk tampil 8 per halaman dengan tombol "Muat lebih banyak".
  - Barang unggahan pengguna diberi label "Baru diunggah". Foto atau nama produk bisa diklik untuk membuka detail, yang juga menampilkan kategori dan kondisi.
  - Data produk yang rusak di `localStorage` diabaikan agar katalog tetap tampil.
  - Setiap chip kategori menampilkan jumlah produknya. Tombol "Reset filter" hanya aktif saat ada filter yang dipakai dan mengembalikan semua filter (termasuk kondisi dan harga) ke awal.
  - Filter terakhir tersimpan selama sesi browser (`sessionStorage`).
  - Dialog detail bisa ditutup dengan klik di luar kotak, dan tombolnya menandai barang yang sudah ada di keranjang.
  - Tombol "Kembali ke atas" muncul setelah halaman digulir dan naik saat footer terlihat agar tidak menutupi teksnya.
  - Setelah barang dipublikasikan, katalog menampilkan notifikasi berhasil dan menyorot kartu barang baru.
- Form penjualan barang dengan validasi dan foto opsional.
  - Pesan kesalahan tampil di bawah setiap kolom yang salah, dan kolom wajib ditandai bintang.
  - Foto diperiksa saat dipilih (JPG, PNG, atau WebP maksimal 500 KB), ditampilkan sebagai pratinjau, dan bisa dihapus.
  - Penghitung karakter deskripsi, pratinjau harga dalam rupiah, dan petunjuk nomor WhatsApp yang akan dipakai pembeli.
  - Pratinjau kartu produk diperbarui saat form diisi.
  - Draf isian (tanpa foto) tersimpan otomatis di `localStorage` dan bisa dikosongkan dengan tombol "Kosongkan form".
  - Tombol publikasi dinonaktifkan selama proses simpan agar barang tidak tersimpan dua kali.
  - Bagian "Barang yang kamu jual" menampilkan barang yang dipublikasikan dari browser ini, lengkap dengan tombol hapus berkonfirmasi.
- Keranjang, penghapusan barang, estimasi total, dan tautan kontak penjual jika nomor tersedia.
- Penyimpanan produk/keranjang di `localStorage` browser.

Data contoh bersifat fiktif. Data yang disimpan di `localStorage` hanya tersedia pada browser dan origin yang sama; bukan database bersama. Tidak ada autentikasi, checkout server, atau pembayaran online. Jangan gunakan prototipe ini untuk transaksi publik/nyata.

## Struktur folder

```text
Kampus-Mart/
├── index.html
├── sell.html
├── cart.html
├── style.css
├── catalog.js
├── sell.js
├── cart.js
├── shared.js
├── project-photo.js
├── favicon.svg
├── README.md
├── .gitignore
└── dokumentasi/
    ├── billie/
    └── kadek/
```

File sumber aplikasi sengaja dipertahankan di root agar semua referensi CSS dan JavaScript pada HTML tetap berjalan. Folder duplikat dan metadata Git yang tertanam di dalam subfolder tidak disertakan.

## Kolaborasi GitHub

- Gunakan satu repository GitHub bersama.
- Setiap anggota clone repository ke komputernya sendiri.
- Setiap anggota membuat branch sendiri dan commit menggunakan akun GitHub masing-masing.
- Jangan mengirim folder `.git` melalui ZIP atau menyalin repository ke dalam repository lain.
- Sebelum mulai bekerja, sinkronkan branch dengan `main`.
- Hindari mengedit file yang sama secara bersamaan. `style.css` dan `shared.js` merupakan file bersama; koordinasikan perubahan sebelum mengeditnya.

Dokumentasi tiap anggota ada di folder `dokumentasi/`. Sesuaikan pembagian kerja dengan pekerjaan yang benar-benar dilakukan anggota. Jangan membuat commit atau mengklaim kontribusi atas pekerjaan yang tidak dilakukan sendiri.

## Batasan dan aset foto

Foto produk dapat memerlukan koneksi internet karena sumber foto eksternal. Periksa lisensi dan atribusi sebelum memublikasikan repository. Jangan menambahkan foto atau data pribadi tanpa izin.
