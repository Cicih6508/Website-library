/* Integrasi Google Books.
   1) Dynamic Links (books.google.com) - tanpa API key, untuk cover & pratinjau.
   2) Books API (googleapis.com) - untuk pencarian; sebaiknya pakai API key.
   3) Cadangan: Open Library, lalu cover teks buatan sendiri. */
const Books = (() => {
  const antre = {};
  function jsonp(isbn) {
    return new Promise(res => {
      const cb = "gb_" + isbn.replace(/\W/g, "") + "_" + Math.random().toString(36).slice(2, 6);
      const s = document.createElement("script");
      const selesai = v => { clearTimeout(to); window[cb] = () => {}; s.remove(); res(v); };
      const to = setTimeout(() => selesai(null), 7000);
      window[cb] = d => selesai(d["ISBN:" + isbn] || null);
      s.onerror = () => selesai(null);
      s.src = `https://books.google.com/books?bibkeys=ISBN:${encodeURIComponent(isbn)}&jscmd=viewapi&callback=${cb}`;
      document.head.appendChild(s);
    });
  }
  const besar = u => u.replace(/^http:/, "https:").replace("zoom=5", "zoom=1").replace("&edge=curl", "");

  async function cari(q) {
    const k = CONFIG.GOOGLE_BOOKS_API_KEY;
    const r = await fetch(`https://www.googleapis.com/books/v1/volumes?maxResults=8&q=${encodeURIComponent(q)}` + (k ? `&key=${k}` : ""));
    if (!r.ok) throw new Error(r.status === 429 ? "Kuota Google Books habis. Isi API key di js/config.js." : "Google Books menolak permintaan (" + r.status + ").");
    return ((await r.json()).items || []).map(i => {
      const v = i.volumeInfo;
      return { judul: v.title || "", penulis: (v.authors || []).join(", "), isbn: ((v.industryIdentifiers || []).find(x => x.type === "ISBN_13") || {}).identifier || "",
        cover: v.imageLinks ? besar(v.imageLinks.thumbnail) : "", preview: v.previewLink || "", deskripsi: v.description || "" };
    });
  }

  function lengkapi(b) {
    if (b.cover || !b.isbn) return Promise.resolve(b);
    return antre[b.id] || (antre[b.id] = (async () => {
      const d = await jsonp(b.isbn);
      if (d) { if (d.thumbnail_url) b.cover = besar(d.thumbnail_url); b.preview = d.preview_url || d.info_url || ""; }
      if (!b.cover && CONFIG.GOOGLE_BOOKS_API_KEY) {
        try { const h = (await cari("isbn:" + b.isbn))[0]; if (h) { b.cover = h.cover; b.preview = b.preview || h.preview; b.deskripsi = b.deskripsi || h.deskripsi; } } catch (e) {}
      }
      save(); delete antre[b.id]; return b;
    })());
  }

  const html = b => `<div class="cover" data-cover="${esc(b.id)}"><span class="ct"><b>${esc(b.judul)}</b><small>${esc(b.penulis)}</small></span></div>`;

  function pasang(el, src, cadangan) {
    const img = new Image();
    img.alt = "";
    img.onload = () => { if (img.naturalWidth > 20) { el.appendChild(img); el.classList.add("ada"); } else img.onerror(); };
    img.onerror = () => { if (cadangan) pasang(el, cadangan); };
    img.src = src;
  }
  function hidrasi(root = document) {
    root.querySelectorAll("[data-cover]:not([data-done])").forEach(async el => {
      el.dataset.done = 1;
      const b = await lengkapi(getBuku(el.dataset.cover));
      const ol = b.isbn ? `https://covers.openlibrary.org/b/isbn/${encodeURIComponent(b.isbn)}-M.jpg?default=false` : "";
      if (b.cover || ol) pasang(el, b.cover || ol, b.cover ? ol : "");
    });
  }
  return { cari, lengkapi, html, hidrasi };
})();
