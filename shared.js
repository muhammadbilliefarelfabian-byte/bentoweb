'use strict';
const KM = (() => {
  const seeds = [
    {id:'p1',name:'Buku Algoritma & Pemrograman',category:'Buku',price:35000,condition:'Bekas baik',seller:'Raka (contoh)',description:'Buku referensi pemrograman dasar. Halaman lengkap, terdapat sedikit catatan.'},
    {id:'p2',name:'Kalkulator Scientific',category:'Elektronik',price:65000,condition:'Bekas baik',seller:'Nadia (contoh)',description:'Kalkulator untuk kebutuhan perkuliahan. Semua tombol berfungsi.'},
    {id:'p3',name:'Tas Ransel Kuliah',category:'Tas',price:85000,condition:'Seperti baru',seller:'Dina (contoh)',description:'Tas ransel dengan kompartemen laptop, bersih dan nyaman.'},
    {id:'p4',name:'Paket Alat Tulis',category:'Alat tulis',price:18000,condition:'Baru',seller:'Arif (contoh)',description:'Paket pulpen, pensil dan buku catatan untuk kegiatan kuliah.'},
    {id:'p5',name:'Jas Laboratorium Putih',category:'Praktikum',price:45000,condition:'Bekas baik',seller:'Sinta (contoh)',description:'Jas laboratorium ukuran M, telah dicuci dan layak pakai.'},
    {id:'p6',name:'Mouse Wireless',category:'Elektronik',price:40000,condition:'Bekas baik',seller:'Bima (contoh)',description:'Mouse nirkabel untuk mengerjakan tugas. Receiver tersedia.'},
    {id:'p7',name:'Buku Matematika Dasar',category:'Buku',price:28000,condition:'Bekas baik',seller:'Alya (contoh)',description:'Buku matematika untuk mahasiswa semester awal, halaman lengkap.'},
    {id:'p8',name:'Botol Minum 750 ml',category:'Lainnya',price:22000,condition:'Seperti baru',seller:'Fikri (contoh)',description:'Botol minum praktis untuk aktivitas di kampus.'}
  ];
  const read=(key,fallback)=>{try{const v=JSON.parse(localStorage.getItem(key));return Array.isArray(v)?v:fallback;}catch{return fallback;}};
  const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}};
  const products=()=>[...read('km-products',[]),...seeds];
  const cart=()=>read('km-cart',[]).filter(id=>products().some(p=>p.id===id));
  const money=n=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  function art(p,condition=true){
    const uploaded=typeof p.photo==='string'&&/^data:image\/(png|jpeg|webp);base64,/.test(p.photo);
    const reference=Object.hasOwn(KM_PRODUCT_PHOTOS,p.id)?KM_PRODUCT_PHOTOS[p.id]:'';
    const src=uploaded?p.photo:reference;
    const backup=!uploaded&&p.id==='p5'?' data-backup="https://upload.wikimedia.org/wikipedia/commons/c/c0/Laboratory_Coat.jpg"':'';
    const img=src?`<img src="${esc(src)}" alt="${esc(p.name)}" loading="lazy" decoding="async" referrerpolicy="no-referrer"${backup}><span class="photo-placeholder" hidden>Foto tidak tersedia</span>`:'<span class="photo-placeholder">Belum ada foto</span>';
    return `<div class="product-art">${img}${condition?`<span class="condition">${esc(p.condition)}</span>`:''}${reference&&condition?'<span class="reference-photo">Foto referensi</span>':''}</div>`;
  }
  // Saat gambar eksternal gagal dimuat, tampilkan keterangan, bukan emoji.
  document.addEventListener('error',e=>{
    const img=e.target;
    if(img.tagName==='IMG'&&img.closest('.product-art')){
      if(img.dataset.backup){
        const next=img.dataset.backup;
        delete img.dataset.backup;
        img.src=next;
        return;
      }
      img.hidden=true;
      const fallback=img.parentElement.querySelector('.photo-placeholder');
      if(fallback)fallback.hidden=false;
    }
  },true);
  function count(){document.querySelectorAll('[data-count]').forEach(el=>el.textContent=cart().length);}
  let timer;function toast(message){const el=document.querySelector('#toast');if(!el)return;el.textContent=message;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2400);}
  function add(id){const ids=cart();if(ids.includes(id)){toast('Barang sudah ada di keranjang.');return;}if(!write('km-cart',[...ids,id])){toast('Penyimpanan browser tidak tersedia.');return;}count();toast('Barang ditambahkan ke keranjang.');}
  function contact(p){let n=String(p.phone||'').replace(/\D/g,'');if(n.startsWith('0'))n='62'+n.slice(1);if(n.length<8||n.length>15)return '<span class="muted small">Kontak tidak tersedia (barang contoh atau belum diisi).</span>';return `<a class="contact" href="https://wa.me/${n}?text=${encodeURIComponent('Halo, apakah '+p.name+' masih tersedia?')}" target="_blank" rel="noopener noreferrer">Hubungi penjual ↗</a>`;}
  document.addEventListener('DOMContentLoaded',count);
  return {products,cart,write,read,money,esc,art,count,toast,add,contact};
})();
