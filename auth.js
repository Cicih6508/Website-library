let USER = null;
const Auth = {
  tab: "anggota", mode: "masuk",
  render(pesan = "") {
    const daftar = this.mode === "daftar", admin = this.tab === "admin";
    $("#app").innerHTML = `<main class="login">
      <section class="login-seni"><div class="stripes"></div>${logo()}
        <div class="rak"><div class="buku3d a">${Books.html(DB.buku[0] || {id:""})}</div><div class="buku3d b">${Books.html(DB.buku[6] || DB.buku[0] || {id:""})}</div><div class="buku3d c">${Books.html(DB.buku[5] || DB.buku[0] || {id:""})}</div></div>
        <h1>Pinjam buku tanpa antre, kapan saja</h1><p>Cari katalog, ajukan peminjaman, dan baca e-book dari satu tempat.</p></section>
      <section class="login-form"><div class="kotak">
        <h2>${daftar ? "Buat akun anggota" : "Masuk ke Lentera"}</h2>
        ${daftar ? "" : `<div class="tabs ${admin ? "kanan" : ""}" role="tablist"><button data-act="tab" data-id="anggota" class="${admin ? "" : "on"}">Peminjam buku</button><button data-act="tab" data-id="admin" class="${admin ? "on" : ""}">Admin</button></div>`}
        <form id="f-auth">
          ${daftar ? `<label>Nama lengkap<input name="nama" required minlength="3" autocomplete="name"></label><label>Email<input name="email" type="email" required autocomplete="email"></label>`
                   : `<label>Username atau email<input name="email" required autocomplete="username"></label>`}
          <label>Password<input name="pw" type="password" required ${daftar ? 'minlength="6"' : ""} autocomplete="${daftar ? "new-password" : "current-password"}"></label>
          <p class="galat" role="alert">${esc(pesan)}</p>
          <button class="btn penuh">${daftar ? "Daftar" : "Masuk"} ${ikon("panah")}</button>
        </form>
        ${admin && !daftar ? "" : `<p class="alih">${daftar ? "Sudah punya akun?" : "Belum punya akun?"} <button data-act="mode">${daftar ? "Masuk" : "Daftar"}</button></p>`}
        ${daftar ? "" : `<div class="demo">Akun percobaan: <button data-act="demo">${admin ? "admin / admin123" : "anggota / anggota123"}</button></div>`}
      </div></section></main>`;
    Books.hidrasi();
    $("#f-auth").onsubmit = e => { e.preventDefault(); this.kirim(Object.fromEntries(new FormData(e.target))); };
  },
  async kirim(d) {
    const email = d.email.trim().toLowerCase();
    if (this.mode === "daftar") {
      if (DB.users.some(u => u.email === email)) return this.gagal("Email sudah terdaftar. Silakan masuk.");
      DB.users.push({ id: uid("U"), nama: d.nama.trim(), email, pw: await hashPw(d.pw), role: "anggota" }); save();
      this.mode = "masuk"; this.render(); $("[name=email]").value = email;
      return toast("Akun dibuat. Silakan masuk.", "ok");
    }
    const pw = await hashPw(d.pw);
    const u = DB.users.find(x => x.email === email && x.pw === pw);
    if (!u) return this.gagal("Username atau password salah.");
    if (u.role !== this.tab) return this.gagal(u.role === "admin" ? "Ini akun admin. Pilih tab Admin." : "Akun ini bukan admin.");
    USER = u; sessionStorage.setItem("lentera_uid", u.id);
    welcome(u); location.hash = "beranda"; route();
  },
  gagal(m) { const g = $(".galat"); g.textContent = m; const k = $(".kotak"); k.classList.remove("goyang"); void k.offsetWidth; k.classList.add("goyang"); }
};
AKSI.tab = id => { Auth.tab = id; Auth.render(); };
AKSI.mode = () => { Auth.mode = Auth.mode === "masuk" ? "daftar" : "masuk"; Auth.tab = "anggota"; Auth.render(); };
AKSI.demo = () => { const a = Auth.tab === "admin"; $("[name=email]").value = a ? "admin" : "anggota"; $("[name=pw]").value = a ? "admin123" : "anggota123"; };
AKSI.keluar = () => { USER = null; sessionStorage.removeItem("lentera_uid"); Auth.mode = "masuk"; tutup(); location.hash = ""; route(); scrollTo(0, 0); };
