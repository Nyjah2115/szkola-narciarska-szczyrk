// Szkoła Narciarska Szczyrk — wolni instruktorzy w ferie 2027 (dane przykładowe, takie same przy każdym wejściu)
(() => {
  const DNI = ["Niedziela", "Poniedziałek", "Wtorek", "Środa", "Czwartek", "Piątek", "Sobota"];
  const DNI_K = ["nd", "pn", "wt", "śr", "czw", "pt", "sob"];
  const MIES_D = ["stycznia", "lutego"];
  const GODZ = [9, 10, 11, 12, 13, 14, 15];
  const CENA = { 1: 190, 2: 360 };
  const TURY = [
    { od: "2027-01-18", nazwa: "I tura · 18–31 stycznia", woj: "śląskie, dolnośląskie, łódzkie, opolskie, podkarpackie, podlaskie", popyt: .58 },
    { od: "2027-02-01", nazwa: "II tura · 1–14 lutego", woj: "mazowieckie, lubelskie, pomorskie, świętokrzyskie", popyt: .5 },
    { od: "2027-02-15", nazwa: "III tura · 15–28 lutego", woj: "małopolskie, wielkopolskie, kujawsko-pomorskie, lubuskie, warmińsko-mazurskie, zachodniopomorskie", popyt: .55 },
  ];
  const INSTR = [
    { imie: "Kasia", kogo: "Kasią", opis: "dzieci 3–6 lat, przedszkole narciarskie · 9 sezonów", k: "#e0607e" },
    { imie: "Michał", kogo: "Michałem", opis: "dzieci 7–12 lat i dorośli · 12 sezonów", k: "#3a7bc8" },
    { imie: "Ania", kogo: "Anią", opis: "dzieci 3–8 lat, pierwszy raz na nartach · 6 sezonów", k: "#2a9d8f" },
    { imie: "Tomek", kogo: "Tomkiem", opis: "dorośli od zera i carving · 15 sezonów", k: "#7a5cc4" },
    { imie: "Ola", kogo: "Olą", opis: "snowboard, dzieci od 8 lat · 7 sezonów", k: "#e98a2b" },
    { imie: "Bartek", kogo: "Bartkiem", opis: "narty i snowboard, młodzież · 5 sezonów", k: "#4c6a88" },
  ];

  function los(z) { return () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const r = los(2027);
  const klucz = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const odm = (n, a, b, c) => n === 1 ? a : (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) ? b : c;

  // grafik: dni[klucz][instruktor][godzina] = "wolne" | "zajete" | "twoje"
  const dni = [], grafik = {};
  for (const d = new Date(2027, 0, 18); d <= new Date(2027, 1, 28); d.setDate(d.getDate() + 1)) {
    const k = klucz(d), tura = TURY.filter(t => k >= t.od).length - 1;
    const weekend = d.getDay() === 0 || d.getDay() === 6;
    dni.push({ k, d: new Date(d), tura, weekend });
    grafik[k] = INSTR.map((_, i) => GODZ.map(g => {
      let p = TURY[tura].popyt + (weekend ? .22 : 0) + (g >= 10 && g <= 12 ? .1 : 0) - (g === 15 ? .12 : 0) + (i === 3 ? -.08 : 0);
      return r() < p ? "zajete" : "wolne";
    }));
  }
  const ileWolnych = k => grafik[k].flat().filter(s => s === "wolne").length;

  const $ = s => document.querySelector(s);
  const pasekDni = $("#dni"), lista = $("#instr");
  let dzien = dni[0].k;

  // pasek dni podzielony na tury
  pasekDni.innerHTML = TURY.map((t, ti) => `<div class="grupa"><p class="tura" title="${t.woj}"><b>${t.nazwa}</b>${t.woj.split(", ").slice(0, 3).join(", ")}${t.woj.split(", ").length > 3 ? "…" : ""}</p><div class="grupa-dni">` +
    dni.filter(x => x.tura === ti).map(x => `<button class="dzien${x.weekend ? " weekend" : ""}" role="tab" data-k="${x.k}" aria-selected="false"><span class="d-dz">${DNI_K[x.d.getDay()]}</span><span class="d-data">${x.d.getDate()}.${String(x.d.getMonth() + 1).padStart(2, "0")}</span><span class="d-ile"></span></button>`).join("") +
    `</div></div>`).join("");

  function liczniki() {
    pasekDni.querySelectorAll(".dzien").forEach(b => {
      const n = ileWolnych(b.dataset.k), el = b.querySelector(".d-ile");
      el.textContent = n ? `${n} ${odm(n, "wolna", "wolne", "wolnych")}` : "brak";
      el.className = "d-ile" + (n === 0 ? " brak" : n < 8 ? " malo" : "");
    });
  }

  function rysuj(animuj = true) {
    const x = dni.find(x => x.k === dzien);
    pasekDni.querySelectorAll(".dzien").forEach(b => b.setAttribute("aria-selected", b.dataset.k === dzien));
    $("#dzienTytul").textContent = `${DNI[x.d.getDay()]}, ${x.d.getDate()} ${MIES_D[x.d.getMonth()]} · ${TURY[x.tura].nazwa.split(" · ")[0]} ferii`;
    let op = 0;
    lista.innerHTML = INSTR.map((o, i) => `<div class="wiersz"><div class="osoba"><span class="inicjal" style="--k:${o.k}">${o.imie[0]}</span><div><div class="os-imie">${o.imie}</div><div class="os-opis">${o.opis}</div></div></div><div class="godziny">` +
      grafik[dzien][i].map((s, gi) => s === "wolne"
        ? `<button class="godz wolne${animuj ? " blysk" : ""}" style="--op:${(op++ * .025).toFixed(3)}s" data-i="${i}" data-g="${gi}"><span>${GODZ[gi]}:00</span><small>wolne</small></button>`
        : s === "twoje" ? `<div class="godz twoje"><span>${GODZ[gi]}:00</span><small>Twoja</small></div>`
        : `<div class="godz zajete"><span>${GODZ[gi]}:00</span></div>`).join("") + `</div></div>`).join("");
    liczniki();
  }

  pasekDni.addEventListener("click", e => {
    const b = e.target.closest(".dzien"); if (!b) return;
    dzien = b.dataset.k; rysuj();
    const p = pasekDni.getBoundingClientRect(), q = b.getBoundingClientRect();
    if (q.left < p.left || q.right > p.right) pasekDni.scrollBy({ left: q.left - p.left - (p.width - q.width) / 2, behavior: "smooth" });
  });
  document.querySelectorAll("[data-strz]").forEach(b => b.addEventListener("click", () => pasekDni.scrollBy({ left: +b.dataset.strz * 420, behavior: "smooth" })));

  // ---------- rezerwacja ----------
  const okno = $("#okno"), form = $("#form"), got = $("#gotowe");
  let wyb = null;
  function zamknij() { okno.hidden = true; document.body.style.overflow = ""; }
  lista.addEventListener("click", e => {
    const b = e.target.closest(".godz.wolne"); if (!b) return;
    const i = +b.dataset.i, gi = +b.dataset.g, o = INSTR[i], x = dni.find(x => x.k === dzien);
    wyb = { i, gi };
    $("#oknoEt").textContent = `Lekcja z ${o.kogo}`;
    $("#oknoTyt").textContent = `${DNI[x.d.getDay()]}, ${x.d.getDate()} ${MIES_D[x.d.getMonth()]}, ${GODZ[gi]}:00`;
    const dwie = grafik[dzien][i][gi + 1] === "wolne";
    $("#dwieH").classList.toggle("nie", !dwie);
    $("#dwieH").querySelector("em").textContent = dwie ? `${CENA[2]} zł` : (GODZ[gi + 1] ? `${GODZ[gi + 1]}:00 zajęte` : "zamykamy o 16:00");
    form.reset(); form.hidden = false; got.hidden = true; okno.hidden = false;
    document.body.style.overflow = "hidden";
  });
  form.addEventListener("submit", e => {
    e.preventDefault();
    const h = +form.h.value, o = INSTR[wyb.i], x = dni.find(x => x.k === dzien);
    for (let n = 0; n < h; n++) grafik[dzien][wyb.i][wyb.gi + n] = "twoje";
    const imie = (form.imie.value.trim().split(/\s+/)[0] || "").replace(/^./, c => c.toUpperCase());
    $("#gotoweTyt").textContent = imie ? `Zarezerwowane, ${imie}` : "Zarezerwowane";
    $("#gotoweTekst").textContent = `${o.imie} czeka na Was: ${DNI[x.d.getDay()].toLowerCase()} ${x.d.getDate()} ${MIES_D[x.d.getMonth()]}, ${GODZ[wyb.gi]}:00–${GODZ[wyb.gi] + h}:00, przy kasie dolnej stacji wyciągu. Do zapłaty na miejscu ${CENA[h]} zł. Dzień wcześniej wyślemy SMS z przypomnieniem.`;
    form.hidden = true; got.hidden = false;
    rysuj(false);
  });
  okno.addEventListener("click", e => { if (e.target.closest("[data-zamknij]")) zamknij(); });
  addEventListener("keydown", e => { if (e.key === "Escape" && !okno.hidden) zamknij(); });

  // instruktorzy (ta sama lista co w grafiku)
  $("#instrLista").innerHTML = INSTR.map(o => `<li><span class="inicjal" style="--k:${o.k}">${o.imie[0]}</span><div><b>${o.imie}</b><span>${o.opis.replace(" · ", "<br>")}</span></div><em>SITN PZN</em></li>`).join("");

  // pasek na dole telefonu
  const dol = document.querySelector(".dol-pasek");
  addEventListener("scroll", () => dol.classList.toggle("widoczny", scrollY > innerHeight * .7), { passive: true });

  $("#menuBtn").addEventListener("click", () => $("#menu").classList.toggle("otwarte"));
  $("#menu").addEventListener("click", e => { if (e.target.closest("a")) $("#menu").classList.remove("otwarte"); });

  rysuj();
})();
