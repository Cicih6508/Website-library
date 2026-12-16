# Website E-Library "Lentera"

## Menjalankan
Ekstrak zip, lalu klik dua kali `index.html` (Chrome/Edge/Firefox). Butuh internet untuk cover buku dan font.
Tidak perlu install apa pun.

## Akun percobaan
| Peran | Username | Password |
|---|---|---|
| Admin | admin | admin123 |
| Peminjam | anggota | anggota123 |
| Peminjam dengan keterlambatan | budi | budi123 |

## Alur uji (sesuai flowchart)
1. Daftar akun baru, lalu masuk. Muncul animasi welcome.
2. Cari buku, buka detail, ajukan peminjaman. Struk muncul (status Menunggu).
3. Keluar, masuk sebagai admin, buka Transaksi, klik Setujui atau Tolak.
4. Masuk lagi sebagai peminjam: baca e-book, perpanjang, atau kembalikan.
5. Admin klik "Terima pengembalian". Denda dihitung otomatis; tandai lunas setelah dibayar.
6. Admin membuat laporan (cetak/PDF atau CSV).

Buku "Cantik Itu Luka" sengaja berstok 0 untuk mencoba reservasi.

## Google Books
Cover dan pratinjau diambil dari books.google.com tanpa API key. Jika Google tidak punya cover,
dipakai Open Library, lalu cover teks. Pencarian judul di menu Admin memakai Books API;
isi `GOOGLE_BOOKS_API_KEY` di `js/config.js` agar tidak kena batas kuota.

## Batasan (versi demo)
- Data disimpan di localStorage browser, bukan database server. Beda perangkat = beda data.
- Login hanya simulasi; jangan pakai password asli. Untuk produksi perlu backend.
- Notifikasi email hanya disimulasikan di menu notifikasi.
- Biaya sewa Rp1.000/hari adalah tambahan di luar flowchart; ubah atau nolkan di `js/config.js`.

## Reset data
Hapus data situs di browser, atau jalankan `localStorage.clear()` di console lalu muat ulang.
