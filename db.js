/* "Database" sederhana di localStorage */
const KEY = "lentera_db_v1";
const hari = (n = 0, dari) => { const d = dari ? new Date(dari + "T12:00:00") : new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const uid = p => p + Date.now().toString(36).slice(-5).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();

async function hashPw(s) {
  if (window.crypto && crypto.subtle) {
    const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381; for (const c of s) h = (h * 33 ^ c.charCodeAt(0)) >>> 0; return "f" + h.toString(16);
}

let DB;
const save = () => localStorage.setItem(KEY, JSON.stringify(DB));

async function initDB() {
  try { DB = JSON.parse(localStorage.getItem(KEY)); } catch (e) { DB = null; }
  if (DB) return;
  const buku = [
    ["Laskar Pelangi","Andrea Hirata","9789793062792","Fiksi",4],
    ["Bumi","Tere Liye","9786020332956","Fiksi",3],
    ["Bumi Manusia","Pramoedya Ananta Toer","9789799731234","Fiksi",2],
    ["Cantik Itu Luka","Eka Kurniawan","9786020312583","Fiksi",0],
    ["Harry Potter and the Sorcerer's Stone","J.K. Rowling","9780590353427","Fiksi",5],
    ["The Hobbit","J.R.R. Tolkien","9780547928227","Fiksi",3],
    ["Atomic Habits","James Clear","9780735211292","Pengembangan Diri",4],
    ["The 7 Habits of Highly Effective People","Stephen R. Covey","9781982137274","Pengembangan Diri",2],
    ["Sapiens","Yuval Noah Harari","9780062316097","Sejarah",3],
    ["A Brief History of Time","Stephen Hawking","9780553380163","Sains",2],
    ["Cosmos","Carl Sagan","9780345539434","Sains",1],
    ["Clean Code","Robert C. Martin","9780132350884","Teknologi",3],
    ["The Pragmatic Programmer","David Thomas","9780135957059","Teknologi",2],
    ["Introduction to Algorithms","Thomas H. Cormen","9780262033848","Teknologi",1],
    ["Thinking, Fast and Slow","Daniel Kahneman","9780374533557","Psikologi",2],
    ["Rich Dad Poor Dad","Robert T. Kiyosaki","9781612680194","Bisnis",3]
  ].map((b, i) => ({ id: "B" + (101 + i), judul: b[0], penulis: b[1], isbn: b[2], kategori: b[3], stok: b[4], cover: "", preview: "", deskripsi: "" }));
  DB = {
    buku,
    kategori: ["Fiksi","Pengembangan Diri","Sejarah","Sains","Teknologi","Psikologi","Bisnis"],
    users: [
      { id: "U1", nama: "Admin Lentera", email: "admin", pw: await hashPw("admin123"), role: "admin" },
      { id: "U2", nama: "Sari Anggraini", email: "anggota", pw: await hashPw("anggota123"), role: "anggota" },
      { id: "U3", nama: "Budi Santoso", email: "budi", pw: await hashPw("budi123"), role: "anggota" }
    ],
    // contoh pinjaman yang sudah terlambat, untuk mencoba denda
    trx: [{ id: "TRX-CONTOH", userId: "U3", bukuId: "B101", format: "fisik", tglPinjam: hari(-12), durasi: 7, jatuhTempo: hari(-5), status: "Dipinjam", denda: 0, dendaLunas: false, perpanjang: 0, ajuan: "" }],
    notif: [], reservasi: []
  };
  save();
}

/* ---- aturan bisnis sesuai flowchart ---- */
const getBuku = id => DB.buku.find(b => b.id === id) || { id, judul: "(buku dihapus)", penulis: "-", isbn: "", stok: 0 };
const getUser = id => DB.users.find(u => u.id === id) || { nama: "(dihapus)", email: "-" };
const trxAktif = uidX => DB.trx.filter(t => t.userId === uidX && ["Menunggu", "Dipinjam"].includes(t.status));
const hariTelat = t => {
  const akhir = t.tglKembali || hari();
  return t.jatuhTempo && ["Dipinjam", "Dikembalikan"].includes(t.status) ? Math.max(0, Math.round((new Date(akhir) - new Date(t.jatuhTempo)) / 864e5)) : 0;
};
const dendaTrx = t => t.status === "Dikembalikan" ? t.denda : hariTelat(t) * CONFIG.DENDA_PER_HARI;
const dendaBelumLunas = uidX => DB.trx.filter(t => t.userId === uidX && !t.dendaLunas).reduce((s, t) => s + dendaTrx(t), 0);

function notify(userId, pesan, email = false) {
  DB.notif.unshift({ id: uid("N"), userId, pesan, email, tgl: new Date().toISOString(), dibaca: false });
}

function syaratPinjam(userId, bukuId) {
  if (dendaBelumLunas(userId) > 0) return "Masih ada denda yang belum lunas. Lunasi dulu di meja petugas.";
  if (trxAktif(userId).length >= CONFIG.MAKS_PINJAM) return `Batas ${CONFIG.MAKS_PINJAM} pinjaman aktif sudah tercapai.`;
  if (trxAktif(userId).some(t => t.bukuId === bukuId)) return "Buku ini sedang Anda pinjam atau ajukan.";
  return "";
}

function ajukanPinjam(userId, bukuId, tglPinjam, durasi, format) {
  if (getBuku(bukuId).stok < 1) return { error: "Buku tidak tersedia." };
  if (!tglPinjam || tglPinjam < hari()) return { error: "Tanggal pinjam tidak boleh sebelum hari ini." };
  const tolak = syaratPinjam(userId, bukuId);
  if (tolak) { notify(userId, `Permintaan "${getBuku(bukuId).judul}" ditolak: ${tolak}`); save(); return { error: tolak }; }
  const t = { id: uid("TRX-"), userId, bukuId, format, tglPinjam, durasi, jatuhTempo: "", status: "Menunggu", denda: 0, dendaLunas: false, perpanjang: 0, ajuan: "" };
  DB.trx.unshift(t);
  notify(userId, `Pengajuan "${getBuku(bukuId).judul}" menunggu persetujuan admin.`);
  DB.users.filter(u => u.role === "admin").forEach(a => notify(a.id, `${getUser(userId).nama} mengajukan "${getBuku(bukuId).judul}".`));
  save(); return { trx: t };
}

function putuskan(id, setuju) {
  const t = DB.trx.find(x => x.id === id); if (!t || t.status !== "Menunggu") return "Transaksi sudah diproses.";
  const b = getBuku(t.bukuId);
  if (setuju) {
    if (b.stok < 1) return "Stok habis. Tolak permintaan atau tambah stok dulu.";
    // jatuh tempo dihitung dari tanggal pinjam (atau hari ini bila disetujui belakangan)
    if (t.tglPinjam < hari()) t.tglPinjam = hari();
    t.status = "Dipinjam"; t.jatuhTempo = hari(t.durasi, t.tglPinjam); b.stok--;
    notify(t.userId, `"${b.judul}" disetujui. Jatuh tempo ${tgl(t.jatuhTempo)}.`, true);
  } else {
    t.status = "Ditolak"; notify(t.userId, `Pengajuan "${b.judul}" ditolak admin.`, true);
  }
  save(); return "";
}

function kembalikan(id) {
  const t = DB.trx.find(x => x.id === id); if (!t || t.status !== "Dipinjam") return;
  t.tglKembali = hari(); t.denda = hariTelat(t) * CONFIG.DENDA_PER_HARI; t.status = "Dikembalikan"; t.ajuan = "";
  const b = DB.buku.find(x => x.id === t.bukuId);
  if (b) {
    b.stok++;
    DB.reservasi.filter(r => r.bukuId === b.id).forEach(r => notify(r.userId, `"${b.judul}" yang Anda reservasi sudah tersedia.`, true));
    DB.reservasi = DB.reservasi.filter(r => r.bukuId !== b.id);
  }
  notify(t.userId, `Pengembalian "${getBuku(t.bukuId).judul}" dicatat.` + (t.denda ? ` Denda ${rp(t.denda)}.` : ""), true);
  save();
}

function perpanjang(id) {
  const t = DB.trx.find(x => x.id === id);
  if (!t || t.status !== "Dipinjam") return "Transaksi tidak aktif.";
  if (hariTelat(t) > 0) return "Sudah terlambat, tidak bisa diperpanjang. Kembalikan bukunya.";
  if (t.perpanjang >= 1) return "Perpanjangan hanya boleh satu kali.";
  t.jatuhTempo = hari(CONFIG.PERPANJANG_HARI, t.jatuhTempo); t.durasi += CONFIG.PERPANJANG_HARI; t.perpanjang++;
  notify(t.userId, `Diperpanjang sampai ${tgl(t.jatuhTempo)}.`, true); save(); return "";
}
