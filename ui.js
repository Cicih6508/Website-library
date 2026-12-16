const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rp = n => "Rp" + Number(n || 0).toLocaleString("id-ID");
const tgl = s => s ? new Date(s.length === 10 ? s + "T12:00:00" : s).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "-";

const IKON = {
  cari: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  buku: '<path d="M4 19V5a2 2 0 0 1 2-2h14v16H6a2 2 0 0 0 0 4h14"/>',
  lonceng: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4"/>',
  jam: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  struk: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6"/>',
  panah: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
  ulang: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/>',
  layar: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8"/>',
  uang: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  tanda: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  atas: '<path d="M12 19V5m-6 6 6-6 6 6"/>'
};
const ikon = n => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IKON[n]}</svg>`;
const logo = () => `<a class="logo" href="#beranda">${ikon("buku")}<span>Lentera</span></a>`;

function toast(msg, jenis = "") {
  const t = document.createElement("div"); t.className = "toast " + jenis; t.textContent = msg;
  $("#toasts").appendChild(t); setTimeout(() => t.classList.add("hilang"), 3400); setTimeout(() => t.remove(), 3900);
}
function modal(html) {
  $("#modal-body").innerHTML = html; $("#modal").hidden = false; document.body.classList.add("kunci");
  Books.hidrasi($("#modal")); const f = $("#modal-body input, #modal-body select, #modal-body button"); if (f) f.focus();
}
const tutup = () => { $("#modal").hidden = true; document.body.classList.remove("kunci"); };

/* aksi tombol: <button data-act="nama" data-id="..."> */
const AKSI = { close: tutup };
document.addEventListener("click", e => {
  if (e.target.id === "modal") return tutup();
  const el = e.target.closest("[data-act]");
  if (el && AKSI[el.dataset.act]) { e.preventDefault(); AKSI[el.dataset.act](el.dataset.id, el); }
});
document.addEventListener("keydown", e => { if (e.key === "Escape") tutup(); });

/* animasi saat scroll */
let io;
function animasiScroll() {
  if (io) io.disconnect();
  io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("tampil"); io.unobserve(e.target); } }), { threshold: .12 });
  $$(".reveal:not(.tampil)").forEach(el => io.observe(el));
  onScroll();
}
let tik = false;
function onScroll() {
  const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
  const nav = $(".nav"); if (nav) nav.classList.toggle("padat", y > 30);
  const bar = $(".progres"); if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) $$("[data-par]").forEach(el => el.style.setProperty("--par", (Math.min(y, 900) * +el.dataset.par).toFixed(1) + "px"));
}
addEventListener("scroll", () => { if (!tik) { tik = true; requestAnimationFrame(() => { onScroll(); tik = false; }); } }, { passive: true });

function welcome(user) {
  const w = $("#welcome");
  w.innerHTML = `<div class="stripes"></div><div class="w-isi">
    <div class="w-buku"><i></i><i></i><i></i></div>
    <h2>${[..."Selamat datang,"].map((c, i) => `<span style="--i:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("")}</h2>
    <p>${esc(user.nama)}</p><div class="w-bar"><b></b></div></div>`;
  w.hidden = false; w.className = "welcome";
  setTimeout(() => w.classList.add("keluar"), 2300);
  setTimeout(() => { w.hidden = true; }, 3100);
}

function struk(id) {
  const t = DB.trx.find(x => x.id === id), b = getBuku(t.bukuId), u = getUser(t.userId);
  const sewa = t.durasi * CONFIG.SEWA_PER_HARI, denda = dendaTrx(t);
  const baris = (a, c) => `<tr><td>${a}</td><td>${c}</td></tr>`;
  modal(`<div class="struk" id="struk">
    <h3>LENTERA E-LIBRARY</h3><p>Bukti peminjaman buku</p><hr>
    <table>${baris("No. struk", esc(t.id))}${baris("Dicetak", tgl(hari()))}${baris("Anggota", esc(u.nama))}${baris("Status", esc(t.status))}</table><hr>
    <p class="jdl">${esc(b.judul)}</p><p>${esc(b.penulis)}<br>ISBN ${esc(b.isbn || "-")}</p>
    <table>${baris("Format", t.format === "ebook" ? "E-book (baca online)" : "Buku fisik")}${baris("Tgl pinjam", tgl(t.tglPinjam))}${baris("Durasi", t.durasi + " hari")}${baris("Jatuh tempo", tgl(t.jatuhTempo))}${t.tglKembali ? baris("Dikembalikan", tgl(t.tglKembali)) : ""}</table><hr>
    <table>${baris(`Sewa ${t.durasi} × ${rp(CONFIG.SEWA_PER_HARI)}`, rp(sewa))}${baris("Denda", rp(denda) + (denda && t.dendaLunas ? " (lunas)" : ""))}<tr class="tot"><td>Total</td><td>${rp(sewa + denda)}</td></tr></table><hr>
    <div class="barcode"></div><p>Denda keterlambatan ${rp(CONFIG.DENDA_PER_HARI)}/hari.<br>Simpan struk ini sebagai bukti.</p>
  </div><button class="btn penuh" data-act="cetak">${ikon("struk")} Cetak / simpan PDF</button>`);
}
AKSI.struk = struk;
AKSI.cetak = () => window.print();
