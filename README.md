# lp-codekita

Landing page katalog Codekita (percetakan Semarang & Solo) — proyek terpisah dari demo toko `gajahprint`.
React + TypeScript + Vite. **Demo, data dummy.**

## Fitur
- Landing gaya Nexora: hero gradasi olive → lime, kartu glass, fitur tab, statistik jujur, cara order, nilai, testimoni dummy, CTA, footer. Semua section center (max-width 1180px).
- Katalog semua 59 produk: pilih kota Semarang/Solo, cari, filter kategori, hanya tersedia, urut harga.
- Harga & ketersediaan per kota; tombol **Order via WhatsApp** membuka `wa.me` dengan pesan produk + kota + harga terisi.
- Admin di `#/admin`: tambah/edit/hapus produk (konfirmasi), toggle ketersediaan Semarang/Solo, edit harga per kota langsung di tabel, ganti nama brand & nomor WhatsApp, reset data dummy.
- Data tersimpan lokal di browser (localStorage). Untuk produksi multi-admin/cabang perlu backend + database + login admin.

## Jalan lokal
```bash
npm install
npm run dev
```

## Deploy GitHub Pages
1. Buat repo publik `lp-codekita` (tanpa README).
2. Extract zip ke `Documents\Zee\lp-codekita` (hapus folder lama, jangan ditimpa).
3. `git init` → `git add .` → `git commit -m "lp-codekita landing katalog"` → `git branch -M main`
   → `git remote add origin https://github.com/rezipn/lp-codekita.git` → `git push -u origin main`
4. Repo → Settings → Pages → Source: **GitHub Actions** (workflow sudah termasuk).
5. Live di https://rezipn.github.io/lp-codekita/ — admin di https://rezipn.github.io/lp-codekita/#/admin
