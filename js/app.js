/* BatikLab store. Plain JS, no build step. Works without model-viewer: 3D is an enhancement. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- data ---------------- */
  // Studio colour presets (Reka sendiri). The pitch demo uses these four: keep ids and colours.
  const PATTERNS = [
    { id: "indigo", bm: "Indigo Klasik", en: "Classic Indigo", bg: "#14244f", petal: "#b3263a", petal2: "#e06a5a", leaf: "#1f7a72", line: "#e9c46a" },
    { id: "maroon", bm: "Maroon Diraja", en: "Royal Maroon", bg: "#5e1222", petal: "#e8a33d", petal2: "#f6d27a", leaf: "#2b5d4f", line: "#f3e3c3" },
    { id: "hijau", bm: "Hijau Pucuk", en: "Shoot Green", bg: "#1d4d43", petal: "#e76f51", petal2: "#f4a261", leaf: "#a7c957", line: "#f6e7c8" },
    { id: "krim", bm: "Krim Pantai", en: "Coast Cream", bg: "#efe4cf", petal: "#14244f", petal2: "#3d5a99", leaf: "#1f6f6b", line: "#8a1c2b" }
  ];
  const PAT = Object.fromEntries(PATTERNS.map(p => [p.id, p]));

  // Collection designs: four motifs, each in its own colourway. Ids key the photo files
  // (media/products/<product>-<id>.webp) and 3D textures (media/models/tex/<product>-<id>.webp).
  const DESIGNS = [
    { id: "indigo", bm: "Bunga Raya", en: "Bunga Raya (hibiscus)", bg: "#14244f", sw: "media/designs/indigo.webp" },
    { id: "maroon", bm: "Awan Larat", en: "Awan Larat (cloud scrolls)", bg: "#5e1222", sw: "media/designs/maroon.webp" },
    { id: "hijau", bm: "Pucuk Rebung", en: "Pucuk Rebung (bamboo shoots)", bg: "#1d4d43", sw: "media/designs/hijau.webp" },
    { id: "krim", bm: "Daun", en: "Daun (leaves)", bg: "#efe4cf", sw: "media/designs/krim.webp" }
  ];
  const DES = Object.fromEntries(DESIGNS.map(d => [d.id, d]));

  const PRODUCTS = [
    { id: "sleeve", studio: "laptop", name: "Laptop Sleeve", price: 49,
      bm: "Neoprena berlapis untuk laptop 13 dan 14 inci.", en: "Padded neoprene for 13 and 14 inch laptops.",
      opt: { key: "size", bm: "Saiz laptop", en: "Laptop size", type: "select", values: [["13", "13 inci", "13 inch"], ["14", "14 inci", "14 inch"]] } },
    { id: "phone", studio: "phone", name: "Phone Case", price: 39,
      bm: "Kalis hentak, untuk iPhone dan Samsung.", en: "Shockproof, for iPhone and Samsung.",
      opt: { key: "model", bm: "Model telefon anda", en: "Your phone model", type: "text", ph: ["cth. iPhone 17 Pro", "e.g. iPhone 17 Pro"] } },
    { id: "pods", studio: "pods", name: "AirPods Case", price: 29,
      bm: "Muat AirPods 3, Pro dan Pro 2.", en: "Fits AirPods 3, Pro and Pro 2.",
      opt: { key: "model", bm: "Model AirPods", en: "AirPods model", type: "select", values: [["AirPods 3", "AirPods 3", "AirPods 3"], ["AirPods Pro", "AirPods Pro", "AirPods Pro"], ["AirPods Pro 2", "AirPods Pro 2", "AirPods Pro 2"]] } },
    { id: "ipad", studio: "ipad", name: "iPad Case", price: 59,
      bm: "Folio magnetik untuk iPad dan iPad Air.", en: "Magnetic folio for iPad and iPad Air.",
      opt: { key: "model", bm: "Model iPad", en: "iPad model", type: "select", values: [["iPad", "iPad", "iPad"], ["iPad Air", "iPad Air", "iPad Air"]] } },
    { id: "strap", studio: "strap", name: "Watch Strap", price: 35,
      bm: "20 dan 22mm, untuk Apple Watch dan Galaxy Watch. Jam tidak termasuk.", en: "20 and 22mm, for Apple Watch and Galaxy Watch. Watch not included.",
      opt: { key: "size", bm: "Lebar tali", en: "Strap width", type: "select", values: [["20mm", "20mm", "20mm"], ["22mm", "22mm", "22mm"]] } },
    { id: "mat", studio: "mat", name: "Desk Mat", price: 45,
      bm: "80 × 30cm, muat papan kekunci dan tetikus.", en: "80 × 30cm, room for a keyboard and mouse." },
    { id: "pouch", studio: "pouch", name: "Tech Pouch", price: 25,
      bm: "Untuk pengecas, kabel dan power bank.", en: "For your charger, cables and power bank." }
  ];
  const PROD = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
  // Each product opens on a different design so the grid shows the range.
  const DEFAULT_DESIGN = { sleeve: "maroon", phone: "indigo", pods: "hijau", ipad: "krim", strap: "krim", mat: "maroon", pouch: "indigo" };
  // Which designs have a 3D texture for each product. Anything else shows the photo instead.
  // The phone case is built from clean geometry, so every design maps onto it. The other models are scans
  // whose textures only exist for Bunga Raya, so other designs show the photo.
  const ALL = DESIGNS.map(d => d.id), BR = ["indigo"];
  const TEX3D = { sleeve: BR, phone: ALL, pods: BR, ipad: BR, strap: BR, mat: BR, pouch: BR };
  const has3d = (pid, des) => !!(TEX3D[pid] && TEX3D[pid].includes(des));
  const BASE_TEX = { sleeve: "indigo", phone: "indigo", pods: "indigo", ipad: "indigo", strap: "indigo", mat: "indigo", pouch: "indigo" }; // texture baked into each GLB
  const CAM = { sleeve: "28deg 80deg 122%", phone: "26deg 84deg 142%", pods: "35deg 72deg 128%", ipad: "28deg 80deg 118%", strap: "25deg 78deg 122%", mat: "12deg 48deg 112%", pouch: "30deg 74deg 124%" };

  // Set Lab: laptop sleeve + phone case + one piece the buyer picks. 15% off the three single prices, rounded down.
  const SET_NAME = "Set Lab 3-in-1", SET_BASE = ["sleeve", "phone"], SET_THIRDS = ["pouch", "pods", "strap", "mat", "ipad"], SET_DEFAULT = "pouch";
  const SET_IMG = { pouch: "set-pouch", pods: "set-lab", strap: "set-strap", mat: "set-mat", ipad: "set-ipad" }; // photo per third piece
  const setWas = th => SET_BASE.reduce((a, id) => a + PROD[id].price, 0) + PROD[th].price;
  const setPrice = th => Math.floor(setWas(th) * 85 / 100);
  let setThird = SET_DEFAULT;

  const CUSTOM_FEE = 15, SHIP = 8, FREE_FROM = 100, STUDENT = 0.10;
  const STATES = ["Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang", "Sabah", "Sarawak", "Selangor", "Terengganu", "Kuala Lumpur", "Labuan", "Putrajaya"];

  /* ---------------- i18n ---------------- */
  let LANG = store.get("bl-lang", "en") === "bm" ? "bm" : "en";
  const T = {
    bag: ["Beg anda", "Your bag"], empty: ["Beg anda kosong.", "Your bag is empty."], browse: ["Lihat koleksi", "See the collection"],
    subtotal: ["Jumlah kecil", "Subtotal"], student: ["Saya pelajar (diskaun 10%)", "I'm a student (10% off)"], studentD: ["Diskaun pelajar", "Student discount"],
    ship: ["Penghantaran", "Shipping"], free: ["Percuma", "Free"], total: ["Jumlah", "Total"], toCheckout: ["Teruskan ke pra-tempahan", "Continue to pre-order"],
    freeNote: ["Penghantaran percuma untuk tempahan RM100 ke atas.", "Free shipping on orders of RM100 or more."],
    remove: ["Buang", "Remove"], less: ["Kurang", "Less"], more: ["Tambah", "More"],
    details: ["Butiran penghantaran", "Delivery details"], name: ["Nama penuh", "Full name"], phone: ["Nombor telefon", "Phone number"], email: ["E-mel", "Email"],
    address: ["Alamat", "Address"], postcode: ["Poskod", "Postcode"], city: ["Bandar", "Town"], state: ["Negeri", "State"], choose: ["Pilih negeri", "Choose a state"],
    note: ["Nota untuk kami", "Note for us"], optional: ["(pilihan)", "(optional)"], place: ["Hantar pra-tempahan", "Place pre-order"], back: ["Kembali ke beg", "Back to bag"],
    noPay: ["Tiada bayaran diambil. Ini pra-tempahan.", "No payment is taken. This is a pre-order."],
    req: ["Sila isi ruangan ini.", "Please fill in this field."], badEmail: ["Sila masukkan e-mel yang sah.", "Please enter a valid email."],
    badPhone: ["Sila masukkan nombor telefon Malaysia, contohnya 012 345 6789.", "Please enter a Malaysian phone number, for example 012 345 6789."],
    badPost: ["Poskod Malaysia ada 5 digit.", "Malaysian postcodes have 5 digits."],
    doneT: ["Pra-tempahan diterima.", "Pre-order placed."], orderNo: ["Nombor pra-tempahan", "Pre-order number"],
    doneP: ["Kami simpan pra-tempahan ini pada peranti anda. BatikLab belum mula menjual, jadi tiada bayaran diambil dan tiada e-mel dihantar.", "We saved this pre-order on your device. BatikLab has not started selling yet, so no payment is taken and no email is sent."],
    close: ["Tutup", "Close"], added: ["Ditambah ke beg.", "Added to bag."], view: ["Lihat beg", "View bag"],
    seeMore: ["Lihat", "View"], add: ["Tambah ke beg", "Add to bag"],
    pattern: ["Corak", "Pattern"], custom: ["Reka sendiri", "Custom design"], customShort: ["reka sendiri", "custom design"],
    nameOn: ["Nama", "Name"], foil: ["kerajang emas", "gold foil"], motif: ["Saiz motif", "Motif size"], fine: ["Halus", "Fine"], med: ["Sederhana", "Medium"], large: ["Besar", "Large"],
    ownColours: ["Warna sendiri", "Own colours"], needOpt: ["Sila isi model peranti anda.", "Please enter your device model."],
    made: ["Corak dilukis dengan canting, kemudian dicetak pada produk ini.", "Pattern drawn with a canting, then printed on this product."],
    madeSet: ["Ketiga-tiga produk dicetak daripada lukisan batik yang sama.", "All three pieces are printed from the same batik drawing."],
    setIncl: ["Dalam set", "In the set"], setDesc: ["Laptop sleeve dan phone case, serta satu lagi produk pilihan anda.", "A laptop sleeve and a phone case, plus one more piece you choose."],
    third: ["Produk ketiga", "Third piece"], save: ["Jimat", "Save"], thirdOpt: ["Pilihan produk ketiga", "Third piece option"],
    soundOn: ["Hidupkan bunyi", "Turn sound on"], soundOff: ["Matikan bunyi", "Turn sound off"], openBag: ["Buka beg", "Open bag"],
    bagItems: ["item", "items"], preorder: ["Pra-tempahan", "Pre-order"], drag: ["Seret untuk pusing", "Drag to rotate"],
    policyShip: ["Penghantaran", "Shipping"], policyRet: ["Pemulangan", "Returns"], policyPriv: ["Privasi", "Privacy"], policyTerms: ["Terma", "Terms"],
    setAlt: ["Laptop sleeve, phone case dan {x} bercorak Bunga Raya di atas batu, dengan sebatang canting tembaga", "Laptop sleeve, phone case and {x} in the Bunga Raya pattern on a stone plinth, with a brass canting"]
  };
  const t = k => (T[k] ? T[k][LANG === "en" ? 1 : 0] : k);
  const L = o => (o ? (LANG === "en" ? o.en : o.bm) : "");
  const rm = n => "RM" + (Math.round(n * 100) / 100).toFixed(Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const POLICIES = {
    ship: { t: "policyShip", bm: ["Kami menghantar ke seluruh Malaysia. Kos penghantaran ialah RM8, dan percuma untuk tempahan RM100 ke atas selepas diskaun.", "Produk biasa dihantar dalam 3 hingga 5 hari bekerja. Produk Reka sendiri perlu 7 hari bekerja untuk siap sebelum dihantar."],
      en: ["We ship anywhere in Malaysia. Shipping is RM8, and free on orders of RM100 or more after discounts.", "Standard pieces ship in 3 to 5 working days. Custom pieces take 7 working days to make before they ship."] },
    returns: { t: "policyRet", bm: ["Anda boleh memulangkan produk dalam 14 hari selepas diterima jika ia belum digunakan dan masih dalam bungkusan asal.", "Produk Reka sendiri dibuat khas untuk anda, jadi ia tidak boleh dipulangkan kecuali rosak semasa sampai.", "Produk yang sampai dalam keadaan rosak akan kami gantikan tanpa kos."],
      en: ["You can return a piece within 14 days of delivery if it is unused and in its original packaging.", "Custom pieces are made for you, so they cannot be returned unless they arrive damaged.", "If a piece arrives damaged, we will replace it at no cost."] },
    privacy: { t: "policyPriv", bm: ["Beg dan pra-tempahan anda disimpan dalam pelayar anda sahaja (localStorage). Laman ini tidak menghantar butiran anda ke mana-mana pelayan dan tidak menggunakan kuki penjejakan.", "Fon dimuatkan daripada Google Fonts, dan penonton 3D daripada jsDelivr. Perkhidmatan ini boleh melihat alamat IP anda semasa memuatkan fail.", "Untuk memadam data anda, kosongkan beg atau padam data laman ini dalam tetapan pelayar."],
      en: ["Your bag and pre-orders are stored in your own browser only (localStorage). This site does not send your details to any server and uses no tracking cookies.", "Fonts load from Google Fonts and the 3D viewer from jsDelivr. Those services can see your IP address when the files load.", "To delete your data, empty your bag or clear this site's data in your browser settings."] },
    terms: { t: "policyTerms", bm: ["BatikLab ialah projek konsep pelajar untuk pertandingan Prompt to Profit, FTSM UKM.", "Harga, diskaun dan polisi di laman ini ialah cadangan kami untuk pelancaran. Pra-tempahan tidak mengikat dan tiada bayaran diambil.", "Gambar produk dan model 3D ialah visual konsep. Produk sebenar mungkin berbeza sedikit."],
      en: ["BatikLab is a student concept project for the Prompt to Profit competition, FTSM UKM.", "The prices, discounts and policies on this site are our proposal for launch. Pre-orders are not binding and no payment is taken.", "Product photos and 3D models are concept visuals. The real pieces may differ slightly."] }
  };

  /* ---------------- pattern art (studio + swatches) ---------------- */
  function flower(x, y, r, m, rot) {
    let s = `<g transform="translate(${x} ${y}) rotate(${rot})">`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${-r * .62}" rx="${r * .42}" ry="${r * .62}" transform="rotate(${i * 72})" fill="${m.petal}" stroke="${m.line}" stroke-width="1.6"/>`;
    for (let i = 0; i < 5; i++) s += `<ellipse cx="0" cy="${-r * .45}" rx="${r * .16}" ry="${r * .34}" transform="rotate(${i * 72})" fill="${m.petal2}" opacity=".9"/>`;
    return s + `<circle r="${r * .16}" fill="${m.line}"/><path d="M0 0 L${r * .5} ${-r * .9}" stroke="${m.line}" stroke-width="1.6"/><circle cx="${r * .5}" cy="${-r * .9}" r="2.6" fill="${m.line}"/></g>`;
  }
  function leaf(x, y, rot, m, sz = 1) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${sz})"><path d="M0 0 C 12 -14, 34 -14, 46 0 C 34 14, 12 14, 0 0Z" fill="${m.leaf}" stroke="${m.line}" stroke-width="1.4"/><path d="M2 0 L44 0" stroke="${m.line}" stroke-width="1"/>` +
      [10, 18, 26, 34].map(a => `<path d="M${a} 0 L${a + 5} -6 M${a} 0 L${a + 5} 6" stroke="${m.line}" stroke-width=".8"/>`).join("") + `</g>`;
  }
  function patternSVG(m) {
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" fill="${m.bg}"/>`;
    s += `<path d="M-10 120 C 30 90, 50 150, 90 120 S 150 90, 170 120" fill="none" stroke="${m.line}" stroke-width="1.2" opacity=".55"/><path d="M-10 40 C 20 20, 40 60, 70 40" fill="none" stroke="${m.line}" stroke-width="1.2" opacity=".55"/>`;
    s += leaf(52, 56, -30, m) + leaf(30, 70, 150, m, .8) + leaf(120, 130, 20, m, .9) + leaf(118, 34, 200, m, .7) + leaf(6, 150, -60, m, .7) + leaf(150, 92, 110, m, .6);
    s += flower(40, 42, 26, m, 10) + flower(120, 118, 24, m, 40) + flower(160, 42, 14, m, 0) + flower(0, 42, 14, m, 0) + flower(40, 160, 14, m, 20) + flower(40, 0, 14, m, 20);
    [[90, 20], [96, 28], [84, 28], [14, 100], [20, 108], [8, 108], [140, 70], [75, 92], [70, 150], [150, 150]].forEach(([x, y]) => s += `<circle cx="${x}" cy="${y}" r="2.2" fill="${m.line}"/>`);
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(s + "</svg>")}")`;
  }
  const PAT_URL = Object.fromEntries(PATTERNS.map(p => [p.id, patternSVG(p)]));
  const desSwatch = d => d.sw ? `url("${d.sw}")` : patternSVG(d);
  const DES_URL = Object.fromEntries(DESIGNS.map(d => [d.id, desSwatch(d)]));

  // Radio swatches for collection designs (hero, tiles, quick view)
  function swatchButtons(container, current, onPick) {
    container.innerHTML = "";
    DESIGNS.forEach(p => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sw"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(p.id === current));
      b.tabIndex = p.id === current ? 0 : -1;
      b.setAttribute("aria-label", L(p)); b.title = L(p); b.dataset.pat = p.id;
      b.style.backgroundImage = DES_URL[p.id]; b.style.backgroundColor = p.bg; if (p.sw) b.style.backgroundSize = "cover";
      b.addEventListener("click", () => {
        $$(".sw", container).forEach(x => { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
        onPick(p.id);
      });
      container.appendChild(b);
    });
    if (!container.dataset.keys) {
      container.dataset.keys = "1";
      container.addEventListener("keydown", e => {
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
        const btns = $$(".sw", container); const i = btns.indexOf(document.activeElement); if (i < 0) return;
        const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
        const n = btns[(i + (fwd ? 1 : btns.length - 1)) % btns.length]; n.focus(); n.click(); e.preventDefault();
      });
    }
  }
  // Generic radio chips (Set Lab third piece, studio product)
  function chipRadios(container, items, current, onPick) {
    container.innerHTML = "";
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "chip"; b.setAttribute("role", "radio"); b.dataset.v = it.v;
      b.setAttribute("aria-checked", String(it.v === current)); b.tabIndex = it.v === current ? 0 : -1;
      b.innerHTML = it.html;
      b.addEventListener("click", () => {
        $$(".chip", container).forEach(x => { x.setAttribute("aria-checked", String(x === b)); x.tabIndex = x === b ? 0 : -1; });
        onPick(it.v);
      });
      container.appendChild(b);
    });
    if (!container.dataset.keys) {
      container.dataset.keys = "1";
      container.addEventListener("keydown", e => {
        if (!["ArrowRight", "ArrowLeft", "ArrowDown", "ArrowUp"].includes(e.key)) return;
        const btns = $$(".chip", container); const i = btns.indexOf(document.activeElement); if (i < 0) return;
        const fwd = e.key === "ArrowRight" || e.key === "ArrowDown";
        const n = btns[(i + (fwd ? 1 : btns.length - 1)) % btns.length]; n.focus(); n.click(); e.preventDefault();
      });
    }
  }

  /* ---------------- 3D pattern swap ---------------- */
  const texCache = new Map();
  async function applyModelPattern(mv, id, pat) {
    mv.dataset.want = pat;
    if (!mv.model || !mv.model.materials || !mv.model.materials.length) return;
    try {
      const slots = mv.model.materials.map(m => m.pbrMetallicRoughness.baseColorTexture).filter(s => s && s.texture);
      if (!mv._orig) mv._orig = slots.map(s => s.texture);
      if (pat === (BASE_TEX[id] || "indigo")) { slots.forEach((s, i) => mv._orig[i] && s.setTexture(mv._orig[i])); return; }
      const key = mv.id + ":" + id + ":" + pat;
      let tex = texCache.get(key);
      if (!tex) { tex = await mv.createTexture(`media/models/tex/${id}-${pat}.webp`); texCache.set(key, tex); }
      if (mv.dataset.want !== pat) return; // user picked something else meanwhile
      slots.forEach(s => s.setTexture(tex));
    } catch (e) { /* keep whatever texture is showing */ }
  }
  function watchModel(mv) {
    mv.addEventListener("load", () => {
      mv._orig = null;
      [...texCache.keys()].filter(k => k.startsWith(mv.id + ":")).forEach(k => texCache.delete(k));
      const pid = mv.dataset.pid;
      if (pid && mv.dataset.want && mv.dataset.want !== (BASE_TEX[pid] || "indigo")) applyModelPattern(mv, pid, mv.dataset.want);
    });
    mv.addEventListener("progress", e => { const bar = mv.querySelector(".mv-progress span"); if (bar) bar.style.setProperty("--p", Math.round(e.detail.totalProgress * 100) + "%"); const wrap = mv.querySelector(".mv-progress"); if (wrap) wrap.style.opacity = e.detail.totalProgress >= 1 ? "0" : "1"; });
  }

  /* ---------------- hero ---------------- */
  const heroMv = $("#heroMv"), hero = $(".hero");
  let heroPat = DEFAULT_DESIGN.phone;
  function renderHeroPick() {
    swatchButtons($("#heroSwatches"), heroPat, id => { heroPat = id; $("#heroPatName").textContent = L(DES[id]); applyModelPattern(heroMv, "phone", id); });
    $("#heroPatName").textContent = L(DES[heroPat]);
  }
  if (heroMv) {
    heroMv.dataset.pid = "phone";
    const frameHero = () => { heroMv.cameraOrbit = innerWidth < 760 ? "24deg 84deg 150%" : "24deg 84deg 128%"; };
    frameHero(); addEventListener("resize", frameHero);
    watchModel(heroMv);
    const t0 = performance.now();
    const show = () => setTimeout(() => hero.classList.add("ready"), Math.max(0, 1100 - (performance.now() - t0)));
    heroMv.addEventListener("load", show, { once: true });
    setTimeout(() => hero.classList.add("ready"), 6000);
  }

  /* ---------------- collection ---------------- */
  const tilePat = {};
  const tileDes = id => tilePat[id] || DEFAULT_DESIGN[id] || "indigo";
  function renderGrid() {
    const grid = $("#grid"); grid.innerHTML = "";
    PRODUCTS.forEach(p => {
      const cur = tileDes(p.id);
      const li = document.createElement("li"); li.className = "tile";
      li.innerHTML = `
        <button type="button" class="tile-media" data-view="${p.id}" aria-label="${t("seeMore")} ${p.name}">
          <img src="media/products/${p.id}-${cur}.webp" alt="${p.name}, ${L(DES[cur])}" loading="lazy" width="1000" height="1000">
          <span class="badge3d"${has3d(p.id, cur) ? "" : " hidden"}>3D</span>
        </button>
        <div class="swatches" role="radiogroup" aria-label="${t("pattern")}, ${p.name}"></div>
        <p class="t-pat">${L(DES[cur])}</p>
        <h3>${p.name}</h3>
        <p class="t-desc">${L(p)}</p>
        <p class="t-price">${rm(p.price)}</p>
        <div class="t-act"><button type="button" class="btn btn-ink" data-view="${p.id}">${t("seeMore")}</button><button type="button" class="link" data-quick="${p.id}">${t("add")}</button></div>`;
      grid.appendChild(li);
      swatchButtons($(".swatches", li), cur, id => {
        tilePat[p.id] = id;
        const img = $(".tile-media img", li);
        $(".t-pat", li).textContent = L(DES[id]);
        $(".badge3d", li).hidden = !has3d(p.id, id);
        const n = new Image(); n.src = `media/products/${p.id}-${id}.webp`;
        n.decode().catch(() => {}).finally(() => { img.src = n.src; img.alt = `${p.name}, ${L(DES[id])}`; });
      });
    });
    // warm the cache for other designs after first paint
    if ("requestIdleCallback" in window) requestIdleCallback(() => PRODUCTS.forEach(p => DESIGNS.forEach(c => { if (c.id !== tileDes(p.id)) { const i = new Image(); i.src = `media/products/${p.id}-${c.id}.webp`; } })), { timeout: 4000 });
  }
  $("#grid").addEventListener("click", e => {
    const v = e.target.closest("[data-view]"); if (v) return openQV(v.dataset.view);
    const q = e.target.closest("[data-quick]");
    if (q) { const p = PROD[q.dataset.quick]; if (p.opt) return openQV(p.id); addToCart({ type: "product", id: p.id, pattern: tileDes(p.id), opts: {}, qty: 1 }); }
  });

  /* ---------------- set lab section ---------------- */
  function thirdChips(container, current, onPick, dark) {
    chipRadios(container, SET_THIRDS.map(id => ({ v: id, html: `<img src="media/products/${id}-indigo.webp" alt="" width="40" height="40" loading="lazy"><span>${PROD[id].name}</span><em>${rm(PROD[id].price)}</em>` })), current, onPick);
    container.classList.toggle("on-dark", !!dark);
  }
  function setImgFor(th) { return SET_IMG[th] || "set-lab"; }
  function renderSetSection() {
    thirdChips($("#setThird"), setThird, th => { setThird = th; updateSetSection(); }, true);
    updateSetSection();
  }
  function updateSetSection() {
    $("#setPrice").textContent = rm(setPrice(setThird));
    $("#setWas").textContent = rm(setWas(setThird));
    $("#setSave").textContent = `${t("save")} ${rm(setWas(setThird) - setPrice(setThird))}`;
    const img = $("#setImg"), base = setImgFor(setThird);
    const shows = Object.keys(SET_IMG).find(k => SET_IMG[k] === base) || "pods";
    const src = `media/img/${base}-1200.webp`;
    if (!img.src.endsWith(src)) {
      const n = new Image(); n.srcset = `media/img/${base}-1200.webp 1200w, media/img/${base}-2400.webp 2400w`; n.sizes = img.sizes; n.src = src;
      img.style.opacity = ".35";
      n.decode().catch(() => {}).finally(() => { img.srcset = n.srcset; img.src = src; img.style.opacity = ""; });
    }
    img.alt = t("setAlt").replace("{x}", PROD[shows].name);
  }
  $("#openSet").addEventListener("click", () => openQV("set"));

  /* ---------------- quick view ---------------- */
  const qv = $("#qv"), qvMv = $("#qvMv"), qvImg = $("#qvImg"), qvSet = $("#qvSet");
  let qvState = null;
  if (qvMv) { watchModel(qvMv); }
  function openQV(id) {
    const isSet = id === "set";
    qvState = { id, isSet, pattern: isSet ? "indigo" : tileDes(id), third: setThird, qty: 1, opts: {} };
    renderQV();
    qvMedia(true);
    qv.showModal();
  }
  function qvMedia(first) {
    const s = qvState;
    const can3d = !s.isSet && has3d(s.id, s.pattern) && !!customElements.get("model-viewer");
    qvMv.hidden = !can3d; qvImg.hidden = can3d || s.isSet; qvSet.hidden = !s.isSet; $("#qvHint").hidden = !can3d;
    if (s.isSet) return renderQvSet();
    if (!can3d) return setQvImage();
    const p = PROD[s.id];
    qvMv.dataset.pid = s.id; qvMv.dataset.want = s.pattern;
    qvMv.alt = `${p.name}, ${L(DES[s.pattern])}`;
    if (qvMv.getAttribute("src") !== `media/models/${s.id}.glb`) {
      qvMv.poster = `media/products/${s.id}-${s.pattern}.webp`;
      qvMv.src = `media/models/${s.id}.glb`;
    } else applyModelPattern(qvMv, s.id, s.pattern);
    if (first) {
      qvMv.cameraOrbit = CAM[s.id] || "30deg 78deg 120%"; qvMv.autoRotate = true;
      qvMv.resetTurntableRotation && qvMv.resetTurntableRotation(); qvMv.jumpCameraToGoal && qvMv.jumpCameraToGoal();
    }
  }
  function setQvImage() {
    const s = qvState;
    qvImg.src = `media/products/${s.id}-${s.pattern}.webp`;
    qvImg.alt = `${PROD[s.id].name}, ${L(DES[s.pattern])}`;
  }
  function renderQvSet() {
    const s = qvState, ids = [...SET_BASE, s.third];
    qvSet.innerHTML = ids.map(id => `<img src="media/products/${id}-${s.pattern}.webp" alt="${PROD[id].name}, ${L(DES[s.pattern])}" width="1000" height="1000">`).join("") +
      `<div class="qv-set-tag" aria-hidden="true"><b>3-in-1</b><span class="save-tag">${t("save")} ${rm(setWas(s.third) - setPrice(s.third))}</span></div>`;
  }
  function renderQV() {
    const s = qvState;
    if (s.isSet) {
      $("#qvName").textContent = SET_NAME;
      $("#qvPrice").innerHTML = `${rm(setPrice(s.third))} <s>${rm(setWas(s.third))}</s> <span class="save-tag">${t("save")} ${rm(setWas(s.third) - setPrice(s.third))}</span>`;
      $("#qvDesc").textContent = `${t("setDesc")} ${t("setIncl")}: ${[...SET_BASE, s.third].map(id => PROD[id].name).join(", ")}.`;
      $("#qvMade").textContent = t("madeSet");
    } else {
      const p = PROD[s.id];
      $("#qvName").textContent = p.name;
      $("#qvPrice").textContent = rm(p.price);
      $("#qvDesc").textContent = L(p);
      $("#qvMade").textContent = t("made");
    }
    $("#qvPatName").textContent = L(DES[s.pattern]);
    swatchButtons($("#qvSwatches"), s.pattern, id => {
      s.pattern = id; $("#qvPatName").textContent = L(DES[id]);
      qvMedia(false);
    });
    renderQvOpts();
    $("#qvQty").textContent = s.qty; $("#qvErr").textContent = "";
  }
  function renderQvOpts() {
    const s = qvState, box = $("#qvOpts"); box.innerHTML = "";
    let opts;
    if (s.isSet) {
      const tw = document.createElement("div"); tw.className = "qv-opt";
      tw.innerHTML = `<p class="ctl-label" id="qvThirdL">${t("third")}</p><div class="chips" id="qvThird" role="radiogroup" aria-labelledby="qvThirdL"></div>`;
      box.appendChild(tw);
      thirdChips($("#qvThird"), s.third, th => {
        s.third = th; delete s.opts.thirdOpt; setThird = th; updateSetSection();
        renderQV(); renderQvSet();
        const b = $(`#qvThird [data-v="${th}"]`); b && b.focus();
      });
      opts = [[PROD.sleeve.opt, "size"], [PROD.phone.opt, "phoneModel"]];
      if (PROD[s.third].opt) opts.push([PROD[s.third].opt, "thirdOpt"]);
    } else {
      const p = PROD[s.id];
      opts = p.opt ? [[p.opt, p.opt.key]] : [];
    }
    opts.forEach(([o, key]) => {
      const wrap = document.createElement("div"); wrap.className = "qv-opt";
      const fid = "qvo-" + key;
      let html = `<label class="ctl-label" for="${fid}">${L(o)}</label>`;
      if (o.type === "text") html += `<input id="${fid}" type="text" maxlength="40" autocomplete="off" placeholder="${o.ph[LANG === "en" ? 1 : 0]}" value="${esc(s.opts[key] || "")}">`;
      else html += `<select id="${fid}">${o.values.map(v => `<option value="${v[0]}"${s.opts[key] === v[0] ? " selected" : ""}>${LANG === "en" ? v[2] : v[1]}</option>`).join("")}</select>`;
      wrap.innerHTML = html; box.appendChild(wrap);
      const el = $("#" + fid);
      if (o.type !== "text" && !s.opts[key]) s.opts[key] = el.value;
      el.addEventListener("input", () => { s.opts[key] = el.value.trim(); $("#qvErr").textContent = ""; });
      el.dataset.required = o.type === "text" ? "1" : "";
    });
  }
  $("#qvMinus").addEventListener("click", () => { qvState.qty = Math.max(1, qvState.qty - 1); $("#qvQty").textContent = qvState.qty; });
  $("#qvPlus").addEventListener("click", () => { qvState.qty = Math.min(20, qvState.qty + 1); $("#qvQty").textContent = qvState.qty; });
  $("#qvAdd").addEventListener("click", () => {
    const s = qvState;
    const missing = $$("#qvOpts [data-required='1']").find(el => !el.value.trim());
    if (missing) { $("#qvErr").textContent = t("needOpt"); missing.focus(); return; }
    const item = { type: s.isSet ? "set" : "product", id: s.id, pattern: s.pattern, opts: { ...s.opts }, qty: s.qty };
    if (s.isSet) item.third = s.third;
    addToCart(item);
    qv.close();
  });

  /* ---------------- cart ---------------- */
  let cart = store.get("bl-cart", []);
  const migrate = c => { c.forEach(it => { if (it.type === "set" && !it.third) it.third = "pods"; }); return c; }; // sets saved before the third-piece choice had AirPods
  cart = migrate(cart);
  let student = store.get("bl-student", false);
  const keyOf = it => [it.type, it.id, it.third || "", it.pattern || "", JSON.stringify(it.opts || {}), JSON.stringify(it.custom || {})].join("|");
  function unitPrice(it) { return it.type === "set" ? setPrice(it.third || "pods") : it.type === "custom" ? PROD[it.id].price + CUSTOM_FEE : PROD[it.id].price; }
  function totals() {
    const sub = cart.reduce((a, it) => a + unitPrice(it) * it.qty, 0);
    const disc = student ? Math.round(sub * STUDENT * 100) / 100 : 0;
    const after = sub - disc;
    const ship = cart.length === 0 ? 0 : after >= FREE_FROM ? 0 : SHIP;
    return { sub, disc, ship, total: after + ship, count: cart.reduce((a, it) => a + it.qty, 0) };
  }
  function saveCart() { store.set("bl-cart", cart); store.set("bl-student", student); updateCount(); }
  function updateCount(bump) {
    const c = totals().count, el = $("#bagCount");
    el.hidden = c === 0; el.textContent = c;
    $("#bagBtn").setAttribute("aria-label", t("openBag") + (c ? ` (${c} ${t("bagItems")})` : ""));
    if (bump) { el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  }
  function addToCart(item) {
    item.key = keyOf(item);
    const ex = cart.find(x => x.key === item.key);
    if (ex) ex.qty = Math.min(20, ex.qty + item.qty); else cart.push(item);
    saveCart(); updateCount(true); toast(t("added"), true);
  }
  function itemTitle(it) { return it.type === "set" ? SET_NAME : PROD[it.id].name; }
  const optWord = v => /^\d{2}$/.test(v) ? v + (LANG === "en" ? " inch" : " inci") : v;
  function itemMeta(it) {
    const bits = [];
    if (it.type === "custom") {
      bits.push(t("custom"));
      if (it.custom.preset && PAT[it.custom.preset]) bits.push(L(PAT[it.custom.preset])); else bits.push(t("ownColours"));
      bits.push(t("motif") + ": " + scaleWord(it.custom.scale).toLowerCase());
      if (it.custom.name) bits.push(`${t("nameOn")}: ${it.custom.name} (${t("foil")})`);
    } else {
      if (it.type === "set") bits.push([...SET_BASE, it.third || "pods"].map(id => PROD[id].name).join(" + "));
      if (DES[it.pattern]) bits.push(L(DES[it.pattern]));
      Object.values(it.opts || {}).filter(Boolean).forEach(v => bits.push(optWord(v)));
    }
    return bits.join(", ");
  }
  function thumb(it) {
    if (it.type === "set") return `<div class="line-img"><img src="media/products/sleeve-${it.pattern || "indigo"}.webp" alt=""></div>`;
    if (it.type === "custom") return `<div class="line-img" style='background-image:${patternSVG(it.custom)};background-color:${it.custom.bg}'>${it.custom.name ? `<span class="line-foil${isLight(it.custom.bg) ? " on-light" : ""}">${esc(it.custom.name.slice(0, 3))}</span>` : ""}</div>`;
    return `<div class="line-img"><img src="media/products/${it.id}-${it.pattern}.webp" alt=""></div>`;
  }

  const drawer = $("#drawer");
  let view = "bag", lastOrder = null;
  function openDrawer(v) { view = v || "bag"; renderDrawer(); if (!drawer.open) drawer.showModal(); }
  $("#bagBtn").addEventListener("click", () => openDrawer("bag"));
  function renderDrawer() {
    const body = $("#drawerBody"), foot = $("#drawerFoot"), title = $("#drawerTitle");
    if (view === "done" && lastOrder) return renderDone(body, foot, title);
    if (view === "checkout" && cart.length) return renderCheckout(body, foot, title);
    view = "bag"; title.textContent = t("bag");
    if (!cart.length) {
      body.innerHTML = `<div class="empty"><p>${t("empty")}</p><a href="#koleksi" class="btn btn-ink" data-close>${t("browse")}</a></div>`;
      foot.innerHTML = ""; return;
    }
    body.innerHTML = cart.map((it, i) => `
      <div class="line">${thumb(it)}
        <div><h3>${itemTitle(it)}</h3><p class="meta">${esc(itemMeta(it))}</p>
          <div class="row"><div class="qty"><button type="button" data-dec="${i}" aria-label="${t("less")}">&minus;</button><span>${it.qty}</span><button type="button" data-inc="${i}" aria-label="${t("more")}">+</button></div>
          <button type="button" class="rm" data-rm="${i}">${t("remove")}</button></div></div>
        <p class="lp">${rm(unitPrice(it) * it.qty)}</p></div>`).join("");
    const tt = totals();
    foot.innerHTML = `
      <label class="check"><input type="checkbox" id="studentChk"${student ? " checked" : ""}> ${t("student")}</label>
      <div class="sum">
        <div><span>${t("subtotal")}</span><span>${rm(tt.sub)}</span></div>
        ${tt.disc ? `<div class="muted"><span>${t("studentD")}</span><span>&minus;${rm(tt.disc)}</span></div>` : ""}
        <div><span>${t("ship")}</span><span>${tt.ship ? rm(tt.ship) : t("free")}</span></div>
        <div class="tot"><span>${t("total")}</span><span>${rm(tt.total)}</span></div>
      </div>
      <button type="button" class="btn btn-ink" id="toCheckout">${t("toCheckout")}</button>
      <p class="fine-c">${tt.ship ? t("freeNote") : t("noPay")}</p>`;
    $("#studentChk").addEventListener("change", e => { student = e.target.checked; saveCart(); renderDrawer(); });
    $("#toCheckout").addEventListener("click", () => { view = "checkout"; renderDrawer(); $("#drawerBody").scrollTop = 0; });
  }
  $("#drawerBody").addEventListener("click", e => {
    const d = e.target.closest("[data-dec]"), n = e.target.closest("[data-inc]"), r = e.target.closest("[data-rm]");
    if (d) { const it = cart[+d.dataset.dec]; it.qty > 1 ? it.qty-- : cart.splice(+d.dataset.dec, 1); }
    else if (n) { const it = cart[+n.dataset.inc]; it.qty = Math.min(20, it.qty + 1); }
    else if (r) cart.splice(+r.dataset.rm, 1);
    else return;
    saveCart(); renderDrawer();
  });

  let form = store.get("bl-form", {});
  function renderCheckout(body, foot, title) {
    title.textContent = t("details");
    const f = (k, type, label, attrs = "") => `<label for="f-${k}">${label}<input id="f-${k}" name="${k}" type="${type}" value="${esc(form[k] || "")}" ${attrs}><span class="f-err" id="e-${k}"></span></label>`;
    body.innerHTML = `<form class="form" id="coForm" novalidate>
      ${f("name", "text", t("name"), 'autocomplete="name" required')}
      <div class="two">${f("phone", "tel", t("phone"), 'autocomplete="tel" inputmode="tel" required')}${f("email", "email", t("email"), 'autocomplete="email" required')}</div>
      ${f("address", "text", t("address"), 'autocomplete="street-address" required')}
      <div class="two">${f("postcode", "text", t("postcode"), 'autocomplete="postal-code" inputmode="numeric" maxlength="5" required')}${f("city", "text", t("city"), 'autocomplete="address-level2" required')}</div>
      <label for="f-state">${t("state")}<select id="f-state" name="state" required><option value="">${t("choose")}</option>${STATES.map(s => `<option${form.state === s ? " selected" : ""}>${s}</option>`).join("")}</select><span class="f-err" id="e-state"></span></label>
      <label for="f-note">${t("note")} <span class="opt">${t("optional")}</span><textarea id="f-note" name="note" maxlength="300">${esc(form.note || "")}</textarea></label>
    </form><button type="button" class="back" id="backBag">${t("back")}</button>`;
    const tt = totals();
    foot.innerHTML = `<div class="sum"><div class="tot"><span>${t("total")}</span><span>${rm(tt.total)}</span></div></div>
      <button type="submit" form="coForm" class="btn btn-ink">${t("place")}</button><p class="fine-c">${t("noPay")}</p>`;
    $("#backBag").addEventListener("click", () => { view = "bag"; renderDrawer(); });
    const fm = $("#coForm");
    fm.addEventListener("input", e => { if (e.target.name) { form[e.target.name] = e.target.value; store.set("bl-form", form); e.target.classList.remove("bad"); const er = $("#e-" + e.target.name); if (er) er.textContent = ""; } });
    fm.addEventListener("submit", e => { e.preventDefault(); placeOrder(fm); });
  }
  function placeOrder(fm) {
    const v = k => (fm.elements[k] ? fm.elements[k].value.trim() : "");
    const errs = {};
    ["name", "phone", "email", "address", "postcode", "city", "state"].forEach(k => { if (!v(k)) errs[k] = t("req"); });
    if (v("email") && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v("email"))) errs.email = t("badEmail");
    const ph = v("phone").replace(/[\s-]/g, "");
    if (v("phone") && !/^(\+?60|0)1\d{8,9}$|^(\+?60|0)[3-9]\d{7,8}$/.test(ph)) errs.phone = t("badPhone");
    if (v("postcode") && !/^\d{5}$/.test(v("postcode"))) errs.postcode = t("badPost");
    $$(".f-err", fm).forEach(x => x.textContent = ""); $$(".bad", fm).forEach(x => x.classList.remove("bad"));
    const keys = Object.keys(errs);
    if (keys.length) { keys.forEach(k => { $("#e-" + k).textContent = errs[k]; fm.elements[k].classList.add("bad"); }); fm.elements[keys[0]].focus(); return; }
    const tt = totals();
    const d = new Date(), pad = n => String(n).padStart(2, "0");
    const no = "BL-" + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    lastOrder = { no, at: d.toISOString(), items: cart.map(it => ({ ...it, unit: unitPrice(it) })), totals: tt, student, customer: { name: v("name"), phone: v("phone"), email: v("email"), address: v("address"), postcode: v("postcode"), city: v("city"), state: v("state"), note: v("note") } };
    const orders = store.get("bl-orders", []); orders.push(lastOrder); store.set("bl-orders", orders);
    cart = []; saveCart(); view = "done"; renderDrawer(); $("#drawerBody").scrollTop = 0;
  }
  function renderDone(body, foot, title) {
    const o = lastOrder;
    title.textContent = t("preorder");
    body.innerHTML = `<div class="done"><div class="mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></div>
      <h3>${t("doneT")}</h3><p class="ono">${t("orderNo")}<b>${o.no}</b></p><p class="note">${t("doneP")}</p>
      <div class="recap">${o.items.map(it => `<div><span>${it.qty} × ${esc(itemTitle(it))}<br><span class="mute">${esc(itemMeta(it))}</span></span><span>${rm(it.unit * it.qty)}</span></div>`).join("")}
      ${o.totals.disc ? `<div><span>${t("studentD")}</span><span>&minus;${rm(o.totals.disc)}</span></div>` : ""}
      <div><span>${t("ship")}</span><span>${o.totals.ship ? rm(o.totals.ship) : t("free")}</span></div>
      <div><b>${t("total")}</b><b>${rm(o.totals.total)}</b></div></div></div>`;
    foot.innerHTML = `<button type="button" class="btn btn-ink" data-close>${t("close")}</button>`;
  }

  /* ---------------- dialogs ---------------- */
  $$("dialog").forEach(d => {
    d.addEventListener("click", e => {
      if (e.target.closest("[data-close]")) { d.close(); return; }
      if (e.target === d) { // only a click outside the dialog box counts as a backdrop click
        const r = d.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
      }
    });
    d.addEventListener("close", () => {
      if (d === drawer && view === "done") { lastOrder = null; view = "bag"; }
      if (d === qv && qvMv) qvMv.pause && qvMv.pause();
      document.documentElement.style.overflow = "";
    });
  });
  const obsOpen = new MutationObserver(() => { document.documentElement.style.overflow = $$("dialog").some(d => d.open) ? "hidden" : ""; });
  $$("dialog").forEach(d => obsOpen.observe(d, { attributes: true, attributeFilter: ["open"] }));
  $$("[data-policy]").forEach(b => b.addEventListener("click", () => openPolicy(b.dataset.policy)));
  function openPolicy(k) {
    const p = POLICIES[k]; const d = $("#policy");
    d.dataset.k = k; $("#policyTitle").textContent = t(p.t);
    $("#policyBody").innerHTML = (LANG === "en" ? p.en : p.bm).map(x => `<p>${x}</p>`).join("");
    if (!d.open) d.showModal();
  }

  /* ---------------- toast ---------------- */
  let toastT;
  function toast(msg, withBag) {
    const el = $("#toast");
    el.innerHTML = `<span>${msg}</span>${withBag ? `<button type="button" id="toastBag">${t("view")}</button>` : ""}`;
    el.classList.add("show");
    if (withBag) $("#toastBag").addEventListener("click", () => { el.classList.remove("show"); openDrawer("bag"); });
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 3200);
  }

  /* ---------------- studio (Reka sendiri) ---------------- */
  const PAL = {
    bg: [["#14244f", "Navy", "Nila"], ["#5e1222", "Maroon", "Marun"], ["#1d4d43", "Forest green", "Hijau hutan"], ["#efe4cf", "Cream", "Krim"], ["#111111", "Black", "Hitam"], ["#f2c6c2", "Blush pink", "Merah jambu"]],
    petal: [["#b3263a", "Red", "Merah"], ["#e8a33d", "Saffron", "Kuning kunyit"], ["#e76f51", "Coral", "Jingga"], ["#14244f", "Navy", "Nila"], ["#f4f1de", "Ivory", "Putih gading"], ["#d77fa1", "Rose", "Merah mawar"]],
    leaf: [["#1f7a72", "Teal", "Hijau kebiruan"], ["#2b5d4f", "Deep green", "Hijau tua"], ["#a7c957", "Lime", "Hijau pucuk"], ["#1f6f6b", "Sea green", "Hijau laut"], ["#c9a24a", "Gold", "Emas"], ["#81b29a", "Sage", "Hijau lumut"]],
    line: [["#e9c46a", "Gold", "Emas"], ["#f3e3c3", "Sand", "Pasir"], ["#ffffff", "White", "Putih"], ["#8a1c2b", "Maroon", "Marun"], ["#111111", "Black", "Hitam"]]
  };
  const cu = { ...PATTERNS[0], preset: "indigo", scale: 150, prod: "laptop" };
  const STUDIO_TO_ID = Object.fromEntries(PRODUCTS.map(p => [p.studio, p.id]));
  // size of each mock in px (before fitting), extra scale for small pieces, and where the foil name sits
  const MOCK = {
    laptop: { w: 420, h: 292, fit: 1, foil: { css: "right:44px;bottom:24px", fs: 21, max: 210 } },
    phone: { w: 184, h: 372, fit: 1, foil: { css: "left:50%;bottom:54px;transform:translateX(-50%)", fs: 18, max: 150 } },
    pods: { w: 170, h: 146, fit: 1.45, foil: { css: "left:50%;top:78px;transform:translateX(-50%)", fs: 12, max: 122 } },
    ipad: { w: 280, h: 360, fit: 1, foil: { css: "left:50%;bottom:36px;transform:translateX(-50%)", fs: 18, max: 200 } },
    strap: { w: 440, h: 62, fit: 1, foil: { css: "left:310px;top:50%;transform:translate(-50%,-50%)", fs: 16, max: 132 } },
    mat: { w: 460, h: 196, fit: 1, foil: { css: "right:26px;bottom:20px", fs: 15, max: 190 } },
    pouch: { w: 270, h: 172, fit: 1.2, foil: { css: "left:50%;bottom:30px;transform:translateX(-50%)", fs: 15, max: 190 } }
  };
  const EXTRA = {
    laptop: '<i class="zip zip-t"></i><i class="zip zip-r"></i><i class="pull"></i>',
    phone: '<i class="rim"></i><i class="cam"><b></b><b></b><b></b><s></s></i><i class="btn-k"></i>',
    pods: '<i class="lid"></i><i class="led"></i><i class="ring"></i>',
    ipad: '<i class="spine"></i><i class="cam1"></i>',
    strap: '<i class="holes"></i><i class="keeper"></i><i class="buckle"></i><i class="face"><span>10:09</span></i>',
    mat: '<i class="stitch"></i>',
    pouch: '<i class="zip"></i><i class="pull"></i><i class="loop"></i>'
  };
  function scaleWord(s) { return s < 120 ? t("fine") : s > 200 ? t("large") : t("med"); }
  function isLight(hex) {
    const c = hex.replace("#", ""); const v = [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
    return .2126 * v[0] + .7152 * v[1] + .0722 * v[2] > .35;
  }
  function markDots() { $$(".dots").forEach(d => $$("button", d).forEach(b => { const on = b.dataset.c === cu[d.dataset.k]; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); })); }
  let foilPrev = "";
  function renderFoil() {
    const foil = $("#cuFoil"), m = MOCK[cu.prod];
    const name = $("#cuName").value.replace(/\s+/g, " ").trimStart().toUpperCase();
    foil.style.cssText = m.foil.css + `;font-size:${m.foil.fs}px`;
    foil.classList.toggle("on-light", isLight(cu.bg));
    let same = 0; while (same < name.length && same < foilPrev.length && name[same] === foilPrev[same]) same++;
    foil.innerHTML = "";
    [...name].forEach((ch, i) => { const s = document.createElement("span"); s.textContent = ch === " " ? " " : ch; if (i >= same && !reduce) s.className = "new"; foil.appendChild(s); });
    foilPrev = name;
    foil.hidden = !name;
    if (name) { const w = foil.offsetWidth; if (w > m.foil.max) foil.style.fontSize = Math.max(7, m.foil.fs * m.foil.max / w).toFixed(2) + "px"; }
  }
  function fitMock() {
    const stage = $("#cuStage"), el = $("#cuMain"), m = MOCK[cu.prod];
    const sw = stage.clientWidth - 40, sh = stage.clientHeight - 40;
    const k = Math.min(m.fit, sw / m.w, sh / m.h);
    el.style.setProperty("--k", k.toFixed(3));
  }
  function renderCu() {
    const el = $("#cuMain");
    el.className = "mock " + cu.prod;
    el.style.width = MOCK[cu.prod].w + "px"; el.style.height = MOCK[cu.prod].h + "px";
    $$("i", el).forEach(x => x.remove());
    el.insertAdjacentHTML("afterbegin", EXTRA[cu.prod]);
    el.style.backgroundImage = patternSVG(cu); el.style.backgroundColor = cu.bg; el.style.backgroundSize = cu.scale + "px " + cu.scale + "px";
    fitMock(); renderFoil();
    const p = PROD[STUDIO_TO_ID[cu.prod]];
    $("#cuPrice").textContent = rm(p.price + CUSTOM_FEE);
    $("#cuBreak").textContent = `${p.name} ${rm(p.price)} + ${t("customShort")} ${rm(CUSTOM_FEE)}`;
    $("#cuProdName").textContent = p.name;
    $("#cuPatName").textContent = cu.preset ? L(PAT[cu.preset]) : t("ownColours");
    $("#scV").textContent = scaleWord(cu.scale);
    markDots();
  }
  function renderStudioProducts() {
    chipRadios($("#cuProd"), PRODUCTS.map(p => ({ v: p.studio, html: `<span>${p.name}</span><em>${rm(p.price)}</em>` })), cu.prod, v => { cu.prod = v; foilPrev = ""; renderCu(); });
  }
  const pre = $("#presets");
  function renderPresets() {
    pre.innerHTML = "";
    PATTERNS.forEach(m => {
      const b = document.createElement("button"); b.type = "button"; b.className = "preset" + (cu.preset === m.id ? " on" : "");
      b.setAttribute("aria-pressed", String(cu.preset === m.id));
      const sw = document.createElement("b"); sw.style.backgroundImage = PAT_URL[m.id]; sw.style.backgroundColor = m.bg;
      const lb = document.createElement("span"); lb.textContent = L(m);
      b.append(sw, lb);
      b.addEventListener("click", () => { Object.assign(cu, { bg: m.bg, petal: m.petal, petal2: m.petal2, leaf: m.leaf, line: m.line, preset: m.id }); renderPresets(); renderCu(); });
      pre.appendChild(b);
    });
  }
  function renderDots() {
    $$(".dots").forEach(d => {
      const k = d.dataset.k; d.innerHTML = "";
      PAL[k].forEach(([c, en, bm]) => {
        const b = document.createElement("button"); b.type = "button"; b.style.background = c; b.dataset.c = c;
        b.setAttribute("aria-label", LANG === "en" ? en : bm); b.title = LANG === "en" ? en : bm;
        b.addEventListener("click", () => { cu[k] = c; if (k === "petal") cu.petal2 = c; cu.preset = null; renderPresets(); renderCu(); });
        d.appendChild(b);
      });
    });
  }
  $("#cuScale").addEventListener("input", e => { cu.scale = +e.target.value; renderCu(); });
  $("#cuName").addEventListener("input", renderFoil);
  $("#cuAdd").addEventListener("click", () => {
    const id = STUDIO_TO_ID[cu.prod];
    const name = $("#cuName").value.replace(/\s+/g, " ").trim().toUpperCase();
    addToCart({ type: "custom", id, qty: 1, custom: { preset: cu.preset, bg: cu.bg, petal: cu.petal, petal2: cu.petal2, leaf: cu.leaf, line: cu.line, scale: cu.scale, name } });
  });
  if ("ResizeObserver" in window) new ResizeObserver(() => fitMock()).observe($("#cuStage")); else addEventListener("resize", fitMock);
  // gentle tilt that follows the pointer, so the piece reads as an object
  const stageEl = $("#cuStage");
  if (!reduce && matchMedia("(pointer: fine)").matches) {
    let raf = 0;
    stageEl.addEventListener("pointermove", e => {
      const r = stageEl.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { stageEl.style.setProperty("--ry", (x * 10).toFixed(2) + "deg"); stageEl.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg"); });
    });
    stageEl.addEventListener("pointerleave", () => { stageEl.style.removeProperty("--ry"); stageEl.style.removeProperty("--rx"); });
  }

  /* ---------------- film ---------------- */
  const film = $("#film"), frame = $("#filmFrame"), track = $("#filmTrack"), snd = $("#filmSound");
  if (film) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const p = film.play(); p && p.catch(() => {}); } else film.pause(); }), { threshold: .25 });
    io.observe(film);
    snd.addEventListener("click", () => {
      film.muted = !film.muted; snd.setAttribute("aria-pressed", String(!film.muted));
      snd.setAttribute("aria-label", film.muted ? t("soundOn") : t("soundOff"));
      if (!film.muted) { const p = film.play(); p && p.catch(() => {}); }
    });
    if (!reduce) {
      let ticking = false;
      const onScroll = () => {
        if (ticking) return; ticking = true;
        requestAnimationFrame(() => {
          ticking = false;
          const r = track.getBoundingClientRect(), vh = innerHeight;
          const prog = Math.min(1, Math.max(0, (vh - r.top) / (vh * .9)));
          const s = .86 + .14 * prog;
          frame.style.setProperty("--s", s.toFixed(4));
          frame.style.setProperty("--r", (28 * (1 - prog)).toFixed(1) + "px");
        });
      };
      addEventListener("scroll", onScroll, { passive: true }); addEventListener("resize", onScroll); onScroll();
    }
  }

  /* ---------------- nav ---------------- */
  const nav = $("#nav");
  const navCheck = () => nav.classList.toggle("solid", scrollY > 20);
  addEventListener("scroll", navCheck, { passive: true }); navCheck();

  /* ---------------- language ---------------- */
  // English is the markup; BM sits in data-bm. The inline script at the end of <body> already stored the English in data-en.
  $$("[data-bm]").forEach(el => { if (el.dataset.en === undefined) el.dataset.en = el.innerHTML; });
  $$("[data-bm-label]").forEach(el => { if (el.dataset.enLabel === undefined) el.dataset.enLabel = el.getAttribute("aria-label") || ""; });
  $$("[data-bm-alt]").forEach(el => { if (el.dataset.enAlt === undefined) el.dataset.enAlt = el.getAttribute("alt") || ""; });
  function setLang(l, first) {
    LANG = l === "bm" ? "bm" : "en";
    document.documentElement.lang = LANG === "en" ? "en" : "ms";
    $$("[data-bm]").forEach(el => { const v = LANG === "en" ? el.dataset.en : el.dataset.bm; if (el.innerHTML !== v) el.innerHTML = v; });
    $$("[data-bm-label]").forEach(el => el.setAttribute("aria-label", LANG === "en" ? el.dataset.enLabel : el.dataset.bmLabel));
    $$("[data-bm-alt]").forEach(el => el.setAttribute("alt", LANG === "en" ? el.dataset.enAlt : el.dataset.bmAlt));
    $$("#lang button").forEach(b => { const on = b.dataset.l === LANG; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    if (snd) snd.setAttribute("aria-label", film.muted ? t("soundOn") : t("soundOff"));
    renderHeroPick(); renderGrid(); renderSetSection(); renderStudioProducts(); renderPresets(); renderDots(); renderCu(); updateCount();
    if (qv.open && qvState) { renderQV(); if (qvState.isSet) renderQvSet(); else if (!qvImg.hidden) setQvImage(); }
    if (drawer.open) renderDrawer();
    const pol = $("#policy"); if (pol.open) openPolicy(pol.dataset.k);
    if (!first) store.set("bl-lang", LANG);
    document.documentElement.classList.remove("lang-wait");
  }
  $$("#lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
  setLang(LANG, true);

  // keep tabs in sync
  addEventListener("storage", e => { if (e.key === "bl-cart") { cart = migrate(store.get("bl-cart", [])); updateCount(); if (drawer.open) renderDrawer(); } });
})();
