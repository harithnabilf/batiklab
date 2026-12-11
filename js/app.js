/* BatikLab store. Plain JS, no build step. Works without model-viewer: 3D is an enhancement. */
(function () {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------------- data ---------------- */
  const PATTERNS = [
    { id: "indigo", bm: "Indigo Klasik", en: "Classic Indigo", bg: "#14244f", petal: "#b3263a", petal2: "#e06a5a", leaf: "#1f7a72", line: "#e9c46a" },
    { id: "maroon", bm: "Maroon Diraja", en: "Royal Maroon", bg: "#5e1222", petal: "#e8a33d", petal2: "#f6d27a", leaf: "#2b5d4f", line: "#f3e3c3" },
    { id: "hijau", bm: "Hijau Pucuk", en: "Shoot Green", bg: "#1d4d43", petal: "#e76f51", petal2: "#f4a261", leaf: "#a7c957", line: "#f6e7c8" },
    { id: "krim", bm: "Krim Pantai", en: "Coast Cream", bg: "#efe4cf", petal: "#14244f", petal2: "#3d5a99", leaf: "#1f6f6b", line: "#8a1c2b" }
  ];
  const PAT = Object.fromEntries(PATTERNS.map(p => [p.id, p]));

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
  const HAS_3D = new Set(["sleeve", "phone", "pods", "ipad", "strap", "mat", "pouch"]);
  const CAM = { sleeve: "28deg 80deg 122%", phone: "30deg 80deg 118%", pods: "35deg 72deg 128%", ipad: "28deg 80deg 118%", strap: "25deg 78deg 122%", mat: "12deg 48deg 112%", pouch: "30deg 74deg 124%" };
  const SET = { id: "set", name: "Set Lab 3-in-1", price: 99, was: 117,
    bm: "Laptop sleeve, phone case dan AirPods case dalam satu corak yang sepadan.", en: "A laptop sleeve, phone case and AirPods case in one matching pattern." };
  const CUSTOM_FEE = 15, SHIP = 8, FREE_FROM = 100, STUDENT = 0.10;
  const STATES = ["Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Perak", "Perlis", "Pulau Pinang", "Sabah", "Sarawak", "Selangor", "Terengganu", "Kuala Lumpur", "Labuan", "Putrajaya"];

  /* ---------------- i18n ---------------- */
  let LANG = store.get("bl-lang", "bm") === "en" ? "en" : "bm";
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
    seeMore: ["Lihat", "View"], add: ["Tambah ke beg", "Add to bag"], in3d: ["3D", "3D"],
    pattern: ["Corak", "Pattern"], custom: ["Reka sendiri", "Custom design"], customFee: ["termasuk RM15 reka sendiri", "includes RM15 custom fee"],
    nameOn: ["Nama", "Name"], motif: ["Saiz motif", "Motif size"], fine: ["Halus", "Fine"], med: ["Sederhana", "Medium"], large: ["Besar", "Large"],
    ownColours: ["Warna sendiri", "Own colours"], needOpt: ["Sila isi model peranti anda.", "Please enter your device model."],
    made: ["Corak dilukis dengan canting, kemudian dicetak pada produk ini.", "Pattern drawn with a canting, then printed on this product."],
    madeSet: ["Ketiga-tiga produk dicetak daripada lukisan batik yang sama.", "All three pieces are printed from the same batik drawing."],
    setIncl: ["Dalam set: Laptop Sleeve, Phone Case, AirPods Case.", "In the set: Laptop Sleeve, Phone Case, AirPods Case."],
    soundOn: ["Hidupkan bunyi", "Turn sound on"], soundOff: ["Matikan bunyi", "Turn sound off"], openBag: ["Buka beg", "Open bag"],
    bagItems: ["item", "items"], save18: ["Jimat RM18", "Save RM18"], pickSet: ["Pilih set", "Choose set"], preorder: ["Pra-tempahan", "Pre-order"],
    policyShip: ["Penghantaran", "Shipping"], policyRet: ["Pemulangan", "Returns"], policyPriv: ["Privasi", "Privacy"], policyTerms: ["Terma", "Terms"]
  };
  const t = k => (T[k] ? T[k][LANG === "en" ? 1 : 0] : k);
  const L = o => (o ? (LANG === "en" ? o.en : o.bm) : "");
  const rm = n => "RM" + (Math.round(n * 100) / 100).toFixed(Number.isInteger(Math.round(n * 100) / 100) ? 0 : 2);

  const POLICIES = {
    ship: { t: "policyShip", bm: ["Kami menghantar ke seluruh Malaysia. Kos penghantaran ialah RM8, dan percuma untuk tempahan RM100 ke atas selepas diskaun.", "Produk biasa dihantar dalam 3 hingga 5 hari bekerja. Produk Reka sendiri perlu 7 hari bekerja untuk siap sebelum dihantar.", "Nombor penjejakan akan diberi apabila bungkusan dihantar."],
      en: ["We ship anywhere in Malaysia. Shipping is RM8, and free on orders of RM100 or more after discounts.", "Standard pieces ship in 3 to 5 working days. Custom pieces take 7 working days to make before they ship.", "You will get a tracking number when the parcel leaves us."] },
    returns: { t: "policyRet", bm: ["Anda boleh memulangkan produk dalam 14 hari selepas diterima jika ia belum digunakan dan masih dalam bungkusan asal.", "Produk Reka sendiri dibuat khas untuk anda, jadi ia tidak boleh dipulangkan kecuali rosak semasa sampai.", "Jika produk sampai rosak, hubungi kami dengan gambar dalam 7 hari dan kami akan gantikan."],
      en: ["You can return a piece within 14 days of delivery if it is unused and in its original packaging.", "Custom pieces are made for you, so they cannot be returned unless they arrive damaged.", "If a piece arrives damaged, send us a photo within 7 days and we will replace it."] },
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

  function swatchButtons(container, current, onPick, small) {
    container.innerHTML = "";
    PATTERNS.forEach(p => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "sw"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(p.id === current));
      b.setAttribute("aria-label", L(p)); b.title = L(p); b.dataset.pat = p.id;
      b.style.backgroundImage = PAT_URL[p.id]; b.style.backgroundColor = p.bg;
      b.addEventListener("click", () => {
        $$(".sw", container).forEach(x => x.setAttribute("aria-checked", String(x === b)));
        onPick(p.id);
      });
      container.appendChild(b);
    });
    container.addEventListener("keydown", e => {
      if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
      const btns = $$(".sw", container); const i = btns.indexOf(document.activeElement); if (i < 0) return;
      const n = btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length]; n.focus(); n.click(); e.preventDefault();
    });
  }

  /* ---------------- 3D pattern swap ---------------- */
  const texCache = new Map();
  async function applyModelPattern(mv, id, pat) {
    mv.dataset.want = pat;
    if (!mv.model || !mv.model.materials || !mv.model.materials.length) return;
    try {
      const slots = mv.model.materials.map(m => m.pbrMetallicRoughness.baseColorTexture).filter(Boolean);
      if (!mv._orig) mv._orig = slots.map(s => s.texture);
      if (pat === "indigo") { slots.forEach((s, i) => mv._orig[i] && s.setTexture(mv._orig[i])); return; }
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
      if (mv.dataset.want && mv.dataset.want !== "indigo" && mv.dataset.pid) applyModelPattern(mv, mv.dataset.pid, mv.dataset.want);
    });
    mv.addEventListener("progress", e => { const bar = mv.querySelector(".mv-progress span"); if (bar) bar.style.setProperty("--p", Math.round(e.detail.totalProgress * 100) + "%"); const wrap = mv.querySelector(".mv-progress"); if (wrap) wrap.style.opacity = e.detail.totalProgress >= 1 ? "0" : "1"; });
  }

  /* ---------------- hero ---------------- */
  const heroMv = $("#heroMv"), hero = $(".hero");
  let heroPat = "indigo";
  function renderHeroPick() {
    swatchButtons($("#heroSwatches"), heroPat, id => { heroPat = id; $("#heroPatName").textContent = L(PAT[id]); applyModelPattern(heroMv, "phone", id); });
    $("#heroPatName").textContent = L(PAT[heroPat]);
  }
  if (heroMv) {
    heroMv.dataset.pid = "phone";
    const frameHero = () => { heroMv.cameraOrbit = innerWidth < 760 ? "28deg 82deg 138%" : "28deg 82deg 112%"; };
    frameHero(); addEventListener("resize", frameHero);
    watchModel(heroMv);
    const t0 = performance.now();
    const show = () => setTimeout(() => hero.classList.add("ready"), Math.max(0, 1100 - (performance.now() - t0)));
    heroMv.addEventListener("load", show, { once: true });
    setTimeout(() => hero.classList.add("ready"), 6000);
  }

  /* ---------------- collection ---------------- */
  const tilePat = {};
  function renderGrid() {
    const grid = $("#grid"); grid.innerHTML = "";
    PRODUCTS.forEach(p => {
      const cur = tilePat[p.id] || "indigo";
      const li = document.createElement("li"); li.className = "tile";
      li.innerHTML = `
        <button type="button" class="tile-media" data-view="${p.id}" aria-label="${t("seeMore")} ${p.name}">
          <img src="media/products/${p.id}-${cur}.webp" alt="${p.name}, ${L(PAT[cur])}" loading="lazy" width="1000" height="1000">
          ${HAS_3D.has(p.id) ? `<span class="badge3d">3D</span>` : ""}
        </button>
        <div class="swatches" role="radiogroup" aria-label="${t("pattern")}"></div>
        <h3>${p.name}</h3>
        <p class="t-desc">${L(p)}</p>
        <p class="t-price">${rm(p.price)}</p>
        <div class="t-act"><button type="button" class="btn btn-ink" data-view="${p.id}">${t("seeMore")}</button><button type="button" class="link" data-quick="${p.id}">${t("add")}</button></div>`;
      grid.appendChild(li);
      swatchButtons($(".swatches", li), cur, id => {
        tilePat[p.id] = id;
        const img = $(".tile-media img", li);
        const n = new Image(); n.src = `media/products/${p.id}-${id}.webp`;
        n.decode().catch(() => {}).finally(() => { img.src = n.src; img.alt = `${p.name}, ${L(PAT[id])}`; });
      });
    });
    const st = document.createElement("li"); st.className = "tile tile-set";
    st.innerHTML = `
        <button type="button" class="tile-media" data-view="set" aria-label="${t("seeMore")} ${SET.name}">
          <img src="media/img/set-lab-1200.webp" alt="${SET.name}" loading="lazy" width="1200" height="675" style="object-position:72% 50%">
        </button>
        <div class="swatches"><span class="save-tag">${t("save18")}</span></div>
        <h3>${SET.name}</h3>
        <p class="t-desc">${L(SET)}</p>
        <p class="t-price">${rm(SET.price)}<s>${rm(SET.was)}</s></p>
        <div class="t-act"><button type="button" class="btn btn-ink" data-view="set">${t("pickSet")}</button></div>`;
    grid.appendChild(st);
    // warm the cache for other colourways after first paint
    if ("requestIdleCallback" in window) requestIdleCallback(() => PRODUCTS.forEach(p => PATTERNS.forEach(c => { if (c.id !== "indigo") { const i = new Image(); i.src = `media/products/${p.id}-${c.id}.webp`; } })), { timeout: 4000 });
  }
  $("#grid").addEventListener("click", e => {
    const v = e.target.closest("[data-view]"); if (v) return openQV(v.dataset.view);
    const q = e.target.closest("[data-quick]");
    if (q) { const p = PROD[q.dataset.quick]; if (p.opt && p.opt.type === "text") return openQV(p.id); addToCart({ type: "product", id: p.id, pattern: tilePat[p.id] || "indigo", opts: p.opt ? { [p.opt.key]: p.opt.values[0][0] } : {}, qty: 1 }); }
  });

  /* ---------------- quick view ---------------- */
  const qv = $("#qv"), qvMv = $("#qvMv"), qvImg = $("#qvImg");
  let qvState = null;
  if (qvMv) { watchModel(qvMv); }
  function openQV(id) {
    const isSet = id === "set";
    const p = isSet ? SET : PROD[id];
    qvState = { id, isSet, pattern: isSet ? "indigo" : (tilePat[id] || "indigo"), qty: 1, opts: {} };
    renderQV();
    const can3d = !isSet && HAS_3D.has(id) && customElements.get("model-viewer");
    qvMv.hidden = !can3d; qvImg.hidden = !!can3d; $("#qvHint").hidden = !can3d;
    if (can3d) {
      qvMv.dataset.pid = id; qvMv.dataset.want = qvState.pattern;
      qvMv.poster = `media/products/${id}-${qvState.pattern}.webp`;
      if (qvMv.getAttribute("src") !== `media/models/${id}.glb`) qvMv.src = `media/models/${id}.glb`;
      else applyModelPattern(qvMv, id, qvState.pattern);
      qvMv.alt = `${p.name}, ${L(PAT[qvState.pattern])}`;
      qvMv.cameraOrbit = CAM[id] || "30deg 78deg 120%"; qvMv.autoRotate = true;
      qvMv.resetTurntableRotation && qvMv.resetTurntableRotation(); qvMv.jumpCameraToGoal && qvMv.jumpCameraToGoal();
    } else {
      setQvImage();
    }
    qv.showModal();
  }
  function setQvImage() {
    const s = qvState;
    qvImg.src = s.isSet ? "media/img/set-lab-1200.webp" : `media/products/${s.id}-${s.pattern}.webp`;
    qvImg.alt = s.isSet ? SET.name : `${PROD[s.id].name}, ${L(PAT[s.pattern])}`;
    qvImg.style.objectPosition = s.isSet ? "68% 50%" : "50% 50%";
  }
  function renderQV() {
    const s = qvState; const p = s.isSet ? SET : PROD[s.id];
    $("#qvName").textContent = p.name;
    $("#qvPrice").innerHTML = rm(p.price) + (s.isSet ? ` <s>${rm(SET.was)}</s>` : "");
    $("#qvDesc").textContent = L(p) + (s.isSet ? " " + t("setIncl") : "");
    $("#qvPatName").textContent = L(PAT[s.pattern]);
    $("#qvMade").textContent = s.isSet ? t("madeSet") : t("made");
    swatchButtons($("#qvSwatches"), s.pattern, id => {
      s.pattern = id; $("#qvPatName").textContent = L(PAT[id]);
      if (!qvMv.hidden) { applyModelPattern(qvMv, s.id, id); qvMv.alt = `${p.name}, ${L(PAT[id])}`; }
      else if (!s.isSet) setQvImage();
    });
    const box = $("#qvOpts"); box.innerHTML = "";
    const opts = s.isSet ? [PROD.phone.opt, PROD.pods.opt, PROD.sleeve.opt] : (p.opt ? [p.opt] : []);
    opts.forEach((o, i) => {
      const key = s.isSet ? ["phoneModel", "podsModel", "size"][i] : o.key;
      const wrap = document.createElement("div"); wrap.className = "qv-opt";
      const fid = "qvo-" + key;
      let html = `<label class="ctl-label" for="${fid}">${L(o)}</label>`;
      if (o.type === "text") html += `<input id="${fid}" type="text" maxlength="40" autocomplete="off" placeholder="${o.ph[LANG === "en" ? 1 : 0]}" value="${(s.opts[key] || "").replace(/"/g, "&quot;")}">`;
      else html += `<select id="${fid}">${o.values.map(v => `<option value="${v[0]}"${s.opts[key] === v[0] ? " selected" : ""}>${LANG === "en" ? v[2] : v[1]}</option>`).join("")}</select>`;
      wrap.innerHTML = html; box.appendChild(wrap);
      const el = $("#" + fid);
      if (o.type !== "text" && !s.opts[key]) s.opts[key] = el.value;
      el.addEventListener("input", () => { s.opts[key] = el.value.trim(); $("#qvErr").textContent = ""; });
      el.dataset.required = o.type === "text" ? "1" : "";
    });
    $("#qvQty").textContent = s.qty; $("#qvErr").textContent = "";
  }
  $("#qvMinus").addEventListener("click", () => { qvState.qty = Math.max(1, qvState.qty - 1); $("#qvQty").textContent = qvState.qty; });
  $("#qvPlus").addEventListener("click", () => { qvState.qty = Math.min(20, qvState.qty + 1); $("#qvQty").textContent = qvState.qty; });
  $("#qvAdd").addEventListener("click", () => {
    const s = qvState;
    const missing = $$("#qvOpts [data-required='1']").find(el => !el.value.trim());
    if (missing) { $("#qvErr").textContent = t("needOpt"); missing.focus(); return; }
    addToCart({ type: s.isSet ? "set" : "product", id: s.id, pattern: s.pattern, opts: { ...s.opts }, qty: s.qty });
    qv.close();
  });
  $("#openSet").addEventListener("click", () => openQV("set"));

  /* ---------------- cart ---------------- */
  let cart = store.get("bl-cart", []);
  let student = store.get("bl-student", false);
  const keyOf = it => [it.type, it.id, it.pattern || "", JSON.stringify(it.opts || {}), JSON.stringify(it.custom || {})].join("|");
  function unitPrice(it) { return it.type === "set" ? SET.price : it.type === "custom" ? PROD[it.id].price + CUSTOM_FEE : PROD[it.id].price; }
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
  function itemTitle(it) { return it.type === "set" ? SET.name : PROD[it.id].name; }
  function itemMeta(it) {
    const bits = [];
    if (it.type === "custom") {
      bits.push(t("custom"));
      if (it.custom.preset) bits.push(L(PAT[it.custom.preset])); else bits.push(t("ownColours"));
      bits.push(t("motif") + ": " + scaleWord(it.custom.scale).toLowerCase());
      if (it.custom.name) bits.push(t("nameOn") + ": " + it.custom.name);
    } else {
      bits.push(L(PAT[it.pattern]));
      Object.values(it.opts || {}).filter(Boolean).forEach(v => bits.push(/^\d{2}$/.test(v) ? v + (LANG === "en" ? " inch" : " inci") : v));
    }
    return bits.join(", ");
  }
  function thumb(it) {
    if (it.type === "set") return `<div class="line-img"><img src="media/img/set-lab-1200.webp" alt="" style="object-position:70% 50%"></div>`;
    if (it.type === "custom") return `<div class="line-img" style='background-image:${patternSVG(it.custom)};background-color:${it.custom.bg}'></div>`;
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
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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
      if (e.target === d) d.close(); // click on backdrop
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
  const PAL = { bg: ["#14244f", "#5e1222", "#1d4d43", "#efe4cf", "#111111", "#f2c6c2"], petal: ["#b3263a", "#e8a33d", "#e76f51", "#14244f", "#f4f1de", "#d77fa1"], leaf: ["#1f7a72", "#2b5d4f", "#a7c957", "#1f6f6b", "#c9a24a", "#81b29a"], line: ["#e9c46a", "#f3e3c3", "#ffffff", "#8a1c2b", "#111111"] };
  const cu = { ...PATTERNS[0], preset: "indigo", scale: 150, prod: "laptop" };
  const STUDIO_TO_ID = { laptop: "sleeve", phone: "phone", pods: "pods", ipad: "ipad", strap: "strap", mat: "mat", pouch: "pouch" };
  const FIT = { laptop: "scale(1)", phone: "scale(1.05)", pods: "scale(1.6)", ipad: "scale(1)", strap: "scale(1.1)", mat: "scale(1)", pouch: "scale(1.3)" };
  const EXTRA = { laptop: '<div class="zip"></div><div class="pull"></div>', phone: '<div class="cam"></div>', pods: '<div class="lid"></div><div class="ring"></div>', ipad: '<div class="cam1"></div>', strap: '<div class="face">10:09</div>', mat: '<div class="stitch"></div>', pouch: '<div class="zip"></div><div class="loop"></div>' };
  function scaleWord(s) { return s < 120 ? t("fine") : s > 200 ? t("large") : t("med"); }
  function markDots() { $$(".dots").forEach(d => $$("button", d).forEach(b => b.classList.toggle("on", b.dataset.c === cu[d.dataset.k]))); }
  function renderCu() {
    const el = $("#cuMain"), tag = $("#cuTag");
    el.className = "mock " + cu.prod;
    $$(".zip,.pull,.cam,.lid,.ring,.cam1,.face,.stitch,.loop", el).forEach(x => x.remove());
    el.insertAdjacentHTML("afterbegin", EXTRA[cu.prod]);
    el.style.backgroundImage = patternSVG(cu); el.style.backgroundColor = cu.bg; el.style.backgroundSize = cu.scale + "px " + cu.scale + "px";
    el.style.transform = FIT[cu.prod];
    const n = $("#cuName").value.trim(); tag.textContent = n.toUpperCase(); tag.style.display = n ? "block" : "none";
    $("#cuPrice").textContent = rm(PROD[STUDIO_TO_ID[cu.prod]].price + CUSTOM_FEE);
    $("#scV").textContent = scaleWord(cu.scale);
    markDots();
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
  $$(".dots").forEach(d => {
    const k = d.dataset.k;
    PAL[k].forEach(c => {
      const b = document.createElement("button"); b.type = "button"; b.style.background = c; b.dataset.c = c; b.setAttribute("aria-label", c);
      b.addEventListener("click", () => { cu[k] = c; if (k === "petal") cu.petal2 = c; cu.preset = null; renderPresets(); renderCu(); });
      d.appendChild(b);
    });
  });
  $("#cuScale").addEventListener("input", e => { cu.scale = +e.target.value; renderCu(); });
  $("#cuName").addEventListener("input", renderCu);
  $$("#cuProd button").forEach(b => b.addEventListener("click", () => { $$("#cuProd button").forEach(x => { x.classList.toggle("on", x === b); x.setAttribute("aria-checked", String(x === b)); }); cu.prod = b.dataset.p; renderCu(); }));
  $$("#cuProd button").forEach(b => { b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(b.classList.contains("on"))); });
  $("#cuAdd").addEventListener("click", () => {
    const id = STUDIO_TO_ID[cu.prod];
    addToCart({ type: "custom", id, qty: 1, custom: { preset: cu.preset, bg: cu.bg, petal: cu.petal, petal2: cu.petal2, leaf: cu.leaf, line: cu.line, scale: cu.scale, name: $("#cuName").value.trim().toUpperCase() } });
  });

  /* ---------------- film ---------------- */
  const film = $("#film"), frame = $("#filmFrame"), track = $("#filmTrack"), snd = $("#filmSound");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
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
  $$("[data-en]").forEach(el => el.dataset.bm = el.innerHTML);
  $$("[data-en-label]").forEach(el => el.dataset.bmLabel = el.getAttribute("aria-label") || "");
  $$("[data-en-alt]").forEach(el => el.dataset.bmAlt = el.getAttribute("alt") || "");
  function setLang(l, first) {
    LANG = l === "en" ? "en" : "bm";
    document.documentElement.lang = LANG === "en" ? "en" : "ms";
    $$("[data-en]").forEach(el => el.innerHTML = LANG === "en" ? el.dataset.en : el.dataset.bm);
    $$("[data-en-label]").forEach(el => el.setAttribute("aria-label", LANG === "en" ? el.dataset.enLabel : el.dataset.bmLabel));
    $$("[data-en-alt]").forEach(el => el.setAttribute("alt", LANG === "en" ? el.dataset.enAlt : el.dataset.bmAlt));
    $$("#lang button").forEach(b => { const on = b.dataset.l === LANG; b.classList.toggle("on", on); b.setAttribute("aria-pressed", String(on)); });
    if (snd) snd.setAttribute("aria-label", film.muted ? t("soundOn") : t("soundOff"));
    renderHeroPick(); renderGrid(); renderPresets(); renderCu(); updateCount();
    if (qv.open && qvState) renderQV();
    if (drawer.open) renderDrawer();
    const pol = $("#policy"); if (pol.open) openPolicy(pol.dataset.k);
    if (!first) store.set("bl-lang", LANG);
  }
  $$("#lang button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
  setLang(LANG, true);

  // keep tabs in sync
  addEventListener("storage", e => { if (e.key === "bl-cart") { cart = store.get("bl-cart", []); updateCount(); if (drawer.open) renderDrawer(); } });
})();
