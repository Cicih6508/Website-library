const Member = {
  q: "", kat: "Semua",
  render() {
    const aktif = trxAktif(USER.id), belum = DB.notif.filter(n => n.userId === USER.id && !n.dibaca).length;
    const sorot = DB.buku.find(b => b.isbn === "9780735211292") || DB.buku[0] || { id: "", judul: "-", penulis: "", stok: 0 };
    const dekat = aktif.filter(t => t.status === "Dipinjam").sort((a, b) => a.jatuhTempo.localeCompare(b.jatuhTempo))[0];
    const tersedia = DB.buku.filter(b => b.stok > 0).length, persen = DB.buku.length ? Math.round(tersedia / DB.buku.length * 100) : 0;
    const fitur = [
      ["cari", "Cari katalog", "Temukan buku lewat judul, penulis, atau kategori.", "ke", "katalog", "Cari buku"],
      ["layar", "Baca e-book online", "Buka pratinjau Google Books untuk e-book yang dipinjam.", "ke", "pinjaman", "Buka rak saya"],
      ["ulang", "Perpanjang pinjaman", `Tambah ${CONFIG.PERPANJANG_HARI} hari, satu kali, selama belum terlambat.`, "ke", "pinjaman", "Perpanjang"],
      ["struk", "Struk peminjaman", "Cetak atau simpan bukti setiap transaksi.", "struk-terakhir", "", "Lihat struk"],
      ["lonceng", "Notifikasi", "Kabar persetujuan, penolakan, dan pengembalian.", "notif", "", "Buka notifikasi"],
      ["tanda", "Reservasi buku", "Stok habis? Kami kabari saat tersedia lagi.", "habis", "", "Lihat stok habis"],
      ["uang", "Denda transparan", `${rp(CONFIG.DENDA_PER_HARI)} per hari terlambat, dihitung otomatis.`, "ke", "pinjaman", "Cek denda"],
      ["jam", "Riwayat lengkap", "Semua pinjaman Anda tersimpan rapi.", "ke", "pinjaman", "Lihat riwayat"]
    ];
    $("#app").innerHTML = `
    <div class="progres"></div>
    <header class="nav">${logo()}
      <nav id="menu">${[["beranda","Beranda"],["fitur","Fitur"],["katalog","Katalog"],["pinjaman","Pinjaman saya"],["cara","Cara pinjam"],["faq","FAQ"]].map(m => `<a href="#${m[0]}" data-act="ke" data-id="${m[0]}">${m[1]}</a>`).join("")}</nav>
      <div class="nav-aksi"><button class="bulat" data-act="notif" aria-label="Notifikasi">${ikon("lonceng")}${belum ? `<em>${belum}</em>` : ""}</button>
      <button class="btn kecil" data-act="keluar">Keluar</button><button class="bulat burger" data-act="menu" aria-label="Menu">☰</button></div></header>

    <section class="hero" id="beranda"><div class="stripes" data-par="0.18"></div>
      <span class="chip">Halo, ${esc(USER.nama.split(" ")[0])}. Mau baca apa hari ini?</span>
      <h1><svg class="orbit" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52"/></svg>Pinjam buku tanpa antre,<br>baca kapan saja</h1>
      <p>Cari ${DB.buku.length} judul pilihan, ajukan pinjaman dari rumah, lalu baca online atau ambil di perpustakaan.</p>
      <button class="cta" data-act="ke" data-id="katalog">Cari buku sekarang <i>${ikon("panah")}</i></button>

      <div class="panggung">
        <article class="kartu k-kiri" data-par="-0.07"><div class="apung">
          <small>Kuota pinjam Anda</small><strong>${Math.max(0, CONFIG.MAKS_PINJAM - aktif.length)}<span>/${CONFIG.MAKS_PINJAM}</span></strong><small>buku masih bisa dipinjam</small>
          <hr><p>${dekat ? `Jatuh tempo terdekat<br><b>${tgl(dekat.jatuhTempo)}</b>` : `Belum ada buku yang<br><b>harus dikembalikan</b>`}</p></div></article>
        <article class="kartu k-tengah" data-par="-0.03">
          <span class="pil">Katalog pintar</span><h3>Tersedia <b>${tersedia}</b><br>judul siap dipinjam</h3>
          <div class="cincin" style="--p:${persen}"><span>${persen}%</span></div>
          <form id="f-hero"><input placeholder="Judul atau penulis…" aria-label="Cari buku"><button aria-label="Cari">${ikon("cari")}</button></form>
          <div class="deret">${DB.buku.slice(0, 8).filter(b => b.stok > 0).slice(0, 4).map(b => `<button data-act="detail" data-id="${b.id}" aria-label="${esc(b.judul)}">${Books.html(b)}</button>`).join("")}</div></article>
        <article class="kartu k-kanan kaca" data-par="-0.11"><div class="apung dua">
          <span class="pil">Pilihan minggu ini</span><h3>${esc(sorot.judul)}</h3><small>${esc(sorot.penulis)}</small>
          <div class="mini">${Books.html(sorot)}</div>
          <button class="bulat putih" data-act="detail" data-id="${sorot.id}" aria-label="Lihat detail">${ikon("panah")}</button></div></article>
      </div></section>

    <section class="seksi" id="fitur"><div class="judul reveal"><h2>Semua urusan pinjam,<br>selesai di satu halaman</h2></div>
      <div class="grid-fitur">${fitur.map((f, i) => `<article class="fitur reveal ${i ? "" : "utama"}" style="--d:${(i % 4) * 90}ms"><i>${ikon(f[0])}</i><h3>${f[1]}</h3><p>${f[2]}</p><button data-act="${f[3]}" data-id="${f[4]}">${f[5]} ${ikon("panah")}</button></article>`).join("")}</div></section>

    <section class="seksi putih-bg" id="katalog"><div class="judul reveal"><h2>Katalog buku</h2><p>Cover dan pratinjau dari Google Books.</p></div>
      <div class="filter reveal"><label class="cari">${ikon("cari")}<input id="q" type="search" placeholder="Cari judul, penulis, atau ISBN" aria-label="Kata kunci" value="${esc(this.q)}"></label>
      <div class="kats">${["Semua", ...DB.kategori].map(k => `<button data-act="kat" data-id="${esc(k)}" class="${k === this.kat ? "on" : ""}">${esc(k)}</button>`).join("")}</div></div>
      <div class="grid-buku" id="hasil"></div></section>

    <section class="seksi" id="pinjaman"><div class="judul reveal"><h2>Pinjaman saya</h2></div><div class="daftar reveal">${this.pinjaman()}</div></section>

    <section class="seksi gelap" id="cara"><div class="judul reveal"><h2>Cara pinjam</h2></div>
      <ol class="alur">${[["Pilih buku","Cari di katalog dan cek stoknya."],["Ajukan","Tentukan tanggal, durasi, dan format."],["Tunggu persetujuan","Admin memeriksa pengajuan Anda."],["Baca atau ambil","Baca e-book online atau ambil buku fisik."],["Kembalikan","Tepat waktu agar bebas denda."]].map((s, i) => `<li class="reveal" style="--d:${i * 110}ms"><b>${i + 1}</b><h3>${s[0]}</h3><p>${s[1]}</p></li>`).join("")}</ol></section>

    <section class="seksi" id="faq"><div class="judul reveal"><h2>Pertanyaan umum</h2></div><div class="faq reveal">
      ${[["Berapa buku yang bisa dipinjam?", `Maksimal ${CONFIG.MAKS_PINJAM} pinjaman aktif, termasuk yang menunggu persetujuan.`], ["Berapa biayanya?", `Sewa ${rp(CONFIG.SEWA_PER_HARI)} per hari, dibayar di meja petugas. Terlambat dikenai denda ${rp(CONFIG.DENDA_PER_HARI)} per hari.`], ["Kenapa pengajuan saya ditolak?", "Biasanya karena batas pinjam tercapai, ada denda belum lunas, atau admin tidak menyetujui. Cek notifikasi."], ["Apakah semua e-book bisa dibaca penuh?", "Tidak. Halaman yang bisa dibaca mengikuti pratinjau yang disediakan Google Books untuk judul tersebut."]].map(f => `<details><summary>${f[0]}</summary><p>${f[1]}</p></details>`).join("")}</div></section>
    <footer>${logo()}<p>Perpustakaan digital. Data tersimpan di browser ini.</p></footer>

    <div class="fab" id="fab"><div class="fab-menu">
      <button data-act="ke" data-id="katalog">Cari buku ${ikon("cari")}</button><button data-act="ke" data-id="pinjaman">Pinjaman saya ${ikon("buku")}</button>
      <button data-act="struk-terakhir">Struk terakhir ${ikon("struk")}</button><button data-act="ke" data-id="beranda">Ke atas ${ikon("atas")}</button></div>
      <button class="fab-utama" data-act="fab" aria-label="Aksi cepat">${ikon("plus")}</button></div>`;
    this.hasil();
    $("#q").oninput = e => { this.q = e.target.value; this.hasil(); };
    $("#f-hero").onsubmit = e => { e.preventDefault(); this.q = $("input", e.target).value; this.kat = "Semua"; $("#q").value = this.q; $$(".kats button").forEach(b => b.classList.toggle("on", b.dataset.id === "Semua")); this.hasil(); AKSI.ke("katalog"); };
  },
  hasil(daftar) {
    const q = this.q.trim().toLowerCase();
    const list = daftar || DB.buku.filter(b => (this.kat === "Semua" || b.kategori === this.kat) && (b.judul + " " + b.penulis + " " + b.isbn).toLowerCase().includes(q));
    $("#hasil").innerHTML = list.length ? list.map((b, i) => `<article class="buku reveal" style="--d:${(i % 4) * 70}ms">
      <button class="bk" data-act="detail" data-id="${b.id}" aria-label="Detail ${esc(b.judul)}">${Books.html(b)}</button>
      <h3>${esc(b.judul)}</h3><p>${esc(b.penulis)}</p>
      <div><span class="stok ${b.stok ? "" : "nol"}">${b.stok ? "Stok " + b.stok : "Tidak tersedia"}</span><button class="btn kecil" data-act="detail" data-id="${b.id}">Detail</button></div></article>`).join("")
      : `<p class="kosong">Tidak ada buku yang cocok. Coba kata kunci lain atau pilih kategori Semua.</p>`;
    Books.hidrasi($("#hasil")); animasiScroll();
  },
  pinjaman() {
    const list = DB.trx.filter(t => t.userId === USER.id), denda = dendaBelumLunas(USER.id);
    if (!list.length) return `<p class="kosong">Belum ada pinjaman. <button class="btn kecil" data-act="ke" data-id="katalog">Cari buku pertama</button></p>`;
    return (denda ? `<p class="peringatan">Denda belum lunas: <b>${rp(denda)}</b>. Bayar di meja petugas agar bisa meminjam lagi.</p>` : "") + list.map(t => {
      const b = getBuku(t.bukuId), on = t.status === "Dipinjam";
      return `<article class="item"><div class="thumb">${Books.html(b)}</div><div class="info"><h3>${esc(b.judul)}</h3>
        <p>${tgl(t.tglPinjam)}, ${t.durasi} hari, ${t.format === "ebook" ? "e-book" : "buku fisik"}${t.jatuhTempo ? `. Jatuh tempo <b>${tgl(t.jatuhTempo)}</b>` : ""}</p>
        <span class="status s-${t.status}">${t.status === "Menunggu" ? "Menunggu persetujuan" : t.status}</span>${dendaTrx(t) ? `<span class="status s-Ditolak">Denda ${rp(dendaTrx(t))}${t.dendaLunas ? " lunas" : ""}</span>` : ""}${t.ajuan ? `<span class="status s-Menunggu">Pengembalian menunggu verifikasi</span>` : ""}</div>
        <div class="aksi">${on && t.format === "ebook" ? `<button class="btn kecil" data-act="baca" data-id="${t.id}">Baca online</button>` : ""}
        ${on ? `<button class="btn kecil garis" data-act="perpanjang" data-id="${t.id}">Perpanjang</button>${t.ajuan ? "" : `<button class="btn kecil garis" data-act="ajukan-kembali" data-id="${t.id}">Kembalikan</button>`}` : ""}
        ${t.status === "Ditolak" ? "" : `<button class="btn kecil garis" data-act="struk" data-id="${t.id}">Struk</button>`}</div></article>`;
    }).join("");
  },
  refresh() { const y = scrollY; this.render(); $$(".reveal").forEach(e => e.classList.add("tampil")); animasiScroll(); Books.hidrasi(); scrollTo({ top: y, behavior: "instant" }); }
};

AKSI.ke = id => { $(".nav") && $(".nav").classList.remove("buka"); $("#fab") && $("#fab").classList.remove("buka"); const e = document.getElementById(id); if (e) e.scrollIntoView({ behavior: "smooth" }); };
AKSI.menu = () => $(".nav").classList.toggle("buka");
AKSI.fab = () => $("#fab").classList.toggle("buka");
AKSI.kat = (id, el) => { Member.kat = id; $$(".kats button").forEach(b => b.classList.toggle("on", b === el)); Member.hasil(); };
AKSI.habis = () => { const l = DB.buku.filter(b => !b.stok); Member.hasil(l); AKSI.ke("katalog"); if (!l.length) toast("Semua buku sedang tersedia."); };

AKSI.detail = async id => {
  const tampil = () => {
    const b = getBuku(id);
    modal(`<div class="detail" data-buku="${b.id}">${Books.html(b)}<div><h2>${esc(b.judul)}</h2><p>${esc(b.penulis)}</p>
      <p class="meta">${esc(b.kategori)}, ISBN ${esc(b.isbn || "-")}</p><span class="stok ${b.stok ? "" : "nol"}">${b.stok ? "Tersedia, stok " + b.stok : "Tidak tersedia"}</span>
      ${b.deskripsi ? `<p class="desk">${esc(b.deskripsi.slice(0, 300))}…</p>` : ""}</div></div>
      ${b.stok > 0 ? `<form id="f-pinjam"><h3>Ajukan peminjaman</h3><div class="dua-kol">
        <label>Tanggal pinjam<input type="date" name="tgl" required min="${hari()}" value="${hari()}"></label>
        <label>Durasi<select name="durasi">${CONFIG.DURASI.map(d => `<option value="${d}" ${d === 7 ? "selected" : ""}>${d} hari (${rp(d * CONFIG.SEWA_PER_HARI)})</option>`).join("")}</select></label></div>
        <label>Format<select name="format"><option value="fisik">Buku fisik, ambil di perpustakaan</option><option value="ebook">E-book, baca online</option></select></label>
        <p class="galat" role="alert"></p><button class="btn penuh">Ajukan peminjaman</button></form>`
      : `<div class="peringatan">Buku ini sedang tidak tersedia. Reservasi untuk dikabari saat stoknya kembali.</div><button class="btn penuh" data-act="reservasi" data-id="${b.id}">Reservasi buku</button>`}`);
    const f = $("#f-pinjam");
    if (f) f.onsubmit = e => {
      e.preventDefault(); const d = new FormData(f);
      const r = ajukanPinjam(USER.id, b.id, d.get("tgl"), +d.get("durasi"), d.get("format"));
      Member.refresh();
      if (r.error) { $(".galat", f).textContent = r.error; return toast("Permintaan ditolak", "galat-t"); }
      toast("Pengajuan terkirim. Menunggu persetujuan admin.", "ok"); struk(r.trx.id);
    };
  };
  tampil();
};
AKSI.reservasi = id => {
  if (DB.reservasi.some(r => r.userId === USER.id && r.bukuId === id)) return toast("Anda sudah mereservasi buku ini.");
  DB.reservasi.push({ userId: USER.id, bukuId: id }); notify(USER.id, `Reservasi "${getBuku(id).judul}" dicatat.`); save(); tutup(); Member.refresh(); toast("Reservasi dicatat.", "ok");
};
AKSI["struk-terakhir"] = () => { const t = DB.trx.find(x => x.userId === USER.id && x.status !== "Ditolak"); t ? struk(t.id) : toast("Belum ada struk. Ajukan peminjaman dulu."); };
AKSI.perpanjang = id => { const e = perpanjang(id); if (e) return toast(e, "galat-t"); Member.refresh(); toast("Pinjaman diperpanjang.", "ok"); };
AKSI["ajukan-kembali"] = id => { const t = DB.trx.find(x => x.id === id); t.ajuan = "kembali"; DB.users.filter(u => u.role === "admin").forEach(a => notify(a.id, `${USER.nama} mengembalikan "${getBuku(t.bukuId).judul}". Verifikasi.`)); save(); Member.refresh(); toast("Terkirim. Admin akan memverifikasi.", "ok"); };
AKSI.baca = async id => {
  const t = DB.trx.find(x => x.id === id), b = await Books.lengkapi(getBuku(t.bukuId));
  if (hariTelat(t)) return toast("Masa pinjam habis. Kembalikan buku untuk melunasi denda.", "galat-t");
  const url = /^https?:\/\//.test(b.preview) ? b.preview : `https://books.google.com/books?vid=ISBN:${encodeURIComponent(b.isbn)}`;
  modal(`<h2>${esc(b.judul)}</h2><p>E-book dibuka di Google Books pada tab baru. Jumlah halaman yang bisa dibaca mengikuti pratinjau dari penerbit.</p><a class="btn penuh" href="${esc(url.replace(/^http:/, "https:"))}" target="_blank" rel="noopener">Buka e-book</a>`);
};
AKSI.notif = () => {
  const l = DB.notif.filter(n => n.userId === USER.id);
  modal(`<h2>Notifikasi</h2>${l.length ? `<ul class="notif">${l.slice(0, 20).map(n => `<li class="${n.dibaca ? "" : "baru"}">${esc(n.pesan)}<small>${tgl(n.tgl)}${n.email ? ", email dikirim (simulasi) ke " + esc(USER.email) : ""}</small></li>`).join("")}</ul>` : `<p class="kosong">Belum ada notifikasi.</p>`}`);
  l.forEach(n => n.dibaca = true); save(); const em = $(".nav-aksi em"); if (em) em.remove();
};
