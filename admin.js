const Admin = {
  tab: "ringkasan",
  render() {
    const tunggu = DB.trx.filter(t => t.status === "Menunggu").length;
    const menu = [["ringkasan","Ringkasan"],["buku","Buku"],["kategori","Kategori"],["anggota","Anggota"],["transaksi","Transaksi"],["laporan","Laporan"]];
    $("#app").innerHTML = `<div class="admin"><aside>${logo()}<nav>${menu.map(m => `<button data-act="adm" data-id="${m[0]}" class="${this.tab === m[0] ? "on" : ""}">${m[1]}${m[0] === "transaksi" && tunggu ? `<em>${tunggu}</em>` : ""}</button>`).join("")}</nav><button class="btn kecil" data-act="keluar">Keluar</button></aside>
      <main><header><h1>${menu.find(m => m[0] === this.tab)[1]}</h1><span>${esc(USER.nama)}</span></header><div class="isi">${this[this.tab]()}</div></main></div>`;
    Books.hidrasi();
  },
  tabel: (kepala, baris) => `<div class="tabel"><table><thead><tr>${kepala.map(k => `<th>${k}</th>`).join("")}</tr></thead><tbody>${baris || `<tr><td colspan="${kepala.length}">Belum ada data.</td></tr>`}</tbody></table></div>`,
  ringkasan() {
    const n = s => DB.trx.filter(t => t.status === s).length;
    const stat = [["Judul buku", DB.buku.length], ["Anggota", DB.users.filter(u => u.role === "anggota").length], ["Menunggu persetujuan", n("Menunggu")], ["Sedang dipinjam", n("Dipinjam")], ["Terlambat", DB.trx.filter(t => t.status === "Dipinjam" && hariTelat(t)).length]];
    return `<div class="stats">${stat.map((s, i) => `<div style="--d:${i * 80}ms"><strong>${s[1]}</strong><span>${s[0]}</span></div>`).join("")}</div><h2>Perlu diproses</h2>${this.tabelTrx(DB.trx.filter(t => t.status === "Menunggu" || t.ajuan || (t.status === "Dipinjam" && hariTelat(t))))}`;
  },
  buku() {
    return `<button class="btn" data-act="form-buku">${ikon("plus")} Tambah buku</button>` + this.tabel(["Cover","Judul","Kategori","Stok","Aksi"], DB.buku.map(b => `<tr><td><div class="thumb">${Books.html(b)}</div></td><td><b>${esc(b.judul)}</b><br><small>${esc(b.penulis)}</small></td><td>${esc(b.kategori)}</td><td>${b.stok}</td><td><button class="btn kecil garis" data-act="form-buku" data-id="${b.id}">Ubah</button> <button class="btn kecil bahaya" data-act="hapus-buku" data-id="${b.id}">Hapus</button></td></tr>`).join(""));
  },
  kategori() {
    return `<button class="btn" data-act="form-kat">${ikon("plus")} Tambah kategori</button>` + this.tabel(["Kategori","Jumlah buku","Aksi"], DB.kategori.map((k, i) => `<tr><td>${esc(k)}</td><td>${DB.buku.filter(b => b.kategori === k).length}</td><td><button class="btn kecil garis" data-act="form-kat" data-id="${i}">Ubah</button> <button class="btn kecil bahaya" data-act="hapus-kat" data-id="${i}">Hapus</button></td></tr>`).join(""));
  },
  anggota() {
    return `<button class="btn" data-act="form-user">${ikon("plus")} Tambah anggota</button>` + this.tabel(["Nama","Username / email","Pinjaman aktif","Denda","Aksi"], DB.users.filter(u => u.role === "anggota").map(u => `<tr><td>${esc(u.nama)}</td><td>${esc(u.email)}</td><td>${trxAktif(u.id).length}</td><td>${rp(dendaBelumLunas(u.id))}</td><td><button class="btn kecil garis" data-act="form-user" data-id="${u.id}">Ubah</button> <button class="btn kecil bahaya" data-act="hapus-user" data-id="${u.id}">Hapus</button></td></tr>`).join(""));
  },
  tabelTrx(list) {
    return this.tabel(["No.","Anggota","Buku","Jatuh tempo","Status","Aksi"], list.map(t => `<tr><td><small>${esc(t.id)}</small></td><td>${esc(getUser(t.userId).nama)}</td><td>${esc(getBuku(t.bukuId).judul)}<br><small>${t.format === "ebook" ? "E-book" : "Fisik"}, ${t.durasi} hari</small></td><td>${tgl(t.jatuhTempo)}</td>
      <td><span class="status s-${t.status}">${t.status}</span>${t.ajuan ? "<br><small>minta dikembalikan</small>" : ""}${dendaTrx(t) ? `<br><small>Denda ${rp(dendaTrx(t))}${t.dendaLunas ? " (lunas)" : ""}</small>` : ""}</td>
      <td>${t.status === "Menunggu" ? `<button class="btn kecil" data-act="setuju" data-id="${t.id}">Setujui</button> <button class="btn kecil bahaya" data-act="tolak" data-id="${t.id}">Tolak</button>` : ""}
      ${t.status === "Dipinjam" ? `<button class="btn kecil" data-act="terima" data-id="${t.id}">Terima pengembalian</button>` : ""}
      ${t.status === "Dikembalikan" && t.denda && !t.dendaLunas ? `<button class="btn kecil" data-act="lunas" data-id="${t.id}">Tandai denda lunas</button>` : ""}
      ${t.status !== "Ditolak" ? `<button class="btn kecil garis" data-act="struk" data-id="${t.id}">Struk</button>` : ""}</td></tr>`).join(""));
  },
  transaksi() { return this.tabelTrx(DB.trx); },
  data(dari, sampai) { return DB.trx.filter(t => (!dari || t.tglPinjam >= dari) && (!sampai || t.tglPinjam <= sampai)); },
  laporan() {
    return `<form class="rentang" id="f-lap"><label>Dari<input type="date" name="dari" value="${hari(-30)}"></label><label>Sampai<input type="date" name="sampai" value="${hari(30)}"></label>
      <button type="button" class="btn" data-act="buat-lap">Buat laporan</button></form><div id="lap"></div>`;
  }
};
const rentang = () => { const d = new FormData($("#f-lap")); return [d.get("dari"), d.get("sampai")]; };
AKSI["buat-lap"] = () => {
  const [a, b] = rentang(), l = Admin.data(a, b), sah = l.filter(t => ["Dipinjam","Dikembalikan"].includes(t.status));
  $("#lap").innerHTML = `<div class="cetak"><h2>Laporan peminjaman ${tgl(a)} sampai ${tgl(b)}</h2><p>${l.length} transaksi. Pendapatan sewa ${rp(sah.reduce((s, t) => s + t.durasi * CONFIG.SEWA_PER_HARI, 0))}. Total denda ${rp(l.reduce((s, t) => s + dendaTrx(t), 0))}.</p>
  ${Admin.tabel(["No.","Tgl pinjam","Anggota","Buku","Status","Denda"], l.map(t => `<tr><td>${esc(t.id)}</td><td>${tgl(t.tglPinjam)}</td><td>${esc(getUser(t.userId).nama)}</td><td>${esc(getBuku(t.bukuId).judul)}</td><td>${t.status}</td><td>${rp(dendaTrx(t))}</td></tr>`).join(""))}</div>
  <button class="btn" data-act="cetak">Cetak / simpan PDF</button> <button class="btn garis" data-act="csv">Unduh CSV</button>`;
};
AKSI.csv = () => {
  const q = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const r = [["No","Tanggal","Anggota","Buku","Status","Denda"], ...Admin.data(...rentang()).map(t => [t.id, t.tglPinjam, getUser(t.userId).nama, getBuku(t.bukuId).judul, t.status, dendaTrx(t)])];
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + r.map(x => x.map(q).join(",")).join("\n")], { type: "text/csv" })); a.download = "laporan-lentera.csv"; a.click();
};
AKSI.adm = id => { Admin.tab = id; Admin.render(); scrollTo(0, 0); };
const ulang = (m, j = "ok") => { save(); tutup(); Admin.render(); if (m) toast(m, j); };
AKSI.setuju = id => { const e = putuskan(id, true); ulang(e || "Disetujui. Email notifikasi disimulasikan.", e ? "galat-t" : "ok"); };
AKSI.tolak = id => { putuskan(id, false); ulang("Pengajuan ditolak."); };
AKSI.terima = id => { kembalikan(id); ulang("Pengembalian diverifikasi, stok bertambah."); struk(id); };
AKSI.lunas = id => { const t = DB.trx.find(x => x.id === id); t.dendaLunas = true; notify(t.userId, `Denda ${rp(t.denda)} sudah lunas.`); ulang("Denda ditandai lunas."); };

const tanya = (pesan, act, id) => modal(`<h2>Konfirmasi</h2><p>${esc(pesan)}</p><button class="btn penuh bahaya" data-act="${act}" data-id="${esc(id)}">Hapus</button>`);
AKSI["hapus-buku"] = id => DB.trx.some(t => t.bukuId === id && ["Menunggu","Dipinjam"].includes(t.status)) ? toast("Buku masih punya transaksi aktif.", "galat-t") : tanya(`Hapus "${getBuku(id).judul}"?`, "ya-buku", id);
AKSI["ya-buku"] = id => { DB.buku = DB.buku.filter(b => b.id !== id); ulang("Buku dihapus."); };
AKSI["hapus-user"] = id => trxAktif(id).length || dendaBelumLunas(id) ? toast("Anggota masih punya pinjaman atau denda.", "galat-t") : tanya(`Hapus ${getUser(id).nama}?`, "ya-user", id);
AKSI["ya-user"] = id => { DB.users = DB.users.filter(u => u.id !== id); ulang("Anggota dihapus."); };
AKSI["hapus-kat"] = i => DB.buku.some(b => b.kategori === DB.kategori[i]) ? toast("Kategori masih dipakai buku.", "galat-t") : tanya(`Hapus kategori ${DB.kategori[i]}?`, "ya-kat", i);
AKSI["ya-kat"] = i => { DB.kategori.splice(+i, 1); ulang("Kategori dihapus."); };

AKSI["form-kat"] = i => {
  const lama = i != null ? DB.kategori[i] : "";
  modal(`<h2>${lama ? "Ubah" : "Tambah"} kategori</h2><form id="f"><label>Nama kategori<input name="n" required value="${esc(lama)}"></label><p class="galat"></p><button class="btn penuh">Simpan</button></form>`);
  $("#f").onsubmit = e => { e.preventDefault(); const n = new FormData(e.target).get("n").trim();
    if (!n || (n !== lama && DB.kategori.includes(n))) return $(".galat").textContent = "Nama kosong atau sudah ada.";
    if (lama) { DB.kategori[i] = n; DB.buku.forEach(b => { if (b.kategori === lama) b.kategori = n; }); } else DB.kategori.push(n);
    ulang("Kategori disimpan."); };
};
AKSI["form-user"] = id => {
  const u = DB.users.find(x => x.id === id);
  modal(`<h2>${u ? "Ubah" : "Tambah"} anggota</h2><form id="f"><label>Nama<input name="nama" required value="${esc(u?.nama)}"></label><label>Username / email<input name="email" required value="${esc(u?.email)}"></label>
    <label>Password ${u ? "(kosongkan jika tidak diubah)" : ""}<input name="pw" type="password" minlength="6" ${u ? "" : "required"}></label><p class="galat"></p><button class="btn penuh">Simpan</button></form>`);
  $("#f").onsubmit = async e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)), email = d.email.trim().toLowerCase();
    if (DB.users.some(x => x.email === email && x.id !== id)) return $(".galat").textContent = "Username sudah dipakai.";
    const x = u || { id: uid("U"), role: "anggota" }; x.nama = d.nama.trim(); x.email = email; if (d.pw) x.pw = await hashPw(d.pw); if (!u) DB.users.push(x); ulang("Anggota disimpan."); };
};
AKSI["form-buku"] = id => {
  const b = DB.buku.find(x => x.id === id); let dari = {}, hasil = [];
  modal(`<h2>${b ? "Ubah" : "Tambah"} buku</h2>
    <div class="gcari"><input id="gq" placeholder="Cari di Google Books (judul / ISBN)"><button type="button" class="btn kecil" id="gb">Cari</button></div><div id="gh"></div>
    <form id="f"><label>Judul<input name="judul" required value="${esc(b?.judul)}"></label><label>Penulis<input name="penulis" required value="${esc(b?.penulis)}"></label>
    <div class="dua-kol"><label>ISBN<input name="isbn" value="${esc(b?.isbn)}"></label><label>Stok<input name="stok" type="number" min="0" required value="${b ? b.stok : 1}"></label></div>
    <label>Kategori<select name="kategori">${DB.kategori.map(k => `<option ${b?.kategori === k ? "selected" : ""}>${esc(k)}</option>`).join("")}</select></label><button class="btn penuh">Simpan buku</button></form>`);
  const f = $("#f");
  $("#gb").onclick = async () => {
    const q = $("#gq").value.trim(); if (!q) return; $("#gh").textContent = "Mencari…";
    try {
      hasil = await Books.cari(q);
      $("#gh").innerHTML = hasil.length ? hasil.map((h, i) => `<button type="button" class="ghasil" data-i="${i}">${h.cover ? `<img src="${esc(h.cover)}" alt="">` : ""}<span><b>${esc(h.judul)}</b><br>${esc(h.penulis)}</span></button>`).join("") : "Tidak ditemukan.";
      $$(".ghasil").forEach(x => x.onclick = () => { dari = hasil[x.dataset.i]; ["judul","penulis","isbn"].forEach(k => f.elements[k].value = dari[k]); $("#gh").textContent = "Data diisi dari Google Books."; });
    } catch (e) { $("#gh").textContent = e.message + " Anda tetap bisa isi ISBN manual; covernya diambil otomatis."; }
  };
  f.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f));
    d.stok = Math.max(0, parseInt(d.stok) || 0); d.isbn = d.isbn.replace(/[^0-9Xx]/g, "");
    const x = b || { id: uid("B"), cover: "", preview: "", deskripsi: "" };
    if (b && d.isbn !== b.isbn) x.cover = x.preview = x.deskripsi = "";
    Object.assign(x, d); if (dari.isbn === d.isbn && dari.cover) Object.assign(x, { cover: dari.cover, preview: dari.preview, deskripsi: dari.deskripsi });
    if (!b) DB.buku.unshift(x); ulang("Buku disimpan."); };
};
