/* Pengaturan yang boleh diubah */
const CONFIG = {
  // Opsional. Buat gratis di console.cloud.google.com (aktifkan "Books API").
  // Dipakai untuk pencarian judul di menu Admin. Cover tetap muncul tanpa key.
  GOOGLE_BOOKS_API_KEY: "",
  MAKS_PINJAM: 3,          // jumlah pinjaman aktif per anggota
  DENDA_PER_HARI: 2000,    // rupiah
  SEWA_PER_HARI: 1000,     // rupiah, isi 0 jika peminjaman gratis
  PERPANJANG_HARI: 7,
  DURASI: [3, 7, 14]
};
