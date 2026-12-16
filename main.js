function route() {
  tutup();
  if (!USER) { Auth.render(); return; }
  if (USER.role === "admin") { Admin.render(); return; }
  Member.render(); scrollTo({ top: 0, behavior: "instant" }); Books.hidrasi(); animasiScroll();
}
initDB().then(() => {
  const id = sessionStorage.getItem("lentera_uid");
  USER = DB.users.find(u => u.id === id) || null;
  route();
});
// sinkron antar tab (mis. admin dan anggota dibuka bersamaan)
addEventListener("storage", e => { if (e.key === KEY && e.newValue) { DB = JSON.parse(e.newValue); if (USER && $("#modal").hidden) USER.role === "admin" ? Admin.render() : Member.refresh(); } });
